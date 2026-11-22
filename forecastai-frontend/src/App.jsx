import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Inventory from './pages/Inventory';
import Forecast from './pages/Forecast';
import Analytics from './pages/Analytics';
import Chatbot from './pages/Chatbot';
import DataImport from './pages/DataImport';
import Login from './pages/Login'; // <-- Login পেজ ইমপোর্ট করা হলো

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [page, setPage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // পেজ রিলোড দিলে চেক করবে ইউজারের কাছে টোকেন আছে কিনা
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsAuthenticated(true);
    }
  }, []);

  // লগআউট ফাংশন (টোকেন মুছে দেবে)
  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
  };

  // যদি ইউজার লগইন না করা থাকে, তবে শুধু Login পেজ দেখাবে
  if (!isAuthenticated) {
    return <Login onLogin={() => setIsAuthenticated(true)} />;
  }

  // লগইন করা থাকলে এই পেজগুলো দেখাবে
  const pages = {
    dashboard: <Dashboard />,
    products: <Products />,
    inventory: <Inventory />,
    forecast: <Forecast />,
    analytics: <Analytics />,
    chatbot: <Chatbot />,
    importData: <DataImport />,
  };

  return (
    <div className="min-h-screen relative">
      {/* Animated background orbs */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      <div className="relative z-10 flex">
        {/* Sidebar */}
        <Sidebar
          page={page}
          setPage={setPage}
          open={sidebarOpen}
          setOpen={setSidebarOpen}
          onLogout={handleLogout} // <-- Sidebar-এ Logout ফাংশন পাঠানো হলো
        />

        {/* Main content */}
        <div className="flex-1 min-w-0">
          <Topbar onMenuClick={() => setSidebarOpen(true)} />
          <main className="p-4 sm:p-6 lg:p-8">
            <div key={page} className="fade-in">
              {pages[page]}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}