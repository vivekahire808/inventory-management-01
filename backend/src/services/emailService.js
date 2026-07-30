const nodemailer = require('nodemailer');

let transporter = null;

function getMailUser() {
  return process.env.SMTP_USER || process.env.EMAIL_USER || process.env.email_user || '';
}

function getTransporter() {
  if (!transporter) {
    const host = process.env.SMTP_HOST || 'smtp.gmail.com';
    const port = parseInt(process.env.SMTP_PORT || '587', 10);
    const secure = process.env.SMTP_SECURE === 'true';
    const user = getMailUser();
    const pass = process.env.SMTP_PASS || process.env.APP_PASS || process.env.app_pass || '';

    if (!user || !pass) {
      console.warn('⚠️ SMTP credentials not configured. Email notifications disabled.');
      return null;
    }

    transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass }
    });
  }
  return transporter;
}

async function sendVendorReorderEmail(vendor, reorder, product) {
  const t = getTransporter();
  if (!t) return false;

  try {
    const subject = `Reorder Request #${reorder.id} - ${product.name} (${product.sku})`;
    const html = `
      <div style="font-family: Inter, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
        <h2 style="color: #1a1a2e; border-bottom: 2px solid #6366f1; padding-bottom: 10px;">Reorder Request Notification</h2>
        <p>Dear <strong>${vendor.name}</strong>,</p>
        <p>We would like to place a new reorder request for the following product:</p>
        <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
          <tr style="background: #f8f9fa;"><td style="padding: 10px; font-weight: bold;">Product</td><td style="padding: 10px;">${product.name} (${product.sku})</td></tr>
          <tr><td style="padding: 10px; font-weight: bold;">Quantity</td><td style="padding: 10px;">${reorder.quantity_ordered} units</td></tr>
          <tr style="background: #f8f9fa;"><td style="padding: 10px; font-weight: bold;">Unit Cost</td><td style="padding: 10px;">$${parseFloat(reorder.unit_cost).toFixed(2)}</td></tr>
          <tr><td style="padding: 10px; font-weight: bold; border-top: 2px solid #6366f1;">Total Cost</td><td style="padding: 10px; border-top: 2px solid #6366f1; color: #6366f1; font-weight: bold;">$${parseFloat(reorder.total_cost).toFixed(2)}</td></tr>
          <tr style="background: #f8f9fa;"><td style="padding: 10px; font-weight: bold;">Status</td><td style="padding: 10px;">${reorder.reorder_status}</td></tr>
          <tr><td style="padding: 10px; font-weight: bold;">Order Date</td><td style="padding: 10px;">${new Date(reorder.created_at).toLocaleString()}</td></tr>
        </table>
        <p>Please confirm the order and provide an estimated delivery date.</p>
        <p style="color: #666; font-size: 12px;">This is an automated notification from the Inventory Management System.</p>
      </div>
    `;

    await t.sendMail({
      from: `"Inventory System" <${getMailUser()}>`,
      to: vendor.email,
      subject,
      html
    });

    console.log(`📧 Vendor email sent to ${vendor.email} for Reorder #${reorder.id}`);
    return true;
  } catch (err) {
    console.error(`❌ Failed to send vendor email for Reorder #${reorder.id}:`, err.message);
    return false;
  }
}

async function sendLowStockNotificationEmail(vendor, product) {
  const t = getTransporter();
  if (!t) return false;

  try {
    const subject = `Low Stock Alert: ${product.name} (${product.sku})`;
    const html = `
      <div style="font-family: Inter, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
        <h2 style="color: #dc2626; border-bottom: 2px solid #dc2626; padding-bottom: 10px;">Low Stock Alert</h2>
        <p>Dear <strong>${vendor.name}</strong>,</p>
        <p>The following product has fallen below its low stock threshold:</p>
        <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
          <tr style="background: #fef2f2;"><td style="padding: 10px; font-weight: bold;">Product</td><td style="padding: 10px;">${product.name} (${product.sku})</td></tr>
          <tr><td style="padding: 10px; font-weight: bold;">Current Stock</td><td style="padding: 10px; color: #dc2626; font-weight: bold;">${product.available_quantity} units</td></tr>
          <tr style="background: #fef2f2;"><td style="padding: 10px; font-weight: bold;">Threshold</td><td style="padding: 10px;">${product.low_stock_threshold} units</td></tr>
        </table>
        <p>Please prepare for a potential reorder request.</p>
      </div>
    `;

    await t.sendMail({
      from: `"Inventory System" <${getMailUser()}>`,
      to: vendor.email,
      subject,
      html
    });

    console.log(`📧 Low stock email sent to ${vendor.email} for ${product.sku}`);
    return true;
  } catch (err) {
    console.error(`❌ Failed to send low stock email:`, err.message);
    return false;
  }
}

module.exports = { getTransporter, sendVendorReorderEmail, sendLowStockNotificationEmail };
