import React from 'react';
import { RefreshCw, TrendingUp, Package, AlertTriangle, CheckCircle, Truck } from 'lucide-react';

export default function AnalyticsPage({ analytics, inventoryValue }) {
  if (!analytics) {
    return (
      <div>
        <h2 className="page-title">Analytics</h2>
        <div className="skeleton-card" style={{ marginTop: 20 }}>
          <div className="skeleton skeleton-title"></div>
          <div className="skeleton skeleton-text" style={{ width: '80%' }}></div>
          <div className="skeleton skeleton-text" style={{ width: '60%' }}></div>
        </div>
      </div>
    );
  }

  const metrics = [
    { label: 'Total Products', value: analytics.totalProducts, icon: Package, color: '#3b82f6' },
    { label: 'Low Stock Items', value: analytics.lowStockCount, icon: AlertTriangle, color: '#f59e0b' },
    { label: 'Inventory Value', value: `$${analytics.totalInventoryValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, icon: TrendingUp, color: '#22c55e' },
    { label: 'Total Reorder Value', value: `$${analytics.totalReorderValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, icon: Truck, color: '#6366f1' },
    { label: 'Processing Reorders', value: analytics.processingReorders, icon: Truck, color: '#6366f1' },
    { label: 'Completed Reorders', value: analytics.completedReorders, icon: CheckCircle, color: '#22c55e' },
    { label: 'Active Vendors', value: analytics.activeVendors, icon: Package, color: '#8b5cf6' },
    { label: 'Health Score', value: `${analytics.healthScore}%`, icon: TrendingUp, color: analytics.healthScore >= 80 ? '#22c55e' : analytics.healthScore >= 50 ? '#f59e0b' : '#ef4444' }
  ];

  return (
    <div className="space-y-6">
      <div className="page-title-row">
        <h2 className="page-title">Analytics Dashboard</h2>
      </div>

      <div className="metrics-grid">
        {metrics.map((m, i) => {
          const Icon = m.icon;
          return (
            <div key={i} className="metric-card">
              <div className="flex items-center gap-2 mb-2">
                <div style={{ padding: '6px 10px', borderRadius: 8, background: `${m.color}20`, color: m.color }}>
                  <Icon size={18} />
                </div>
                <span className="metric-label">{m.label}</span>
              </div>
              <span className="metric-value" style={{ color: m.color }}>{m.value}</span>
            </div>
          );
        })}
      </div>

      {analytics.categoryBreakdown && Object.keys(analytics.categoryBreakdown).length > 0 && (
        <div className="card">
          <div className="card-header">Category Breakdown</div>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Products</th>
                  <th>Value</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(analytics.categoryBreakdown).map(([cat, data]) => (
                  <tr key={cat}>
                    <td style={{ fontWeight: 600 }}>{cat}</td>
                    <td>{data.count}</td>
                    <td style={{ fontFamily: 'monospace', fontWeight: 600, color: '#4ade80' }}>
                      ${data.value.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {inventoryValue && (
        <div className="card">
          <div className="card-header">Inventory Value Breakdown (Total: ${inventoryValue.totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })})</div>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Qty</th>
                  <th>Unit Cost</th>
                  <th>Total Value</th>
                </tr>
              </thead>
              <tbody>
                {inventoryValue.data.slice(0, 10).map(item => (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 600 }}>{item.name}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{item.sku}</td>
                    <td>{item.quantity}</td>
                    <td style={{ fontFamily: 'monospace' }}>${item.unitCost.toFixed(2)}</td>
                    <td style={{ fontFamily: 'monospace', fontWeight: 600, color: '#4ade80' }}>${item.totalValue.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
