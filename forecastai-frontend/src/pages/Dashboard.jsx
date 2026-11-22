import { useState, useEffect } from 'react';
import api from '../api'; // <-- api ইমপোর্ট করা আছে
import { DollarSign, TrendingUp, AlertTriangle, ShoppingCart, Sparkles, Loader2 } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar,
} from 'recharts';
import GlassCard from '../components/GlassCard';
import StatCard from '../components/StatCard';

export default function Dashboard() {
  const [data, setData] = useState({
    totalRevenue: 0,
    totalItems: 0,
    uniqueProducts: 0,
    totalOrders: 0,
    chartData: [],
    categoryData: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // ১. সেলস ডেটা নিয়ে আসা (api.get ব্যবহার করা হলো)
    api.get('/sales')
      .then((response) => {
        const sales = response.data.sales;
        
        if (sales.length === 0) {
          setLoading(false);
          return;
        }

        let revenue = 0;
        let items = 0;
        const productGroups = {};
        const chartMap = {};

        sales.forEach(sale => {
          revenue += (sale.quantity * sale.price);
          items += sale.quantity;
          
          // প্রোডাক্ট গ্রুপিং (By Category চার্টের জন্য)
          if (!productGroups[sale.product_name]) {
            productGroups[sale.product_name] = 0;
          }
          productGroups[sale.product_name] += sale.quantity;

          // ডেট অনুযায়ী সেলস ট্রেন্ড (Sales Trend চার্টের জন্য)
          const dateStr = new Date(sale.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          if (!chartMap[dateStr]) {
            chartMap[dateStr] = 0;
          }
          chartMap[dateStr] += sale.quantity;
        });

        // চার্টের ডেটা ফরম্যাট করা
        const sortedChartData = Object.keys(chartMap)
          .map(date => ({ date, sales: chartMap[date] }))
          .reverse(); // তারিখ অনুযায়ী সাজানো

        const formattedCategories = Object.keys(productGroups).map(name => ({
          name,
          value: productGroups[name]
        })).sort((a, b) => b.value - a.value).slice(0, 5); // টপ ৫টি প্রোডাক্ট

        setData({
          totalRevenue: revenue,
          totalItems: items,
          uniqueProducts: Object.keys(productGroups).length,
          totalOrders: sales.length,
          chartData: sortedChartData,
          categoryData: formattedCategories
        });
        setLoading(false);
      })
      .catch((err) => {
        console.error("Dashboard data fetch error:", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex h-[80vh] flex-col items-center justify-center">
        <Loader2 className="animate-spin text-white mb-4" size={40} />
        <p className="text-white text-lg">Loading Dashboard from Database...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="fade-in-up">
          <h1 className="text-3xl font-bold gradient-text">Dashboard</h1>
          <p className="text-white/60 mt-1">Live overview of your supply chain performance</p>
        </div>
      </div>

      {/* Real-time Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Items Sold"
          value={data.totalItems.toLocaleString()}
          delta={{ value: 12.5, trend: 'up' }} // ডেমো ডেল্টা
          icon={DollarSign}
          gradient="bg-blue-400"
          delay={0.1}
        />
        <StatCard
          title="Unique Products"
          value={data.uniqueProducts.toLocaleString()}
          delta={{ value: 8.3, trend: 'up' }}
          icon={TrendingUp}
          gradient="bg-emerald-400"
          delay={0.2}
        />
        <StatCard
          title="Total Orders"
          value={data.totalOrders.toLocaleString()}
          delta={{ value: 3, trend: 'down' }}
          icon={AlertTriangle}
          gradient="bg-amber-400"
          delay={0.3}
        />
        <StatCard
          title="Total Revenue"
          value={`৳${data.totalRevenue.toLocaleString()}`}
          delta={{ value: 5.1, trend: 'up' }}
          icon={ShoppingCart}
          gradient="bg-purple-400"
          delay={0.4}
        />
      </div>

      {/* Real-time Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <GlassCard className="lg:col-span-2" delay={0.5}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-white">Sales Trend</h3>
              <p className="text-xs text-white/50 mt-0.5">Based on actual database records</p>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={data.chartData}>
              <defs>
                <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.6} />
                  <stop offset="100%" stopColor="#a78bfa" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.5)' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.5)' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: 'rgba(15, 23, 42, 0.9)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: 12,
                  color: '#fff',
                }}
              />
              <Area
                type="monotone"
                dataKey="sales"
                stroke="#a78bfa"
                strokeWidth={3}
                fill="url(#salesGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard delay={0.6}>
          <h3 className="font-semibold text-white mb-1">Top Products</h3>
          <p className="text-xs text-white/50 mb-6">Best selling items</p>

          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.categoryData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis
                type="number"
                tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.5)' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.7)' }}
                axisLine={false}
                tickLine={false}
                width={70}
              />
              <Tooltip
                contentStyle={{
                  background: 'rgba(15, 23, 42, 0.9)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: 12,
                  color: '#fff',
                }}
              />
              <Bar dataKey="value" fill="#34d399" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      {/* AI Insights (Static for now) */}
      <GlassCard delay={0.8}>
        <div className="flex items-center gap-2 mb-5">
          <div className="p-2 rounded-lg bg-gradient-to-br from-pink-500/30 to-purple-500/30">
            <Sparkles size={16} className="text-white" />
          </div>
          <h3 className="font-semibold text-white">System Status</h3>
        </div>
        <p className="text-sm text-white/80">
          Your dashboard is now fully connected to the PostgreSQL database. Real-time sales, revenue, and top-selling products are being calculated directly from your uploaded data and historical records.
        </p>
      </GlassCard>
    </div>
  );
}