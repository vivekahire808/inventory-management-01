const { supabase } = require('../db');

async function getAllReorders(req, res) {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '10', 10);
    const offset = (page - 1) * limit;

    const { data, error, count } = await supabase
      .from('reorder_requests')
      .select('*', { count: 'exact' })
      .order('id', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;
    res.json({ success: true, count: count || data.length, page, limit, totalPages: Math.ceil((count || 0) / limit), data });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to retrieve reorder requests' });
  }
}

async function getReorderById(req, res) {
  try {
    const { id } = req.params;
    const { data: reorder, error } = await supabase
      .from('reorder_requests')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !reorder) return res.status(404).json({ success: false, error: 'Reorder request not found' });

    const { data: product } = await supabase
      .from('products')
      .select('*')
      .eq('id', reorder.product_id)
      .maybeSingle();

    reorder.product = product || null;
    res.json({ success: true, data: reorder });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
}

module.exports = {
  getAllReorders,
  getReorderById
};
