const { supabase } = require('../db');
const { logAudit } = require('../services/auditService');

exports.getAllVendors = async (req, res) => {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '10', 10);
    const offset = (page - 1) * limit;

    const { data, error, count } = await supabase
      .from('vendors')
      .select('*', { count: 'exact' })
      .order('id', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;
    const list = Array.isArray(data) ? data : [];
    res.json({ success: true, count: count ?? list.length, page, limit, totalPages: Math.max(1, Math.ceil((count ?? list.length) / limit)), data: list });
  } catch (err) {
    console.error('getAllVendors error:', err);
    res.status(500).json({ success: false, error: 'Failed to retrieve vendors' });
  }
};

exports.getVendorById = async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('vendors')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) return res.status(404).json({ success: false, error: 'Vendor not found' });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.createVendor = async (req, res) => {
  try {
    const { name, email, phone, address, contact_person, is_active } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, error: 'Name is required.' });
    }

    const { data: existing } = await supabase
      .from('vendors')
      .select('id')
      .eq('name', name.trim())
      .maybeSingle();

    if (existing) {
      return res.status(400).json({ success: false, error: `Vendor with name "${name}" already exists.` });
    }

    const { data: insertedRows, error: insertErr } = await supabase
      .from('vendors')
      .insert([{
        name: name.trim(),
        email: email ? email.trim() : null,
        phone: phone ? phone.trim() : null,
        address: address ? address.trim() : null,
        contact_person: contact_person ? contact_person.trim() : null,
        is_active: is_active !== undefined ? !!is_active : true
      }])
      .select();

    if (insertErr) throw insertErr;
    const newVendor = insertedRows[0];

    logAudit('CREATE_VENDOR', `Created vendor "${newVendor.name}" (${newVendor.email})`, 'VENDOR', newVendor.id, req.ip);

    res.status(201).json({ success: true, message: 'Vendor created successfully', data: newVendor });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.updateVendor = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, address, contact_person, is_active } = req.body;

    const { data: existing, error: fetchErr } = await supabase
      .from('vendors')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchErr || !existing) return res.status(404).json({ success: false, error: 'Vendor not found' });

    const { data: updatedRows, error: updateErr } = await supabase
      .from('vendors')
      .update({
        name: name !== undefined ? name.trim() : existing.name,
        email: email !== undefined ? email.trim() : existing.email,
        phone: phone !== undefined ? phone.trim() : existing.phone,
        address: address !== undefined ? address.trim() : existing.address,
        contact_person: contact_person !== undefined ? contact_person.trim() : existing.contact_person,
        is_active: is_active !== undefined ? !!is_active : existing.is_active,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select();

    if (updateErr) throw updateErr;
    const updatedVendor = updatedRows[0];

    logAudit('UPDATE_VENDOR', `Updated vendor "${updatedVendor.name}" (ID: ${id})`, 'VENDOR', id, req.ip);

    res.json({ success: true, message: 'Vendor updated successfully', data: updatedVendor });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteVendor = async (req, res) => {
  try {
    const { id } = req.params;
    const { data: existing, error: fetchErr } = await supabase
      .from('vendors')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchErr || !existing) return res.status(404).json({ success: false, error: 'Vendor not found' });

    const { error: deleteErr } = await supabase
      .from('vendors')
      .delete()
      .eq('id', id);

    if (deleteErr) throw deleteErr;

    logAudit('DELETE_VENDOR', `Deleted vendor "${existing.name}" (ID: ${id})`, 'VENDOR', id, req.ip);

    res.json({ success: true, message: `Vendor "${existing.name}" deleted successfully` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.addProductToVendor = async (req, res) => {
  try {
    const { id } = req.params;
    const { product_id, is_primary } = req.body;

    if (!product_id) {
      return res.status(400).json({ success: false, error: 'product_id is required' });
    }

    const { data: vendor } = await supabase.from('vendors').select('id').eq('id', id).single();
    if (!vendor) return res.status(404).json({ success: false, error: 'Vendor not found' });

    const { data: product } = await supabase.from('products').select('id, name').eq('id', product_id).single();
    if (!product) return res.status(404).json({ success: false, error: 'Product not found' });

    const { data: existing } = await supabase
      .from('product_vendors')
      .select('id')
      .eq('vendor_id', id)
      .eq('product_id', product_id)
      .maybeSingle();

    if (existing) {
      return res.status(400).json({ success: false, error: 'Product is already mapped to this vendor.' });
    }

    const { data: insertedRows, error: insertErr } = await supabase
      .from('product_vendors')
      .insert([{ vendor_id: parseInt(id, 10), product_id: parseInt(product_id, 10), is_primary: !!is_primary }])
      .select();

    if (insertErr) throw insertErr;

    logAudit('ADD_VENDOR_PRODUCT', `Mapped product "${product.name}" to vendor ID ${id}`, 'VENDOR', id, req.ip);

    res.status(201).json({ success: true, message: 'Product mapped to vendor successfully', data: insertedRows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.removeProductFromVendor = async (req, res) => {
  try {
    const { id, productId } = req.params;

    const { error: deleteErr } = await supabase
      .from('product_vendors')
      .delete()
      .eq('vendor_id', id)
      .eq('product_id', productId);

    if (deleteErr) throw deleteErr;

    logAudit('REMOVE_VENDOR_PRODUCT', `Removed product ID ${productId} from vendor ID ${id}`, 'VENDOR', id, req.ip);

    res.json({ success: true, message: 'Product removed from vendor mapping' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getVendorProducts = async (req, res) => {
  try {
    const { id } = req.params;
    const { data: vendor } = await supabase.from('vendors').select('id').eq('id', id).single();
    if (!vendor) return res.status(404).json({ success: false, error: 'Vendor not found' });

    const { data: mappings, error } = await supabase
      .from('product_vendors')
      .select('*, products(*)')
      .eq('vendor_id', id)
      .order('id', { ascending: false });

    if (error) throw error;
    res.json({ success: true, count: mappings.length, data: mappings });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to retrieve vendor products' });
  }
};