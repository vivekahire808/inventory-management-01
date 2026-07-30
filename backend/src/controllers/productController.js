const { supabase } = require('../db');
const { enqueueReorderJob } = require('../services/queueService');
const { logAudit } = require('../services/auditService');
const { sendVendorReorderEmail, sendLowStockNotificationEmail } = require('../services/emailService');

async function checkAndTriggerLowStock(product, ipAddress = '127.0.0.1', forceNotifyVendor = false) {
  const available = parseInt(product.available_quantity, 10);
  const threshold = parseInt(product.threshold_limit || product.low_stock_threshold, 10);

  if (available < threshold) {
    if (forceNotifyVendor) {
      sendLowStockVendorEmails(product).catch(err =>
        console.error('Background low stock email failed:', err.message)
      );
    }
    console.log(`🚨 LOW STOCK DETECTED for "${product.name}" (SKU: ${product.sku}). Current: ${available}, Threshold: ${threshold}`);

    const { data: existing } = await supabase
      .from('reorder_requests')
      .select('*')
      .eq('product_id', product.id)
      .in('reorder_status', ['PENDING', 'PROCESSING']);

    if (existing && existing.length > 0) {
      console.log(`ℹ️ Active reorder (#${existing[0].id}) already exists for product ID ${product.id}. Notifying vendor of existing reorder.`);
      sendVendorNotificationEmail(product, existing[0]).catch(err =>
        console.error('Background vendor notification failed:', err.message)
      );
      return existing[0];
    }

    const createdReorder = await createAndQueueReorder(product, Math.max(20, threshold * 2 - available), ipAddress, 'LOW_STOCK_REORDER_TRIGGERED');
    return createdReorder;
  }

  return null;
}

async function createAndQueueReorder(product, quantityOrdered, ipAddress, auditAction) {
  const unitCost = parseFloat(product.cost_price);
  const totalCost = parseFloat((quantityOrdered * unitCost).toFixed(2));
  const { data: insertedRows, error: insertErr } = await supabase
    .from('reorder_requests')
    .insert([{
      product_id: product.id,
      product_name: product.name,
      quantity_ordered: quantityOrdered,
      unit_cost: unitCost,
      total_cost: totalCost,
      supplier_name: product.supplier_name || 'Global Supplies Co.',
      reorder_status: 'PENDING'
    }])
    .select();

  if (insertErr) throw insertErr;
  const reorder = insertedRows[0];

  logAudit(auditAction, `Reorder #${reorder.id} created for "${product.name}" (Qty: ${quantityOrdered}, Cost: $${totalCost}, Status: PENDING)`, 'REORDER', reorder.id, ipAddress);
  await enqueueReorderJob(reorder.id);
  sendVendorNotificationEmail(product, reorder).catch(err =>
    console.error('Background vendor notification failed:', err.message)
  );
  return reorder;
}

async function sendVendorNotificationEmail(product, reorder) {
  try {
    const vendors = await getActiveVendorsForProduct(product);
    await Promise.all(vendors.map(vendor => sendVendorReorderEmail(vendor, reorder, product)));
  } catch (err) {
    console.error('Failed to send vendor notification emails:', err.message);
  }
}

async function getActiveVendorsForProduct(product) {
  const vendorIds = new Set();

  if (product.vendor_id) {
    vendorIds.add(product.vendor_id);
  }

  const { data: mappings, error: mappingErr } = await supabase
    .from('product_vendors')
    .select('vendor_id')
    .eq('product_id', product.id);

  if (!mappingErr && mappings) {
    mappings.forEach(m => vendorIds.add(m.vendor_id));
  } else if (mappingErr) {
    console.warn(`Vendor-product mapping lookup unavailable: ${mappingErr.message}`);
  }

  if (vendorIds.size === 0) {
    const { data: supplierVendors, error: supplierErr } = await supabase
      .from('vendors')
      .select('*')
      .eq('name', product.supplier_name)
      .eq('is_active', true);

    if (supplierErr) throw supplierErr;
    if (supplierVendors?.length) return supplierVendors;
  } else {
    const { data: mappedVendors, error: vendorErr } = await supabase
      .from('vendors')
      .select('*')
      .in('id', Array.from(vendorIds))
      .eq('is_active', true);

    if (vendorErr) throw vendorErr;
    if (mappedVendors?.length) return mappedVendors;
  }

  const { data: activeVendors, error: activeVendorErr } = await supabase
    .from('vendors')
    .select('*')
    .eq('is_active', true);

  if (activeVendorErr) throw activeVendorErr;
  return activeVendors || [];
}

async function sendLowStockVendorEmails(product) {
  try {
    const vendors = await getActiveVendorsForProduct(product);
    if (vendors.length === 0) {
      console.warn(`No vendor is linked to low-stock product "${product.name}" (SKU: ${product.sku}).`);
      return;
    }

    await Promise.all(vendors.map(vendor => sendLowStockNotificationEmail(vendor, product)));
  } catch (err) {
    console.error('Failed to send low-stock vendor notification emails:', err.message);
  }
}

exports.getAllProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '10', 10);
    const offset = (page - 1) * limit;

    const { data, error, count } = await supabase
      .from('products')
      .select('*', { count: 'exact' })
      .order('id', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;
    res.json({ success: true, count: count || data.length, page, limit, totalPages: Math.ceil((count || 0) / limit), data });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to retrieve products' });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) return res.status(404).json({ success: false, error: 'Product not found' });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const { name, sku, available_quantity, low_stock_threshold, threshold_limit, cost_price, supplier_name, category, vendor_id } = req.body;

    if (!name || !sku || available_quantity === undefined || low_stock_threshold === undefined || cost_price === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Please provide all required fields: name, sku, available_quantity, low_stock_threshold, cost_price'
      });
    }

    const { data: existing } = await supabase
      .from('products')
      .select('id')
      .eq('sku', sku.trim().toUpperCase())
      .maybeSingle();

    if (existing) {
      return res.status(400).json({ success: false, error: `Product with SKU "${sku}" already exists.` });
    }

    const { data: insertedRows, error: insertErr } = await supabase
      .from('products')
      .insert([{
        name: name.trim(),
        sku: sku.trim().toUpperCase(),
        available_quantity: parseInt(available_quantity, 10),
        low_stock_threshold: parseInt(low_stock_threshold, 10),
        threshold_limit: threshold_limit !== undefined ? parseInt(threshold_limit, 10) : parseInt(low_stock_threshold, 10),
        cost_price: parseFloat(cost_price),
        supplier_name: supplier_name ? supplier_name.trim() : 'Global Supplies Co.',
        category: category ? category.trim() : 'General',
        vendor_id: vendor_id ? parseInt(vendor_id, 10) : null
      }])
      .select();

    if (insertErr) throw insertErr;
    const newProduct = insertedRows[0];

    logAudit('CREATE_PRODUCT', `Created product "${newProduct.name}" (SKU: ${newProduct.sku}, Qty: ${newProduct.available_quantity})`, 'PRODUCT', newProduct.id, req.ip);

    checkAndTriggerLowStock(newProduct, req.ip).catch(err =>
      console.error('Background low stock check failed:', err.message)
    );

    res.status(201).json({ success: true, message: 'Product created successfully', data: newProduct });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, sku, available_quantity, low_stock_threshold, threshold_limit, cost_price, supplier_name, category, vendor_id } = req.body;

    const { data: existing, error: fetchErr } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchErr || !existing) return res.status(404).json({ success: false, error: 'Product not found' });

    const { data: updatedRows, error: updateErr } = await supabase
      .from('products')
      .update({
        name: name !== undefined ? name.trim() : existing.name,
        sku: sku !== undefined ? sku.trim().toUpperCase() : existing.sku,
        available_quantity: available_quantity !== undefined ? parseInt(available_quantity, 10) : existing.available_quantity,
        low_stock_threshold: low_stock_threshold !== undefined ? parseInt(low_stock_threshold, 10) : existing.low_stock_threshold,
        threshold_limit: threshold_limit !== undefined ? parseInt(threshold_limit, 10) : existing.threshold_limit,
        cost_price: cost_price !== undefined ? parseFloat(cost_price) : existing.cost_price,
        supplier_name: supplier_name !== undefined ? supplier_name.trim() : existing.supplier_name,
        category: category !== undefined ? category.trim() : existing.category,
        vendor_id: vendor_id !== undefined ? (vendor_id ? parseInt(vendor_id, 10) : null) : existing.vendor_id,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select();

    if (updateErr) throw updateErr;
    const updatedProduct = updatedRows[0];

    logAudit('UPDATE_PRODUCT', `Updated product "${updatedProduct.name}" (SKU: ${updatedProduct.sku})`, 'PRODUCT', id, req.ip);

    const nowBelowThreshold = updatedProduct.available_quantity < updatedProduct.threshold_limit;
    const wasAboveThreshold = existing.available_quantity >= existing.threshold_limit;
    const quantityDecreased = updatedProduct.available_quantity < existing.available_quantity;
    const thresholdIncreased = updatedProduct.threshold_limit > existing.threshold_limit;

    const forceNotifyVendor = nowBelowThreshold && (quantityDecreased || thresholdIncreased || wasAboveThreshold);
    checkAndTriggerLowStock(updatedProduct, req.ip, forceNotifyVendor).catch(err =>
      console.error('Background low stock check failed:', err.message)
    );

    res.json({ success: true, message: 'Product updated successfully', data: updatedProduct });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateStockQuantity = async (req, res) => {
  try {
    const { id } = req.params;
    const { available_quantity, delta } = req.body;

    const { data: existing, error: fetchErr } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchErr || !existing) return res.status(404).json({ success: false, error: 'Product not found' });

    let newQuantity;
    if (delta !== undefined) {
      newQuantity = existing.available_quantity + parseInt(delta, 10);
    } else if (available_quantity !== undefined) {
      newQuantity = parseInt(available_quantity, 10);
    } else {
      return res.status(400).json({ success: false, error: 'Provide available_quantity or delta' });
    }

    if (newQuantity < 0) {
      return res.status(400).json({ success: false, error: 'Available stock quantity cannot be negative' });
    }

    const prevQty = existing.available_quantity;

    const { data: updatedRows, error: updateErr } = await supabase
      .from('products')
      .update({ available_quantity: newQuantity, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select();

    if (updateErr) throw updateErr;
    const updatedProduct = updatedRows[0];

    logAudit('STOCK_UPDATE', `Updated stock for "${updatedProduct.name}" from ${prevQty} to ${newQuantity} units`, 'PRODUCT', id, req.ip);

    checkAndTriggerLowStock(updatedProduct, req.ip, newQuantity < existing.low_stock_threshold && newQuantity < prevQty).catch(err =>
      console.error('Background low stock check failed:', err.message)
    );

    res.json({
      success: true,
      message: `Stock updated for ${updatedProduct.name}`,
      data: updatedProduct
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.reorderProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const requestedQuantity = req.body.quantity;
    const { data: product, error: productErr } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (productErr || !product) return res.status(404).json({ success: false, error: 'Product not found' });

    const { data: activeReorders, error: activeErr } = await supabase
      .from('reorder_requests')
      .select('id, reorder_status')
      .eq('product_id', id)
      .in('reorder_status', ['PENDING', 'PROCESSING']);

    if (activeErr) throw activeErr;
    if (activeReorders?.length) {
      return res.status(409).json({ success: false, error: `Reorder #${activeReorders[0].id} is already ${activeReorders[0].reorder_status.toLowerCase()} for this product.` });
    }

    const defaultQuantity = Math.max(20, parseInt(product.low_stock_threshold, 10) * 2 - parseInt(product.available_quantity, 10));
    const quantityOrdered = requestedQuantity === undefined ? defaultQuantity : parseInt(requestedQuantity, 10);
    if (!Number.isInteger(quantityOrdered) || quantityOrdered < 1) {
      return res.status(400).json({ success: false, error: 'quantity must be a positive whole number' });
    }

    const reorder = await createAndQueueReorder(product, quantityOrdered, req.ip, 'MANUAL_REORDER_CREATED');
    const newQuantity = parseInt(product.available_quantity, 10) + quantityOrdered;
    const { data: updatedRows, error: updateErr } = await supabase
      .from('products')
      .update({ available_quantity: newQuantity, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select();

    if (updateErr) throw updateErr;
    logAudit('REORDER_STOCK_ADDED', `Added ${quantityOrdered} units to "${product.name}" after reorder #${reorder.id} (Qty: ${product.available_quantity} to ${newQuantity})`, 'PRODUCT', id, req.ip);
    res.status(201).json({ success: true, message: `Reorder #${reorder.id} queued and ${quantityOrdered} units added to stock.`, data: reorder, product: updatedRows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { data: existing, error: fetchErr } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchErr || !existing) return res.status(404).json({ success: false, error: 'Product not found' });

    const { error: deleteErr } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (deleteErr) throw deleteErr;

    logAudit('DELETE_PRODUCT', `Deleted product "${existing.name}" (ID: ${id})`, 'PRODUCT', id, req.ip);

    res.json({ success: true, message: `Product "${existing.name}" deleted successfully` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
