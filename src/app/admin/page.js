"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, MapPin, Package, Clock, CheckCircle, Hash, Lock } from 'lucide-react';

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [orders, setOrders] = useState([]);

  // Handle Login
  const handleLogin = (e) => {
    e.preventDefault();
    if (passwordInput === "Factory2026") {
      setIsAuthenticated(true);
    } else {
      alert("Wrong password");
    }
  };

  // 1. If NOT authenticated, show the login box
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl w-full max-w-md">
           <h2 className="text-2xl font-bold text-black mb-4 text-center">Admin Login</h2>
           <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <input 
                type="password" 
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="border-2 p-3 rounded-xl text-black"
                placeholder="Enter Password"
              />
              <button className="bg-blue-600 text-white p-3 rounded-xl font-bold">
                Unlock
              </button>
           </form>
        </div>
      </div>
    );
  }

  // 2. If authenticated, show the dashboard
  return (
    <div className="min-h-screen bg-gray-100 p-8">
       <h1 className="text-black text-2xl font-bold">Factory Dashboard</h1>
       {/* YOUR EXISTING TABLE/LIST CODE GOES HERE */}
       {orders.map(order => (
         <div key={order.id} className="text-black">{order.customer_name}</div>
       ))}
    </div>
  );
}
