"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, MapPin, Package, Clock, Hash, Lock, List, Calendar } from 'lucide-react';

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- 1. Handle Login ---
  const handleLogin = (e) => {
    e.preventDefault();
    if (passwordInput === "Factory2026") {
      setIsAuthenticated(true);
    } else {
      alert("Wrong password");
    }
  };

  // --- 2. Data Fetching & Real-time Logic ---
  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchOrders = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) {
        console.error("Error fetching orders:", error);
      } else {
        setOrders(data || []);
      }
      setLoading(false);
    };

    fetchOrders();

    const channel = supabase
      .channel('admin-updates')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'orders' }, 
        (payload) => {
          setOrders((prev) => [payload.new, ...prev]);
          const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3');
          audio.play().catch(e => console.log("Audio play blocked"));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isAuthenticated]);

  // --- 3. Login Screen UI ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 text-slate-900">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-3xl w-full max-w-md shadow-2xl"
        >
           <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
             <Lock size={32} />
           </div>
           <h2 className="text-2xl font-black text-slate-900 mb-2 text-center">Factory Admin</h2>
           <p className="text-slate-500 text-center mb-8 font-medium">Enter password to view live orders</p>
           
           <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <input 
                type="password" 
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="border-2 border-slate-100 p-4 rounded-2xl text-black font-bold text-center focus:border-blue-500 outline-none transition-all"
                placeholder="••••••••"
                autoFocus
              />
              <button className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-2xl font-black shadow-lg transition-all active:scale-95">
                Unlock Dashboard
              </button>
           </form>
        </motion.div>
      </div>
    );
  }

  // --- 4. Main Dashboard UI ---
  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 md:p-8 text-slate-900">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Live Production Queue</h1>
            <p className="text-slate-500 font-bold flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              Monitoring Live Updates
            </p>
          </div>
          <div className="bg-white px-6 py-3 rounded-2xl shadow-sm border border-slate-100">
            <span className="text-slate-400 font-bold text-sm uppercase">Orders Today</span>
            <p className="text-2xl font-black text-blue-600">{orders.length}</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 text-slate-400 font-bold">Connecting to Database...</div>
        ) : (
          <div className="grid gap-6">
            <AnimatePresence>
              {orders.map((order) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 overflow-hidden"
                >
                  {/* Top Header: Customer Info */}
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 border-b border-slate-50 pb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-blue-100">
                        <Package size={24} />
                      </div>
                      <div>
                        <h3 className="font-black text-slate-900 text-xl leading-tight">{order.customer_name || 'Anonymous Client'}</h3>
                        <div className="flex items-center gap-3 text-slate-500 text-[11px] font-black uppercase tracking-wider mt-1">
                          <span className="flex items-center gap-1 bg-slate-50 px-2 py-0.5 rounded-md"><Hash size={12}/> {order.id.toString().slice(-6)}</span>
                          
                          {/* NEW: DATE AND TIME DISPLAY */}
                          <span className="flex items-center gap-1 text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                            <Calendar size={12}/> 
                            {new Date(order.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock size={12}/> 
                            {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <div className="flex items-center gap-2 text-slate-700 font-bold bg-slate-100 px-4 py-2 rounded-xl text-sm border border-slate-200">
                        <Phone size={14} className="text-blue-500" />
                        {order.contact_number || 'No contact'}
                      </div>
                      <div className="flex items-center gap-2 text-slate-700 font-bold bg-slate-100 px-4 py-2 rounded-xl text-sm border border-slate-200">
                        <MapPin size={14} className="text-red-500" />
                        {order.delivery_location || 'No location'}
                      </div>
                    </div>
                  </div>

                  {/* Order Breakdown Section */}
                  <div className="bg-blue-50/50 rounded-2xl p-5 border border-blue-100/50">
                    <div className="flex items-center gap-2 mb-4 text-blue-900 font-black text-[10px] uppercase tracking-[0.2em]">
                      <List size={14} />
                      Production Requirements
                    </div>
                    
                    <div className="flex flex-wrap gap-3">
                      {order.order_summary && typeof order.order_summary === 'object' ? (
                        Object.entries(order.order_summary).map(([itemSize, quantity]) => (
                          quantity > 0 && (
                            <div key={itemSize} className="bg-white border border-blue-100 px-4 py-3 rounded-2xl shadow-sm flex items-center gap-3">
                              <span className="text-blue-600 font-black text-2xl">{quantity}</span>
                              <div className="flex flex-col leading-tight">
                                <span className="text-slate-400 font-bold text-[10px] uppercase tracking-tight">Cases</span>
                                <span className="text-slate-900 font-black text-sm">{itemSize}</span>
                              </div>
                            </div>
                          )
                        ))
                      ) : (
                        <div className="bg-white border border-blue-100 px-4 py-3 rounded-2xl text-slate-500 font-bold italic">
                          Total: {order.total_quantity} Units (Legacy Format)
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {orders.length === 0 && (
              <div className="bg-white border-2 border-dashed border-slate-200 rounded-[32px] py-20 text-center">
                <p className="text-slate-400 font-bold uppercase tracking-widest italic">Waiting for new incoming orders...</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}