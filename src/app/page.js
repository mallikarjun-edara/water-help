"use client";
import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Droplets, MessageSquare, Lock, Timer, Factory, Radio } from 'lucide-react';
import Link from 'next/link';

const BUBBLES = [
  { left: '6%', size: 26, duration: 11, delay: 0, drift: '30px' },
  { left: '16%', size: 14, duration: 9, delay: 2.2, drift: '-24px' },
  { left: '27%', size: 34, duration: 13, delay: 1.1, drift: '18px' },
  { left: '43%', size: 18, duration: 10, delay: 3.4, drift: '-30px' },
  { left: '58%', size: 30, duration: 12, delay: 0.6, drift: '22px' },
  { left: '71%', size: 12, duration: 9.5, delay: 2.8, drift: '-16px' },
  { left: '82%', size: 24, duration: 11.5, delay: 1.7, drift: '26px' },
  { left: '92%', size: 16, duration: 10.5, delay: 0.3, drift: '-20px' },
];

const FEATURES = [
  { icon: Timer, label: 'Quote in minutes' },
  { icon: Factory, label: 'Factory direct' },
  { icon: Radio, label: 'Live order tracking' },
];

export default function LandingPage() {
  return (
    <div className="relative h-screen overflow-hidden bg-gradient-to-b from-[#06234F] via-[#0A4E9E] to-[#0FB9E4] text-white">
      {/* Rising bubbles */}
      {BUBBLES.map((b, i) => (
        <span
          key={i}
          className="bubble"
          style={{
            left: b.left,
            width: b.size,
            height: b.size,
            animationDuration: `${b.duration}s`,
            animationDelay: `${b.delay}s`,
            '--drift': b.drift,
          }}
        />
      ))}

      {/* Ambient glow behind the logo */}
      <div className="absolute -top-28 left-1/2 -translate-x-1/2 w-[540px] h-[540px] rounded-full bg-cyan-400/20 blur-3xl pointer-events-none" />

      {/* Bottom wave */}
      <svg
        className="absolute bottom-0 left-0 w-full h-24 text-white/10"
        viewBox="0 0 1440 120"
        fill="currentColor"
        preserveAspectRatio="none"
      >
        <path d="M0,64 C240,110 480,10 720,44 C960,78 1200,110 1440,64 L1440,120 L0,120 Z" />
      </svg>

      <div className="relative h-full flex flex-col items-center justify-center p-6 pb-16">
        {/* Logo block */}
        <motion.div
          initial={{ opacity: 0, scale: 0.6, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 120, damping: 14 }}
          className="text-center"
        >
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 4.5, ease: 'easeInOut' }}
            className="relative mx-auto w-28 h-28 rounded-[36px] bg-white/10 backdrop-blur-xl border border-white/25 flex items-center justify-center shadow-glow mb-7"
          >
            <Droplets size={54} className="text-white" strokeWidth={1.8} />
            <span className="absolute inset-0 rounded-[36px] border border-white/40 ripple pointer-events-none" />
            <span className="absolute inset-0 rounded-[36px] border border-white/25 ripple-late pointer-events-none" />
          </motion.div>

          <h1 className="font-display text-6xl font-extrabold tracking-tight text-gradient drop-shadow-sm">
            SUNRICH AQUA
          </h1>
          <p className="mt-4 text-sky-100/85 text-lg font-medium max-w-[300px] mx-auto leading-relaxed">
            The fastest way to restock your water inventory.
          </p>
        </motion.div>

        {/* Feature chips */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="mt-8 flex flex-wrap justify-center gap-2"
        >
          {FEATURES.map(({ icon: Icon, label }) => (
            <span
              key={label}
              className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-sky-100/90 bg-white/10 border border-white/20 rounded-full px-4 py-2 backdrop-blur"
            >
              <Icon size={13} className="text-cyan-200" />
              {label}
            </span>
          ))}
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ y: 44, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, type: 'spring', stiffness: 90, damping: 15 }}
          className="mt-10 w-full max-w-[320px] flex flex-col gap-4"
        >
          <Link
            href="/order"
            className="group relative overflow-hidden bg-white text-blue-700 px-10 py-5 rounded-[26px] font-display font-bold text-xl flex items-center justify-center gap-3 shadow-brand hover:shadow-2xl transition-all active:scale-95"
          >
            Start New Order
            <ArrowRight className="transition-transform group-hover:translate-x-1.5" />
          </Link>
          <Link
            href="/complaints"
            className="bg-white/10 backdrop-blur border border-white/25 text-white px-8 py-4 rounded-[22px] font-semibold text-lg flex items-center justify-center gap-3 active:scale-95 hover:bg-white/20 transition-all"
          >
            <MessageSquare size={20} />
            Raise a Complaint
          </Link>
        </motion.div>
      </div>

      {/* Authorized chip */}
      <div className="absolute bottom-6 inset-x-0 flex justify-center">
        <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-sky-100/75 bg-white/5 border border-white/15 rounded-full px-4 py-2 backdrop-blur">
          <Lock size={12} />
          Authorized Distributors Only
        </span>
      </div>
    </div>
  );
}
