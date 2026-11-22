import {
  LayoutDashboard, Package, Warehouse, TrendingUp,
  BarChart3, Bot, X, Upload, LogOut // <-- LogOut আইকনটি এখানে যোগ করা হলো
} from 'lucide-react';

const items = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'inventory', label: 'Inventory', icon: Warehouse },
  { id: 'forecast', label: 'Forecast', icon: TrendingUp },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'chatbot', label: 'AI Assistant', icon: Bot },
  { id: 'importData', label: 'Import Data', icon: Upload },
];

// onLogout প্যারামিটারটি যোগ করা হলো
export default function Sidebar({ page, setPage, open, setOpen, onLogout }) {
  const NavContent = () => (
    <>
      <div className="flex items-center gap-3 px-6 py-6 border-b border-white/10">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-white/30 to-white/10 backdrop-blur flex items-center justify-center border border-white/30">
          <TrendingUp size={20} className="text-white" />
        </div>
        <div>
          <h1 className="font-bold text-white leading-tight">ForecastAI</h1>
          <p className="text-xs text-white/60">Supply Chain</p>
        </div>
        <button
          onClick={() => setOpen(false)}
          className="ml-auto lg:hidden text-white/60 hover:text-white"
        >
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 py-6 px-3 space-y-1">
        {items.map((item, i) => {
          const Icon = item.icon;
          const active = page === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setPage(item.id);
                setOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 fade-in-up ${
                active
                  ? 'nav-active text-white'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <Icon size={18} />
              <span>{item.label}</span>
              {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white" />}
            </button>
          );
        })}
      </nav>

      {/* User Profile & Logout Section */}
      <div className="p-4 border-t border-white/10 space-y-3">
        <div className="glass rounded-2xl p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">
            HJ
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white truncate">Hasan Jakariya</p>
            <p className="text-xs text-white/60 truncate">admin@forecastai.com</p>
          </div>
        </div>
        
        {/* Sign Out Button */}
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-300 text-sm font-medium transition-all"
        >
          <LogOut size={16} /> Sign Out
        </button>
      </div>
    </>
  );

  return (
    <>
      <aside className="hidden lg:flex flex-col w-64 h-screen sticky top-0 glass-dark border-r border-white/10">
        <NavContent />
      </aside>

      {open && (
        <>
          <div
            className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40 fade-in"
            onClick={() => setOpen(false)}
          />
          <aside className="lg:hidden fixed inset-y-0 left-0 w-72 z-50 glass-dark flex flex-col fade-in">
            <NavContent />
          </aside>
        </>
      )}
    </>
  );
}