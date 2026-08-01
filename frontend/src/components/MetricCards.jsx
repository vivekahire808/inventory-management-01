import React from 'react';
import { Package, Boxes, AlertTriangle, ShoppingCart, DollarSign, Building, Truck, CheckCircle } from 'lucide-react';

export default function MetricCards({ products = [], reorders = [], vendors = [], analytics = null }) {
  const totalProducts = products.length;
  const totalStock = products.reduce((sum, p) => sum + parseInt(p.available_quantity || 0, 10), 0);
  const lowStockProducts = products.filter(p => (p.available_quantity || 0) < (p.low_stock_threshold || p.threshold_limit || 10)).length;
  const pendingApprovals = reorders.filter(r => r.reorder_status === 'PENDING_APPROVAL').length;
  const totalReorderValue = reorders.reduce((sum, r) => sum + parseFloat(r.total_cost || 0), 0);
  const inventoryValue = analytics?.totalInventoryValue || products.reduce((sum, p) => sum + (parseFloat(p.cost_price || 0) * parseInt(p.available_quantity || 0, 10)), 0);
  const totalVendors = vendors.length;
  const now = new Date();
  const ordersThisMonth = reorders.filter(r => {
    const created = new Date(r.created_at);
    return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
  }).length;
  const healthyInventory = products.filter(p => (p.available_quantity || 0) >= (p.low_stock_threshold || p.threshold_limit || 10)).length;

  const metrics = [
    { label: 'Total Products', value: totalProducts.toLocaleString(), icon: Package, color: '#3B82F6', trend: 'neutral', ariaLabel: `Total products: ${totalProducts}` },
    { label: 'Total Stock', value: totalStock.toLocaleString(), icon: Boxes, color: '#059669', trend: 'up', ariaLabel: `Total stock units: ${totalStock}` },
    { label: 'Low Stock Items', value: lowStockProducts.toLocaleString(), icon: AlertTriangle, color: '#D97706', trend: lowStockProducts > 0 ? 'down' : 'up', ariaLabel: `Low stock items: ${lowStockProducts}` },
    { label: 'Pending Reorders', value: pendingApprovals.toLocaleString(), icon: ShoppingCart, color: '#D97706', trend: pendingApprovals > 0 ? 'down' : 'up', ariaLabel: `Pending reorders: ${pendingApprovals}` },
    { label: 'Total Inventory Value', value: `$${inventoryValue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`, icon: DollarSign, color: '#059669', trend: 'neutral', ariaLabel: `Total inventory value: $${inventoryValue.toLocaleString()}` },
    { label: 'Total Vendors', value: totalVendors.toLocaleString(), icon: Building, color: '#3B82F6', trend: 'up', ariaLabel: `Total vendors: ${totalVendors}` },
    { label: 'Orders This Month', value: ordersThisMonth.toLocaleString(), icon: Truck, color: '#8B5CF6', trend: 'up', ariaLabel: `Orders this month: ${ordersThisMonth}` },
    { label: 'Healthy Inventory', value: healthyInventory.toLocaleString(), icon: CheckCircle, color: '#059669', trend: 'up', ariaLabel: `Healthy inventory items: ${healthyInventory}` }
  ];

  return (
    <div className="metrics-grid" role="region" aria-label="Inventory metrics">
      {metrics.map((m, i) => {
        const Icon = m.icon;
        return (
          <div 
            key={i} 
            className="metric-card metric-card--colored" 
            style={{ '--metric-color': m.color }}
            aria-label={m.ariaLabel}
            role="article"
          >
            <div className="metric-icon-row">
              <span className="metric-icon" style={{ color: m.color }}><Icon size={20} aria-hidden="true" /></span>
              <span className="metric-label">{m.label}</span>
            </div>
            <span className="metric-value" style={{ color: m.color }}>{m.value}</span>
            <span className="metric-sub">{m.trend === 'up' ? '↑ Good' : m.trend === 'down' ? '↓ Alert' : '→ Stable'}</span>
          </div>
        );
      })}
    </div>
  );
}