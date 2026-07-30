import React from "react";
import MetricCards from "../components/MetricCards";
import { Package, AlertTriangle, Clock } from "lucide-react";

export default function Dashboard({ products = [], reorders = [], analytics = null }) {
  const lowStockProducts = products.filter(
    p => (p.available_quantity || 0) < (p.low_stock_threshold || p.threshold_limit || 10)
  );

  const recentReorders = [...reorders]
    .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-white">
          Inventory Dashboard
        </h1>
        <p className="text-slate-400 mt-2">
          Monitor inventory levels, supplier orders and warehouse health.
        </p>
      </div>

      <MetricCards products={products} reorders={reorders} analytics={analytics} />

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-3xl p-6 border border-slate-800">
          <div className="flex items-center gap-3 mb-5">
            <AlertTriangle className="text-amber-400" />
            <h2 className="text-xl font-bold text-white">
              Low Stock Products
            </h2>
          </div>

          <div className="space-y-4">
            {lowStockProducts.length === 0 && (
              <p className="text-slate-400 text-sm">No low stock products. All items are above threshold.</p>
            )}
            {lowStockProducts.map(product => (
              <div
                key={product.id}
                className="flex justify-between items-center border-b border-slate-800 pb-3"
              >
                <div>
                  <h3 className="text-white font-semibold">
                    {product.name}
                  </h3>
                  <p className="text-sm text-slate-400">
                    SKU: {product.sku} &bull; Supplier: {product.supplier_name || 'N/A'}
                  </p>
                </div>
                <span className="bg-red-500/20 text-red-400 px-3 py-1 rounded-full text-sm">
                  {product.available_quantity} Left
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-6 border border-slate-800">
          <div className="flex items-center gap-3 mb-5">
            <Clock className="text-blue-400" />
            <h2 className="text-xl font-bold text-white">
              Recent Reorders
            </h2>
          </div>

          <div className="space-y-4">
            {recentReorders.length === 0 && (
              <p className="text-slate-400 text-sm">No reorders yet.</p>
            )}
            {recentReorders.map(reorder => (
              <div
                key={reorder.id}
                className="flex justify-between items-center border-b border-slate-800 pb-3"
              >
                <div className="flex items-center gap-3">
                  <Package size={18} className="text-indigo-400" />
                  <div>
                    <span className="text-slate-300">
                      Reorder #{reorder.id}
                    </span>
                    <p className="text-xs text-slate-500">
                      {reorder.product_name || 'Product'}
                    </p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  reorder.reorder_status === 'COMPLETED' ? 'bg-emerald-500/20 text-emerald-400' :
                  reorder.reorder_status === 'PROCESSING' ? 'bg-blue-500/20 text-blue-400' :
                  reorder.reorder_status === 'FAILED' ? 'bg-red-500/20 text-red-400' :
                  'bg-amber-500/20 text-amber-400'
                }`}>
                  {reorder.reorder_status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
