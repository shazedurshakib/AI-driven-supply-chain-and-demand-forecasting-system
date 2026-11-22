import GlassCard from './GlassCard';

export default function StatCard({ title, value, delta, icon: Icon, gradient, delay = 0 }) {
  return (
    <GlassCard delay={delay} className="relative overflow-hidden">
      <div
        className={`absolute -top-8 -right-8 w-32 h-32 rounded-full opacity-40 blur-2xl ${gradient}`}
      />

      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-sm text-white/70 font-medium">{title}</p>
            <p className="text-3xl font-bold text-white mt-2">{value}</p>
          </div>
          <div className="p-3 rounded-xl bg-white/15 border border-white/20">
            <Icon size={20} className="text-white" />
          </div>
        </div>

        {delta && (
          <div className="flex items-center gap-2">
            <span
              className={`text-xs font-semibold px-2 py-1 rounded-lg ${
                delta.trend === 'up'
                  ? 'bg-emerald-400/20 text-emerald-300'
                  : 'bg-red-400/20 text-red-300'
              }`}
            >
              {delta.trend === 'up' ? '↑' : '↓'} {delta.value}%
            </span>
            <span className="text-xs text-white/60">vs last month</span>
          </div>
        )}
      </div>
    </GlassCard>
  );
}