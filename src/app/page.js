"use client";
import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Droplets } from 'lucide-react';
import Link from 'next/link'; // Import the Link tool

export default function LandingPage() {
  return (
    <div className="h-screen bg-blue-600 flex flex-col items-center justify-center text-white p-6">
      {/* Animated Logo Section */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <div className="bg-white/20 p-6 rounded-full inline-block mb-6">
          <Droplets size={80} className="text-white" />
        </div>
        <h1 className="text-4xl font-black mb-2 tracking-tighter">SUNRICH AQUA</h1>
        <p className="text-blue-100 mb-12 max-w-[250px] mx-auto">
          The fastest way to restock your water inventory.
        </p>
      </motion.div>

      {/* The Redirect Button */}
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <Link href="/order">
          <button className="bg-white text-blue-600 px-10 py-5 rounded-3xl font-bold text-xl flex items-center gap-3 shadow-2xl hover:bg-blue-50 transition-all active:scale-95">
            Start New Order
            <ArrowRight />
          </button>
        </Link>
        <Link href="/complaints">
    <button className="w-full bg-blue-500/30 text-white border border-white/30 px-8 py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 active:scale-95 transition-all">
      Raise a Complaint
    </button>
  </Link>
      </motion.div>

      <p className="fixed bottom-10 text-blue-300 text-sm font-medium">
        Authorized Distributors Only
      </p>
    </div>
  );
}