import { Menu, Search, Bell, Settings } from 'lucide-react';

export default function Topbar({ onMenuClick }) {
  return (
    <header className="sticky top-0 z-30 glass border-b border-white/10 px-4 sm:px-6 lg:px-8 py-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg glass-hover text-white"
          >
            <Menu size={20} />
          </button>

          <div className="relative hidden md:block flex-1 max-w-md">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50"
            />
            <input
              placeholder="Search products, SKUs..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/50 text-sm focus:outline-none focus:ring-2 focus:ring-white/40 focus:bg-white/15 transition-all"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button className="relative p-2.5 rounded-xl glass-hover text-white">
            <Bell size={18} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-400 rounded-full pulse-dot" />
          </button>

          <button className="p-2.5 rounded-xl glass-hover text-white">
            <Settings size={18} />
          </button>

          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl glass">
            <span className="w-2 h-2 rounded-full bg-emerald-400 pulse-dot" />
            <span className="text-xs text-white/80">Live</span>
          </div>
        </div>
      </div>
    </header>
  );
}