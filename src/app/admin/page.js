"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, MapPin, Package, Clock, CheckCircle, Hash, Lock } from 'lucide-react';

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
    // Only connect to Supabase if the user is authenticated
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

    // Listen for NEW orders in real-time
    const channel = supabase
      .channel('admin-updates')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'orders' }, 
        (payload) => {
          // Add new order to the top of the list
          setOrders((prev) => [payload.new, ...prev]);
          
          // Optional: Play a sound when a new order arrives
          const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3');
          audio.play().catch(e => console.log("Audio play blocked"));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isAuthenticated]); // Reruns when password becomes correct

  // --- 3. Login Screen UI ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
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
    <div className="min-h-screen bg-[#F8FAFC] p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-black text-slate-900">Live Orders</h1>
            <p className="text-slate-500 font-bold flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              Monitoring Factory Pipeline
            </p>
          </div>
          <div className="bg-white px-6 py-3 rounded-2xl shadow-sm border border-slate-100">
            <span className="text-slate-400 font-bold text-sm uppercase">Total Today</span>
            <p className="text-2xl font-black text-blue-600">{orders.length}</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 text-slate-400 font-bold">Loading secure data...</div>
        ) : (
          <div className="grid gap-4">
            <AnimatePresence>
              {orders.map((order) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-white p-6 rounded-[24px] shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                      <Package size={24} />
                    </div>
                    <div>
                      <h3 className="font-black text-slate-900 text-lg">{order.customer_name}</h3>
                      <div className="flex items-center gap-3 text-slate-500 text-sm font-bold">
                        <span className="flex items-center gap-1"><Hash size={14}/> {order.id.toString().slice(-4)}</span>
                        <span className="flex items-center gap-1"><Clock size={14}/> {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-6">
                    <div className="flex items-center gap-2 text-slate-600 font-bold bg-slate-50 px-4 py-2 rounded-xl">
                      <Phone size={16} className="text-blue-500" />
                      {order.phone}
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 font-bold">
                      <MapPin size={16} className="text-red-500" />
                      {order.location}
                    </div>
                    <div className="bg-blue-600 text-white px-5 py-2 rounded-full font-black text-sm">
                      {order.quantity} Units
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {orders.length === 0 && (
              <div className="bg-white border-2 border-dashed border-slate-200 rounded-[32px] py-20 text-center">
                <p className="text-slate-400 font-bold">Waiting for new orders...</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}