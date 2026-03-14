"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, MapPin, Package, Clock, Hash, Lock, List } from 'lucide-react';

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const handleLogin = (e) => {
    e.preventDefault();
    if (passwordInput === "Factory2026") {
      setIsAuthenticated(true);
    } else {
      alert("Wrong password");
    }
  };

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
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl w-full max-w-md shadow-2xl">
           <h2 className="text-2xl font-black text-slate-900 mb-6 text-center text-black">Factory Admin</h2>
           <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <input 
                type="password" 
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="border-2 border-slate-100 p-4 rounded-2xl text-black font-bold text-center outline-none focus:border-blue-500"
                placeholder="Enter Password"
              />
              <button className="bg-blue-600 text-white p-4 rounded-2xl font-black">Unlock</button>
           </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 md:p-8 text-slate-900">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-black mb-8 text-black">Live Production Queue</h1>

        {loading ? (
          <div className="text-center py-20 font-bold text-slate-400">Loading factory data...</div>
        ) : (
          <div className="grid gap-6">
            <AnimatePresence>
              {orders.map((order) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100"
                >
                  {/* Top Row: Name and Contact */}
                  <div className="flex flex-col md:flex-row justify-between mb-6 border-b border-slate-50 pb-4 gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center">
                        <Package size={24} />
                      </div>
                      <div>
                        <h3 className="font-black text-xl text-black">{order.customer_name}</h3>
                        <p className="text-slate-500 font-bold text-sm flex items-center gap-2">
                          <Hash size={14}/> {order.id.toString().slice(-4)} • <Clock size={14}/> {new Date(order.created_at).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <span className="bg-slate-100 text-slate-700 px-4 py-2 rounded-xl font-bold flex items-center gap-2">
                        <Phone size={16} className="text-blue-500" /> {order.contact_number}
                      </span>
                      <span className="bg-red-50 text-red-700 px-4 py-2 rounded-xl font-bold flex items-center gap-2">
                        <MapPin size={16} /> {order.delivery_location}
                      </span>
                    </div>
                  </div>

                  {/* BOTTOM ROW: The Detailed Order Breakdown */}
                  <div className="bg-blue-50/50 rounded-2xl p-5">
                    <h4 className="text-blue-900 font-black text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
                      <List size={14} /> Order Breakdown
                    </h4>
                    <div className="flex flex-wrap gap-3">
                      {order.order_summary && typeof order.order_summary === 'object' ? (
                        Object.entries(order.order_summary).map(([size, qty]) => (
                          qty > 0 && (
                            <div key={size} className="bg-white border border-blue-100 px-4 py-3 rounded-xl shadow-sm">
                              <span className="text-blue-600 font-black text-lg">{qty}</span>
                              <span className="text-slate-400 font-bold ml-2">Cases of</span>
                              <span className="text-slate-900 font-black ml-1">{size}</span>
                            </div>
                          )
                        ))
                      ) : (
                        <div className="text-slate-500 font-bold italic">No detail provided - Total: {order.total_quantity}</div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}