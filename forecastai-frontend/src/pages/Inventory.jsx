import { useState, useEffect } from 'react';
import api from '../api'; // <-- api ইমপোর্ট করা আছে
import { AlertTriangle, Package, TrendingDown, CheckCircle, Loader2 } from 'lucide-react';
import GlassCard from '../components/GlassCard';

export default function Inventory() {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // এখানে api.get('/sales') ব্যবহার করা হলো
    api.get('/sales')
      .then((res) => {
        const sales = res.data.sales;
        const productMap = {};

        sales.forEach(sale => {
          if (!productMap[sale.product_name]) {
            productMap[sale.product_name] = {
              name: sale.product_name,
              totalSold: 0,
              price: sale.price
            };
          }
          productMap[sale.product_name].totalSold += sale.quantity;
        });

        // মোট বিক্রির ওপর ভিত্তি করে স্ট্যাটাস নির্ধারণ (ডেমো লজিক)
        const invData = Object.values(productMap).map(item => {
          let status = 'Healthy';
          let severity = 'low';
          if (item.totalSold > 100) {
            status = 'High Demand (Restock)';
            severity = 'high';
          } else if (item.totalSold > 50) {
            status = 'Moderate (Monitor)';
            severity = 'medium';
          }
          return { ...item, status, severity };
        }).sort((a, b) => b.totalSold - a.totalSold);

        setInventory(invData);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const highAlerts = inventory.filter(i => i.severity === 'high').length;
  const mediumAlerts = inventory.filter(i => i.severity === 'medium').length;

  if (loading) {
    return (
      <div className="flex h-[80vh] flex-col items-center justify-center">
        <Loader2 className="animate-spin text-white mb-4" size={40} />
        <p className="text-white">Loading Inventory...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="fade-in-up">
        <h1 className="text-3xl font-bold gradient-text">Inventory Status</h1>
        <p className="text-white/60 mt-1">Smart stock analysis based on sales data</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <GlassCard className="p-5 border-l-4 border-l-red-500" delay={0.1}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/70">Restock Alert</p>
              <p className="text-3xl font-bold mt-1 text-red-400">{highAlerts}</p>
            </div>
            <AlertTriangle className="text-red-400" size={28} />
          </div>
        </GlassCard>

        <GlassCard className="p-5 border-l-4 border-l-amber-500" delay={0.2}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/70">Monitor Items</p>
              <p className="text-3xl font-bold mt-1 text-amber-400">{mediumAlerts}</p>
            </div>
            <TrendingDown className="text-amber-400" size={28} />
          </div>
        </GlassCard>

        <GlassCard className="p-5 border-l-4 border-l-emerald-500" delay={0.3}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/70">Healthy Stock</p>
              <p className="text-3xl font-bold mt-1 text-emerald-400">{inventory.length - highAlerts - mediumAlerts}</p>
            </div>
            <CheckCircle className="text-emerald-400" size={28} />
          </div>
        </GlassCard>
      </div>

      <GlassCard delay={0.4} padding="p-0">
        <div className="p-5 border-b border-white/10 flex items-center gap-2">
          <Package size={18} className="text-white/70" />
          <h3 className="font-semibold text-white">Product Inventory Analysis</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-xs uppercase text-white/50 border-b border-white/10">
                <th className="px-5 py-3 text-left font-medium">Product Name</th>
                <th className="px-5 py-3 text-right font-medium">Unit Price</th>
                <th className="px-5 py-3 text-right font-medium">Total Sold</th>
                <th className="px-5 py-3 text-left font-medium">Action Required</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((item, i) => (
                <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-5 py-4 text-sm text-white font-medium">{item.name}</td>
                  <td className="px-5 py-4 text-sm text-white/70 text-right">৳{item.price}</td>
                  <td className="px-5 py-4 text-sm text-white text-right font-semibold">{item.totalSold}</td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-medium border ${
                      item.severity === 'high' ? 'bg-red-500/20 text-red-300 border-red-500/30' :
                      item.severity === 'medium' ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' :
                      'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}