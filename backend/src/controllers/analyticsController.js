const { supabase } = require('../db');

exports.getOverview = async (req, res) => {
  try {
    const { data: products } = await supabase.from('products').select('*');
    const { data: reorders } = await supabase.from('reorder_requests').select('*');
    const { data: vendors } = await supabase.from('vendors').select('*');

    const totalProducts = products?.length || 0;
    const lowStockCount = products?.filter(p => p.available_quantity < p.low_stock_threshold).length || 0;
    const totalInventoryValue = products?.reduce((sum, p) => sum + (parseFloat(p.cost_price) * parseInt(p.available_quantity, 10)), 0) || 0;
    const totalReorderValue = reorders?.reduce((sum, r) => sum + parseFloat(r.total_cost || 0), 0) || 0;
    const completedReorders = reorders?.filter(r => r.reorder_status === 'COMPLETED').length || 0;
    const processingReorders = reorders?.filter(r => r.reorder_status === 'PROCESSING').length || 0;
    const activeVendors = vendors?.filter(v => v.is_active).length || 0;

    const categoryBreakdown = {};
    products?.forEach(p => {
      const cat = p.category || 'General';
      if (!categoryBreakdown[cat]) categoryBreakdown[cat] = { count: 0, value: 0 };
      categoryBreakdown[cat].count += 1;
      categoryBreakdown[cat].value += parseFloat(p.cost_price) * parseInt(p.available_quantity, 10);
    });

    res.json({
      success: true,
      data: {
        totalProducts,
        lowStockCount,
        totalInventoryValue: parseFloat(totalInventoryValue.toFixed(2)),
        totalReorderValue: parseFloat(totalReorderValue.toFixed(2)),
        completedReorders,
        processingReorders,
        activeVendors,
        categoryBreakdown,
        healthScore: totalProducts > 0 ? Math.round(((totalProducts - lowStockCount) / totalProducts) * 100) : 100
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to retrieve analytics overview' });
  }
};

exports.getInventoryValue = async (req, res) => {
  try {
    const { data: products } = await supabase.from('products').select('*').order('id', { ascending: false });

    const inventoryValue = products?.map(p => ({
      id: p.id,
      name: p.name,
      sku: p.sku,
      quantity: p.available_quantity,
      unitCost: parseFloat(p.cost_price),
      totalValue: parseFloat((parseFloat(p.cost_price) * parseInt(p.available_quantity, 10)).toFixed(2)),
      category: p.category,
      supplier: p.supplier_name
    })) || [];

    const totalValue = inventoryValue.reduce((sum, item) => sum + item.totalValue, 0);

    res.json({ success: true, totalValue: parseFloat(totalValue.toFixed(2)), count: inventoryValue.length, data: inventoryValue });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to calculate inventory value' });
  }
};
