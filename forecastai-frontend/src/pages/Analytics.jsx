import { useState, useEffect } from 'react';
import api from '../api'; // <-- api ইমপোর্ট করা হলো
import { Loader2 } from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import GlassCard from '../components/GlassCard';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function Analytics() {
  const [data, setData] = useState({ trendData: [], topProducts: [], revenueData: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // এখানে api.get('/sales') ব্যবহার করা হলো
    api.get('/sales')
      .then((res) => {
        const sales = res.data.sales;
        if (sales.length === 0) {
          setLoading(false);
          return;
        }

        const trendMap = {};
        const productMap = {};
        const revenueMap = {};

        sales.forEach(sale => {
          // ট্রেন্ড ডেটা (তারিখ অনুযায়ী)
          const date = new Date(sale.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          if (!trendMap[date]) trendMap[date] = 0;
          trendMap[date] += sale.quantity;

          // প্রোডাক্ট ডেটা (কোনটি বেশি বিক্রি হচ্ছে)
          if (!productMap[sale.product_name]) productMap[sale.product_name] = 0;
          productMap[sale.product_name] += sale.quantity;

          // রেভিনিউ ডেটা (কোন প্রোডাক্ট থেকে কত টাকা এসেছে)
          if (!revenueMap[sale.product_name]) revenueMap[sale.product_name] = 0;
          revenueMap[sale.product_name] += (sale.quantity * sale.price);
        });

        const trendData = Object.keys(trendMap).map(date => ({ date, sales: trendMap[date] })).reverse();
        const topProducts = Object.keys(productMap).map(name => ({ name, quantity: productMap[name] })).sort((a, b) => b.quantity - a.quantity).slice(0, 5);
        const revenueData = Object.keys(revenueMap).map(name => ({ name, value: revenueMap[name] })).sort((a, b) => b.value - a.value).slice(0, 5);

        setData({ trendData, topProducts, revenueData });
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex h-[80vh] flex-col items-center justify-center">
        <Loader2 className="animate-spin text-white mb-4" size={40} />
        <p className="text-white">Loading Analytics...</p>
      </div>
    );
  }

  const tooltipStyle = {
    background: 'rgba(15, 23, 42, 0.9)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255,255,255,0.2)',
    borderRadius: 12,
    color: '#fff',
  };

  return (
    <div className="space-y-6">
      <div className="fade-in-up">
        <h1 className="text-3xl font-bold gradient-text">Analytics</h1>
        <p className="text-white/60 mt-1">Live insights from your PostgreSQL database</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trend Chart */}
        <GlassCard delay={0.1} className="lg:col-span-2">
          <h3 className="font-semibold text-white mb-1">Sales Trend</h3>
          <p className="text-xs text-white/50 mb-6">Total units sold per day</p>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.5)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.5)' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="sales" stroke="#6366f1" strokeWidth={3} dot={{ fill: '#6366f1', r: 4 }} name="Units Sold" />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>

        {/* Top Products Chart */}
        <GlassCard delay={0.2}>
          <h3 className="font-semibold text-white mb-1">Top Selling Products</h3>
          <p className="text-xs text-white/50 mb-6">By quantity sold</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.topProducts} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis type="number" tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.5)' }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.7)' }} axisLine={false} tickLine={false} width={80} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="quantity" fill="#10b981" radius={[0, 8, 8, 0]} name="Quantity" />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>

        {/* Revenue Distribution Chart */}
        <GlassCard delay={0.3}>
          <h3 className="font-semibold text-white mb-1">Revenue Distribution</h3>
          <p className="text-xs text-white/50 mb-6">Revenue generated by top products</p>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={data.revenueData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} innerRadius={60} paddingAngle={5} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {data.revenueData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="rgba(255,255,255,0.2)" strokeWidth={2} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} formatter={(value) => `৳${value.toLocaleString()}`} />
              <Legend wrapperStyle={{ color: '#fff' }} />
            </PieChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>
    </div>
  );
}