"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Plus, Minus, Droplets, ArrowRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';

// Updated products (Prices removed)
const products = [
  { id: "200ml", size: "200ml", img: "/sunrich.png" },
  { id: "500ml", size: "500ml", img: "/sunrich.png" },
  { id: "1L_SCR", size: "1 Liter SCR", img: "/sunrich.png" },
  { id: "1L", size: "1 Liter", img: "/sunrich.png" },
];

export default function WaterApp() {
  const [cart, setCart] = useState({});
  const [isLaunching, setIsLaunching] = useState(true);

  // 1. Splash Screen Timer
  useEffect(() => {
    const timer = setTimeout(() => setIsLaunching(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  const updateQty = (id, delta) => {
    setCart(prev => ({ ...prev, [id]: Math.max(0, (prev[id] || 0) + delta) }));
  };

  const handleInputChange = (id, value) => {
    const numValue = value === "" ? 0 : parseInt(value);
    if (!isNaN(numValue)) {
      setCart(prev => ({
        ...prev,
        [id]: Math.max(0, numValue)
      }));
    }
  };

  // Calculate total number of cases selected
  const totalQuantity = Object.values(cart).reduce((sum, qty) => sum + qty, 0);

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      <AnimatePresence>
        {isLaunching ? (
          /* --- THE SPLASH SCREEN --- */
          <motion.div
            key="splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 z-50 bg-blue-600 flex flex-col items-center justify-center text-white"
          >
            <motion.div
              animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              <Droplets size={100} fill="white" />
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-6 text-3xl font-black tracking-tighter"
            >
              SUNRICH AQUA
            </motion.h1>
            <p className="opacity-70 font-medium">Loading Inventory...</p>
          </motion.div>
        ) : (
          /* --- THE MAIN APP --- */
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="pb-32"
          >
            <header className="bg-blue-600 text-white p-6 rounded-b-[40px] shadow-xl text-center relative">
              <Link href="/">
                <button className="absolute left-4 top-6 text-white/70 hover:text-white transition-colors">
                  ← Back
                </button>
              </Link>
              <h1 className="text-xl font-bold flex items-center justify-center gap-2">
                <Droplets size={20} /> Selection Grid
              </h1>
            </header>

            <main className="p-4 grid grid-cols-2 gap-4 mt-4">
              {products.map((product, idx) => (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  key={product.id}
                  className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center"
                >
                  <img src={product.img} className="w-24 h-24 object-contain mb-2" alt={product.size} />
                  <h3 className="font-bold text-gray-800 text-sm mb-3 uppercase tracking-tight">{product.size}</h3>
                  
                  <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1 w-full border border-gray-200">
                    <button 
                      onClick={() => updateQty(product.id, -1)} 
                      className="w-9 h-9 bg-white rounded-lg flex items-center justify-center shadow-sm active:bg-gray-200 transition-colors"
                    >
                      <Minus size={14} className="text-gray-600"/>
                    </button>
                    
                    <input 
                      type="number" 
                      value={cart[product.id] || ""} 
                      onChange={(e) => handleInputChange(product.id, e.target.value)}
                      placeholder="0"
                      className="w-full bg-transparent text-center font-bold text-blue-600 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    
                    <button 
                      onClick={() => updateQty(product.id, 1)} 
                      className="w-9 h-9 bg-blue-600 text-white rounded-lg flex items-center justify-center shadow-sm active:bg-blue-700 transition-colors"
                    >
                      <Plus size={14}/>
                    </button>
                  </div>
                </motion.div>
              ))}
            </main>

            {/* --- BOTTOM SUMMARY BAR --- */}
            {/* --- ULTRA-COMPACT BOTTOM BAR --- */}
{totalQuantity > 0 && (
  <motion.div 
    initial={{ y: 100 }} 
    animate={{ y: 0 }}
    className="fixed bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md border border-blue-100 shadow-2xl rounded-2xl p-3 z-40"
  >
    <div className="flex items-center justify-between gap-3">
      
      {/* 1. Left Side: Grand Total & Mini Icons */}
      <div className="flex flex-col min-w-0">
        <p className="text-[10px] font-black text-blue-600 uppercase tracking-tighter">
          Total: {totalQuantity} Cases
        </p>
        
        {/* Horizontal list of small quantities */}
        <div className="flex gap-1 overflow-x-auto no-scrollbar mt-1">
          {Object.entries(cart).map(([id, qty]) => qty > 0 && (
            <div key={id} className="flex-shrink-0 bg-gray-100 px-2 py-0.5 rounded-md border border-gray-200">
              <span className="text-[9px] font-bold text-gray-700">{id}: {qty}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Right Side: Reset & Review Button */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <button 
          onClick={() => setCart({})} 
          className="text-[10px] font-bold text-red-500 underline px-1"
        >
          Reset
        </button>
        
        <Link 
          href={{ 
            pathname: '/checkout', 
            query: { order: JSON.stringify(cart) } 
          }}
        >
          <button className="bg-blue-600 text-white px-5 py-3 rounded-xl font-black text-sm flex items-center gap-2 shadow-lg active:scale-95 transition-all">
            Review <ArrowRight size={16} />
          </button>
        </Link>
      </div>
    </div>
  </motion.div>
)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}