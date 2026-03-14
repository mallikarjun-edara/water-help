"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, MapPin, Package, Clock, CheckCircle, Hash, Lock } from 'lucide-react';

export default function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [isSyncing, setIsSyncing] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const handleLogin = (e) => {
    e.preventDefault();
    // Set your own password here!
    if (passwordInput === "Factory2026") { 
      setIsAuthenticated(true);
    } else {
      alert("Incorrect Password");
    }
  };
  useEffect(() => {
    if (!isAuthenticated) return;

  useEffect(() => {
    // 1. Initial Fetch of recent 10 orders
    const getInitialOrders = async () => {
      setIsSyncing(true);
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) console.error("Error fetching orders:", error);
      else setOrders(data || []);
      setIsSyncing(false);
    };

    getInitialOrders();

    // 2. Real-time Subscription with Duplicate Prevention
    const channel = supabase
      .channel('admin-live-updates')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'orders' }, 
        (payload) => {
          setOrders((prev) => {
            // Check if ID already exists to prevent duplicate cards
            const isDuplicate = prev.some(order => order.id === payload.new.id);
            if (isDuplicate) return prev;
            return [payload.new, ...prev];
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }
  , [isAuthenticated]);
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }} 
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-8 rounded-[32px] shadow-2xl max-w-sm w-full text-center"
        >
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Lock size={32} />
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-2">Admin Access</h2>
          <p className="text-slate-500 text-sm font-bold mb-6">Enter password to view live orders</p>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <input 
              type="password" 
              placeholder="Enter Password"
              className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 focus:border-blue-500 outline-none font-bold text-center"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
            />
            <button className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black hover:bg-blue-700 transition-colors">
              Unlock Dashboard
            </button>
          </form>
        </motion.div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 md:p-8">
      <header className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Factory Intake</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className={`w-2 h-2 rounded-full ${isSyncing ? 'bg-orange-400 animate-pulse' : 'bg-green-500'}`}></span>
            <p className="text-slate-500 font-bold text-xs uppercase tracking-widest">
              {isSyncing ? 'Syncing Records...' : 'Live System Active'}
            </p>
          </div>
        </div>
        
        <div className="flex gap-3">
          <div className="bg-white border-2 border-slate-200 px-4 py-2 rounded-2xl flex items-center gap-2">
            <Hash size={16} className="text-blue-600" />
            <span className="font-black text-slate-900 text-lg">{orders.length}</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Recent</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        <AnimatePresence mode='popLayout'>
          {orders.map((order) => (
            <motion.div
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              key={order.id}
              className="bg-white rounded-[32px] border-2 border-slate-100 p-6 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start mb-6">
                  <div className="bg-blue-50 text-blue-700 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-tighter">
                    {order.created_at ? new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just Now'}
                  </div>
                  <span className="text-slate-300 font-bold text-[10px]">
                    ID: #{order.id ? order.id.toString().slice(-4) : 'NEW'}
                  </span>
                </div>

                <h2 className="text-2xl font-black text-slate-900 mb-1">{order.customer_name}</h2>
                <a href={`tel:${order.contact_number}`} className="flex items-center gap-2 text-blue-600 font-black mb-6 hover:underline">
                  <Phone size={18} fill="currentColor" className="text-blue-100" />
                  {order.contact_number}
                </a>

                {/* Items Summary */}
                <div className="bg-slate-50 rounded-[24px] p-5 mb-6 border border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-4 tracking-widest flex items-center gap-2">
                    <Package size={14} /> Order Requirements
                  </p>
                  <div className="space-y-3">
                    {Object.entries(order.order_summary || {}).map(([size, qty]) => (
                      <div key={size} className="flex justify-between items-center border-b border-slate-200 pb-2 last:border-0">
                        <span className="font-bold text-slate-700">{size}</span>
                        <span className="font-black text-slate-900 bg-white px-3 py-1 rounded-lg border border-slate-200">{qty} Cases</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Delivery Pin */}
                <div className="flex items-start gap-3 bg-blue-50/50 p-4 rounded-2xl mb-6">
                  <MapPin size={20} className="text-blue-600 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-[9px] font-black text-blue-400 uppercase tracking-widest">Delivery Address</p>
                    <p className="text-sm font-bold text-slate-700 leading-tight">{order.delivery_location}</p>
                  </div>
                </div>
              </div>

              {/* Action */}
              <button className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-3 active:scale-95 transition-all shadow-lg shadow-slate-200">
                <CheckCircle size={18} /> Mark as Dispatched
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </main>

      {orders.length === 0 && !isSyncing && (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <Clock size={48} className="mb-4 opacity-20" />
          <p className="font-bold tracking-tight">Waiting for new orders...</p>
        </div>
      )}
    </div>
  );
  })}
