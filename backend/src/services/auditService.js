const { supabase } = require('../db');

async function logAudit(action, description, entityType, entityId, ipAddress) {
  try {
    const { error } = await supabase
      .from('audit_logs')
      .insert([{
        action,
        description,
        entity_type: entityType,
        entity_id: entityId,
        ip_address: ipAddress,
        created_at: new Date().toISOString()
      }]);

    if (error) {
      console.error('❌ Failed to write audit log:', error.message);
    }
  } catch (err) {
    console.error('❌ Audit log error:', err.message);
  }
}

module.exports = { logAudit };
