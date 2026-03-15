"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Phone, MapPin, Package, Clock, Lock, 
  Search, LayoutDashboard, ChevronRight 
} from 'lucide-react';

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // --- 1. PIN Login Logic ---
  const handleLogin = (e) => {
    if (e) e.preventDefault();
    if (passwordInput === "2756") {
      setIsAuthenticated(true);
    } else if (passwordInput.length === 4) {
      alert("Invalid PIN");
      setPasswordInput("");
    }
  };

  // Auto-submit when 4 digits are entered
  useEffect(() => {
    if (passwordInput.length === 4) {
      handleLogin();
    }
  }, [passwordInput]);

  // --- 2. Real-time Data Fetching ---
  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchOrders = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(30);

      if (!error) setOrders(data || []);
      setLoading(false);
    };

    fetchOrders();

    const channel = supabase.channel('admin-updates')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, 
        (payload) => {
          setOrders((prev) => [payload.new, ...prev]);
          new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3').play().catch(() => {});
        })
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [isAuthenticated]);

  const filteredOrders = orders.filter(o => 
    o.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.delivery_location?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --- 3. PIN Entry Screen ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-4">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }} 
          animate={{ scale: 1, opacity: 1 }} 
          className="bg-white p-10 rounded-[40px] w-full max-w-sm shadow-2xl shadow-black/50 text-center"
        >
          <div className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl shadow-blue-200">
            <Lock size={36} className="text-white" />
          </div>
          
          <h2 className="text-3xl font-black text-slate-900 mb-2">Admin PIN</h2>
          <p className="text-slate-400 mb-8 font-bold text-xs uppercase tracking-widest">
            Factory Access Terminal
          </p>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="relative">
              <input 
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength="4"
                value={passwordInput} 
                autoFocus
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, ''); // Only allow numbers
                  setPasswordInput(val);
                }}
                // ULTRA VISIBILITY: Huge text, blue color, and wide spacing
                className="w-full p-6 bg-slate-50 border-4 border-slate-100 rounded-[28px] text-center font-black text-5xl tracking-[0.4em] text-blue-600 focus:border-blue-600 focus:bg-white outline-none transition-all placeholder:text-slate-200"
                placeholder="0000"
              />
            </div>

            {/* Visual PIN Dots */}
            <div className="flex justify-center gap-3">
              {[1, 2, 3, 4].map((dot) => (
                <div 
                  key={dot}
                  className={`w-4 h-4 rounded-full transition-colors duration-200 ${
                    passwordInput.length >= dot ? 'bg-blue-600' : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>
          </form>

          <p className="mt-12 text-slate-300 font-bold text-[10px] uppercase tracking-widest">
            &copy; 2026 Secure Access
          </p>
        </motion.div>
      </div>
    );
  }

  // --- 4. Main Dashboard UI ---
  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-900 font-sans antialiased">
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 md:px-8 py-4">
        <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white">
              <LayoutDashboard size={20} />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight">Command Center</h1>
              <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span> Live Production
              </p>
            </div>
          </div>

          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" placeholder="Search District or Shop..."
              value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-6 py-3 bg-slate-100 border-none rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold text-sm"
            />
          </div>
        </div>
      </nav>

      <main className="max-w-[1400px] mx-auto p-4 md:p-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-200">
            <p className="text-slate-400 font-black text-[10px] uppercase tracking-widest mb-1">Queue Depth</p>
            <p className="text-3xl font-black text-blue-600">{filteredOrders.length}</p>
          </div>
          <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-200">
            <p className="text-slate-400 font-black text-[10px] uppercase tracking-widest mb-1">Last Update</p>
            <p className="text-3xl font-black text-slate-800">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <AnimatePresence>
            {filteredOrders.map((order) => (
              <motion.div
                key={order.id}
                layout
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white group rounded-[32px] border border-slate-200 hover:border-blue-400 transition-all flex flex-col md:flex-row overflow-hidden shadow-sm hover:shadow-xl hover:shadow-blue-900/5"
              >
                {/* Left Panel: Distributor Info */}
                <div className="md:w-2/5 p-6 border-r border-slate-50 flex flex-col justify-between bg-slate-50/30">
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <div className="bg-white border border-slate-200 px-3 py-1 rounded-full text-[10px] font-black text-slate-400">
                        #{order.id.toString().slice(-5)}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] font-black text-blue-500 uppercase tracking-tighter">
                        <Clock size={12}/> {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                    <h3 className="text-xl font-black text-slate-900 leading-tight mb-2 group-hover:text-blue-600 transition-colors">
                      {order.customer_name || 'Generic Distributor'}
                    </h3>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-slate-500 text-xs font-bold bg-white/50 p-2 rounded-xl border border-slate-100">
                        <MapPin size={14} className="text-red-500 shrink-0" />
                        <span className="truncate">{order.delivery_location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-500 text-xs font-bold bg-white/50 p-2 rounded-xl border border-slate-100">
                        <Phone size={14} className="text-blue-500 shrink-0" />
                        {order.contact_number}
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-6 flex gap-2">
                    <a href={`tel:${order.contact_number}`} className="flex-1 bg-blue-600 text-white py-3 rounded-2xl flex items-center justify-center gap-2 font-black text-xs active:scale-95 transition-all shadow-lg shadow-blue-100">
                      <Phone size={14} /> Call Now
                    </a>
                  </div>
                </div>

                {/* Right Panel: Production List */}
                <div className="md:w-3/5 p-6 bg-white flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">Product Manifest</span>
                    <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-1 rounded-md tracking-widest">
                      {new Date(order.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-2 flex-grow">
                    {order.order_summary && typeof order.order_summary === 'object' ? (
                      Object.entries(order.order_summary).map(([size, qty]) => qty > 0 && (
                        <div key={size} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100 group-hover:bg-blue-50/50 group-hover:border-blue-100 transition-colors">
                          <div className="flex flex-col">
                            <span className="text-slate-900 font-black text-sm uppercase">{size}</span>
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter italic">Standard Packaging</span>
                          </div>
                          <div className="text-right">
                            <span className="text-2xl font-black text-slate-900">{qty}</span>
                            <span className="text-[10px] font-black text-slate-400 ml-1 uppercase">Cases</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="h-full flex items-center justify-center border-2 border-dashed border-slate-100 rounded-2xl italic text-slate-400 text-xs">
                        Manual Entry: {order.total_quantity} units
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filteredOrders.length === 0 && (
          <div className="py-32 text-center">
            <div className="w-20 h-20 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-4">
               <Package size={32} className="text-slate-400" />
            </div>
            <p className="text-slate-400 font-black uppercase tracking-widest">No Incoming Shipments</p>
          </div>
        )}
      </main>
    </div>
  );
}