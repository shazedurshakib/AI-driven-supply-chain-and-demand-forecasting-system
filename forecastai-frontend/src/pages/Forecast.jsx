import { useState, useEffect } from 'react';
import api from '../api'; // <-- api ইমপোর্ট করা আছে
import { Sparkles, Download } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts';
import GlassCard from '../components/GlassCard';

export default function Forecast() {
  const [forecastData, setForecastData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // FastAPI থেকে ডেটা নিয়ে আসা (api.get ব্যবহার করা হলো)
    api.get('/forecast')
      .then(response => {
        // চার্টের ফরম্যাট অনুযায়ী ডেটা সাজানো (Recharts এর জন্য)
        const formattedData = response.data.forecast.map(item => ({
          date: item.date,
          predicted: item.predicted_demand,
          lower: item.lower_bound,
          upper: item.upper_bound,
          // ডেমো actual ডেটা (কারণ ব্যাকএন্ডে actual history চার্টে পাঠানো হয়নি)
          actual: item.predicted_demand - 20 
        }));
        setForecastData(formattedData);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching data:", err);
        setError("Failed to fetch forecast data. Please ensure the backend is running.");
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
         <div className="text-white text-xl animate-pulse">Loading AI Forecast Data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[80vh] items-center justify-center text-center">
         <p className="text-red-400 text-xl bg-red-500/20 p-4 rounded-xl border border-red-500/50">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 fade-in-up">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Demand Forecast</h1>
          <p className="text-white/60 mt-1">AI-powered predictions for next 30 days</p>
        </div>
        <button className="glass-hover glass rounded-xl px-5 py-3 text-sm font-medium text-white flex items-center gap-2 self-start sm:self-auto">
          <Download size={16} /> Export
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Data Points', value: forecastData.length, color: 'from-indigo-500/30 to-purple-500/30' },
          { label: 'Model', value: 'Prophet', color: 'from-pink-500/30 to-rose-500/30' },
          { label: 'Confidence', value: '95%', color: 'from-emerald-500/30 to-teal-500/30' },
        ].map((s, i) => (
          <GlassCard key={i} delay={0.1 + i * 0.1} className="relative overflow-hidden">
            <div className={`absolute -top-6 -right-6 w-24 h-24 rounded-full bg-gradient-to-br ${s.color} blur-2xl opacity-60`} />
            <div className="relative">
              <p className="text-sm text-white/70">{s.label}</p>
              <p className="text-2xl font-bold text-white mt-2">{s.value}</p>
            </div>
          </GlassCard>
        ))}
      </div>

      <GlassCard delay={0.4}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold text-white">Prediction Chart</h3>
            <p className="text-xs text-white/50 mt-0.5">
              Real-time data from PostgreSQL & Prophet AI
            </p>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={380}>
          <AreaChart data={forecastData}>
            <defs>
              <linearGradient id="band" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#34d399" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#34d399" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.5)' }}
              interval={4}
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
            <Legend />
            <Area dataKey="upper" stroke="none" fill="url(#band)" name="Upper Bound" />
            <Area dataKey="lower" stroke="none" fill="url(#band)" name="Lower Bound" />
            <Area
              dataKey="actual"
              stroke="#818cf8"
              strokeWidth={2.5}
              fill="none"
              name="Historical (Simulated)"
            />
            <Area
              dataKey="predicted"
              stroke="#34d399"
              strokeWidth={2.5}
              strokeDasharray="6 6"
              fill="none"
              name="AI Prediction"
            />
          </AreaChart>
        </ResponsiveContainer>
      </GlassCard>

      <GlassCard delay={0.5}>
        <div className="flex items-center gap-2 mb-4">
          <div className="p-2 rounded-lg bg-gradient-to-br from-pink-500/30 to-purple-500/30">
            <Sparkles size={16} className="text-white" />
          </div>
          <h3 className="font-semibold text-white">AI Explanation</h3>
        </div>
        <p className="text-sm text-white/80 leading-relaxed">
          This chart is powered by <strong>Facebook Prophet</strong> running on Python FastAPI backend. The model successfully connected to your <strong>PostgreSQL database</strong>, analyzed the seeded historical sales patterns, and projected demand for the next 30 days. The green shaded area represents the confidence interval.
        </p>
      </GlassCard>
    </div>
  );
}