import { useState, useEffect } from 'react';
import api from '../api'; // <-- api ইমপোর্ট করা হলো
import { Search, Package, Loader2 } from 'lucide-react';
import GlassCard from '../components/GlassCard';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    // api.get('/sales') ব্যবহার করা হলো
    api.get('/sales')
      .then((response) => {
        const salesData = response.data.sales;
        
        // ডেটাবেসের ডেটা থেকে ইউনিক প্রোডাক্ট বের করা
        const grouped = salesData.reduce((acc, sale) => {
          if (!acc[sale.product_name]) {
            acc[sale.product_name] = {
              name: sale.product_name,
              totalQuantity: 0,
              totalRevenue: 0,
              price: sale.price,
              lastSaleDate: sale.date
            };
          }
          acc[sale.product_name].totalQuantity += sale.quantity;
          acc[sale.product_name].totalRevenue += (sale.quantity * sale.price);
          return acc;
        }, {});

        setProducts(Object.values(grouped));
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="fade-in-up">
          <h1 className="text-3xl font-bold gradient-text">Products</h1>
          <p className="text-white/60 mt-1">Live product inventory from PostgreSQL</p>
        </div>
      </div>

      <GlassCard delay={0.2} padding="p-0">
        <div className="p-5 border-b border-white/10">
          <div className="relative max-w-md">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50"
            />
            <input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/50 text-sm focus:outline-none focus:ring-2 focus:ring-white/40"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="animate-spin text-white mb-4" size={32} />
            <p className="text-white/60">Loading products from database...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20">
            <Package className="mx-auto text-white/30 mb-4" size={48} />
            <p className="text-white/60">No products found. Import some data!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-xs uppercase text-white/50 border-b border-white/10">
                  <th className="px-5 py-3 text-left font-medium">Product Name</th>
                  <th className="px-5 py-3 text-right font-medium">Unit Price</th>
                  <th className="px-5 py-3 text-right font-medium">Total Sold</th>
                  <th className="px-5 py-3 text-right font-medium">Total Revenue</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p, i) => (
                  <tr
                    key={i}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors fade-in-up"
                    style={{ animationDelay: `${0.1 + i * 0.05}s` }}
                  >
                    <td className="px-5 py-4 text-sm text-white font-medium">
                      {p.name}
                    </td>
                    <td className="px-5 py-4 text-sm text-white/80 text-right">
                      ৳{p.price.toFixed(2)}
                    </td>
                    <td className="px-5 py-4 text-sm text-emerald-400 font-bold text-right">
                      {p.totalQuantity} pcs
                    </td>
                    <td className="px-5 py-4 text-sm text-white text-right font-semibold">
                      ৳{p.totalRevenue.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>
    </div>
  );
}