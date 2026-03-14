"use client";
import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, PhoneCall, Home, PackageCheck, Clock } from 'lucide-react';
import Link from 'next/link';

export default function SuccessPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
      
      {/* 1. Success Animation */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="w-28 h-28 bg-green-50 rounded-full flex items-center justify-center mb-8"
      >
        <CheckCircle2 size={70} className="text-green-500" />
      </motion.div>

      {/* 2. Main Confirmation Message */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h1 className="text-3xl font-black text-gray-900 mb-3 tracking-tight">
          Order Confirmed!
        </h1>
        <p className="text-gray-500 text-lg mb-10 max-w-xs mx-auto leading-relaxed">
          Your request has been sent. Our team will contact you shortly for 
          <span className="text-blue-600 font-bold"> pricing, billing, </span> 
          and final confirmation.
        </p>
      </motion.div>

      {/* 3. Status Info Cards */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="w-full max-w-sm grid grid-cols-2 gap-4 mb-12"
      >
        <div className="bg-gray-50 p-5 rounded-[24px] border border-gray-100 flex flex-col items-center">
          <PackageCheck className="text-blue-600 mb-2" size={24} />
          <span className="text-[10px] uppercase font-black text-gray-400 tracking-widest">Order Status</span>
          <span className="text-sm font-bold text-gray-800">Processing</span>
        </div>
        <div className="bg-gray-50 p-5 rounded-[24px] border border-gray-100 flex flex-col items-center">
          <Clock className="text-blue-600 mb-2" size={24} />
          <span className="text-[10px] uppercase font-black text-gray-400 tracking-widest">Expected Call</span>
          <span className="text-sm font-bold text-gray-800">Quickly</span>
        </div>
      </motion.div>

      {/* 4. Action Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="w-full max-w-sm"
      >
        <Link href="/">
          <button className="w-full bg-blue-600 text-white py-5 rounded-[24px] font-black text-lg flex items-center justify-center gap-3 shadow-xl shadow-blue-100 active:scale-95 transition-all">
            <Home size={22} /> Back to Home
          </button>
        </Link>
        
        <div className="mt-8 flex items-center justify-center gap-2 text-gray-400">
          <PhoneCall size={14} />
          <span className="text-xs font-medium">Need help? Call Factory Support</span>
        </div>
      </motion.div>
    </div>
  );
}