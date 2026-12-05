import { useState } from 'react';
import axios from 'axios'; // <-- এখানে api এর জায়গায় axios ইমপোর্ট করো
import { Lock, Mail, TrendingUp, Loader2, User } from 'lucide-react';

export default function Login({ onLogin }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isRegistering) {
        // Register
        await axios.post('https://ai-driven-supply-chain-and-demand.onrender.com/api/register', formData);
        setIsRegistering(false); // রেজিস্ট্রেশন সফল হলে লগইনে পাঠাবে
        setError('Registration successful! Please login.');
      } else {
        // Login (FastAPI OAuth2 expects form-data)
        const formDetails = new URLSearchParams();
        formDetails.append('username', formData.email);
        formDetails.append('password', formData.password);

        const res = await axios.post('https://ai-driven-supply-chain-and-demand.onrender.com/api/login', formDetails, {
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
});
        
        localStorage.setItem('token', res.data.access_token);
        onLogin(); // App.jsx-কে জানানো হলো
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 relative">
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-indigo-500 rounded-full filter blur-3xl opacity-30" />
      
      <div className="w-full max-w-md glass p-8 rounded-3xl border border-white/20 relative z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-400 to-purple-600 flex items-center justify-center mb-4">
            <TrendingUp size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">{isRegistering ? 'Create Account' : 'Welcome Back'}</h1>
        </div>

        {error && (
          <div className={`mb-4 p-3 rounded-xl text-sm text-center border ${error.includes('successful') ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200' : 'bg-red-500/20 border-red-500/50 text-red-200'}`}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegistering && (
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={18} />
              <input type="text" placeholder="Full Name" required
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 focus:ring-2 focus:ring-indigo-400" />
            </div>
          )}
          
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={18} />
            <input type="email" placeholder="Email Address" required
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 focus:ring-2 focus:ring-indigo-400" />
          </div>

          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={18} />
            <input type="password" placeholder="Password" required
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 focus:ring-2 focus:ring-indigo-400" />
          </div>

          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-all">
            {loading ? <Loader2 className="animate-spin mx-auto" size={20} /> : (isRegistering ? 'Register' : 'Sign In')}
          </button>
        </form>

        <p className="text-center text-sm text-white/60 mt-6 cursor-pointer hover:text-white" onClick={() => setIsRegistering(!isRegistering)}>
          {isRegistering ? 'Already have an account? Sign In' : "Don't have an account? Register"}
        </p>
      </div>
    </div>
  );
}