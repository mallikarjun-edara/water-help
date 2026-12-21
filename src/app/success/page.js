"use client";
import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, PhoneCall, Home, PackageCheck, Clock, ClipboardList, Truck } from 'lucide-react';
import Link from 'next/link';

const STEPS = [
  { icon: ClipboardList, label: 'Request received', active: true },
  { icon: PhoneCall, label: 'Quote call', active: false },
  { icon: Truck, label: 'Delivery', active: false },
];

export default function SuccessPage() {
  return (
    <div className="min-h-screen bg-[#F2F6FB] flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      {/* ambient glow */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[480px] h-[480px] rounded-full bg-emerald-200/40 blur-3xl pointer-events-none" />

      {/* 1. Success animation with radiating rings */}
      <motion.div
        initial={{ scale: 0, rotate: -140 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 240, damping: 16 }}
        className="relative w-32 h-32 mb-9 z-10"
      >
        <span className="absolute inset-0 rounded-full border-2 border-emerald-300/60 ripple pointer-events-none" />
        <span className="absolute inset-0 rounded-full border-2 border-emerald-300/40 ripple-late pointer-events-none" />
        <div className="relative w-full h-full bg-gradient-to-br from-emerald-50 to-green-100 rounded-full border border-emerald-100 flex items-center justify-center shadow-[0_18px_40px_-14px_rgba(16,185,129,.45)]">
          <CheckCircle2 size={64} className="text-emerald-500" strokeWidth={2.2} />
        </div>
      </motion.div>

      {/* 2. Confirmation message */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="relative z-10"
      >
        <h1 className="font-display text-4xl font-extrabold text-slate-900 mb-3 tracking-tight">
          Order Confirmed!
        </h1>
        <p className="text-slate-500 text-lg mb-10 max-w-xs mx-auto leading-relaxed">
          Your request has been sent. Our team will contact you shortly for{' '}
          <span className="text-blue-600 font-bold">pricing, billing,</span>{' '}
          and final confirmation.
        </p>
      </motion.div>

      {/* 3. Mini timeline */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
        className="relative z-10 w-full max-w-sm bg-white rounded-[28px] border border-slate-100 shadow-card p-5 mb-6"
      >
        <div className="flex items-center justify-between relative">
          {/* connecting line */}
          <div className="absolute top-6 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-emerald-300 via-blue-200 to-slate-200 rounded-full" />
          {STEPS.map(({ icon: Icon, label, active }) => (
            <div key={label} className="relative z-10 flex flex-col items-center gap-2 w-1/3">
              <span
                className={`w-12 h-12 rounded-2xl flex items-center justify-center border-2 transition-colors ${
                  active
                    ? 'bg-gradient-to-br from-emerald-400 to-green-500 border-emerald-300 text-white shadow-[0_10px_22px_-8px_rgba(16,185,129,.6)]'
                    : 'bg-white border-slate-200 text-slate-300'
                }`}
              >
                <Icon size={19} />
              </span>
              <span className={`text-[9px] font-black uppercase tracking-wider ${active ? 'text-emerald-600' : 'text-slate-400'}`}>
                {label}
              </span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* 4. Status cards */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="relative z-10 w-full max-w-sm grid grid-cols-2 gap-4 mb-10"
      >
        <div className="bg-white p-5 rounded-[26px] border border-slate-100 shadow-card flex flex-col items-center">
          <span className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mb-2.5">
            <PackageCheck className="text-blue-600" size={20} />
          </span>
          <span className="text-[9px] uppercase font-black text-slate-400 tracking-[0.18em]">Order Status</span>
          <span className="text-sm font-display font-extrabold text-slate-800">Processing</span>
        </div>
        <div className="bg-white p-5 rounded-[26px] border border-slate-100 shadow-card flex flex-col items-center">
          <span className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center mb-2.5">
            <Clock className="text-amber-500" size={20} />
          </span>
          <span className="text-[9px] uppercase font-black text-slate-400 tracking-[0.18em]">Expected Call</span>
          <span className="text-sm font-display font-extrabold text-slate-800">Quickly</span>
        </div>
      </motion.div>

      {/* 5. Action button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.75 }}
        className="relative z-10 w-full max-w-sm"
      >
        <Link
          href="/"
          className="w-full bg-brand-gradient text-white py-5 rounded-[24px] font-display font-extrabold text-lg flex items-center justify-center gap-3 shadow-brand active:scale-95 transition-all"
        >
          <Home size={20} /> Back to Home
        </Link>

        <div className="mt-7 flex items-center justify-center gap-2 text-slate-400">
          <PhoneCall size={14} />
          <span className="text-xs font-semibold">Need help? Call Factory Support</span>
        </div>
      </motion.div>
    </div>
  );
}
