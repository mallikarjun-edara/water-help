"use client";
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Phone, MapPin, Package, Clock, Lock, Search, LayoutDashboard,
  MessageSquare, Inbox, LogOut, ShieldCheck, Wifi, Box, Droplets, Activity,
} from 'lucide-react';
import { STATUS_OPTIONS } from '@/lib/order-status';

const STATUS_STYLES = {
  'Quote Requested': 'bg-sky-500/15 text-sky-300 border-sky-400/30',
  'Contacted': 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  'Confirmed': 'bg-violet-500/15 text-violet-300 border-violet-400/30',
  'Delivered': 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  'Cancelled': 'bg-rose-500/15 text-rose-300 border-rose-400/30',
};

// Short chime on a newly arrived order (no external audio file needed).
function playChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const t0 = ctx.currentTime;
    [880, 1174].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.connect(gain);
      gain.connect(ctx.destination);
      const start = t0 + i * 0.18;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.22, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.35);
      osc.start(start);
      osc.stop(start + 0.4);
    });
  } catch (e) {
    /* audio not available — silent */
  }
}

const timeOf = (iso) =>
  new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

function relativeTime(iso) {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

export default function AdminDashboard() {
  const [checking, setChecking] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);
  const [pinErrorCount, setPinErrorCount] = useState(0);
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState('orders');
  const [mode, setMode] = useState('mock');
  const [orders, setOrders] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loadedOnce, setLoadedOnce] = useState(false);

  const latestIdRef = useRef(null);
  const submittingRef = useRef(false);

  // --- 1. Restore session on load ---
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/admin/session');
        const data = await res.json();
        if (cancelled) return;
        setAuthed(Boolean(data.authenticated));
        setMode(data.mode || 'mock');
      } catch {
        if (!cancelled) setAuthed(false);
      } finally {
        if (!cancelled) setChecking(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // --- 2. Login (server verifies the PIN, we only collect the digits) ---
  const submitPin = async (value) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setLoggingIn(true);
    setPinError(false);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: value }),
      });
      if (res.ok) {
        setAuthed(true);
      } else {
        setPinError(true);
        setPinErrorCount((c) => c + 1);
        setPin('');
      }
    } catch {
      setPinError(true);
      setPinErrorCount((c) => c + 1);
      setPin('');
    } finally {
      submittingRef.current = false;
      setLoggingIn(false);
    }
  };

  useEffect(() => {
    if (pin.length === 4 && !loggingIn) {
      submitPin(pin);
    }
  }, [pin]); // eslint-disable-line react-hooks/exhaustive-deps

  const logout = async () => {
    try { await fetch('/api/admin/logout', { method: 'POST' }); } catch {}
    setAuthed(false);
    setOrders([]);
    setComplaints([]);
    setLoadedOnce(false);
    latestIdRef.current = null;
  };

  // --- 3. Polling data fetch (5s) + chime when a new order lands ---
  const fetchAll = useCallback(async () => {
    try {
      const [ordersRes, complaintsRes] = await Promise.all([
        fetch('/api/admin/orders'),
        fetch('/api/admin/complaints'),
      ]);
      if (ordersRes.status === 401) {
        setAuthed(false);
        return;
      }
      const ordersData = await ordersRes.json();
      const complaintsData = await complaintsRes.json();

      setMode(ordersData.mode || 'mock');
      const incoming = ordersData.orders || [];
      setOrders(incoming);
      setComplaints(complaintsData.complaints || []);
      setLoadedOnce(true);

      const newest = incoming[0];
      if (newest) {
        if (latestIdRef.current !== null && newest.id !== latestIdRef.current) {
          playChime();
        }
        latestIdRef.current = newest.id;
      }
    } catch {
      /* transient network hiccup — next poll will recover */
    }
  }, []);

  useEffect(() => {
    if (!authed) return;
    fetchAll();
    const timer = setInterval(fetchAll, 5000);
    return () => clearInterval(timer);
  }, [authed, fetchAll]);

  // --- 4. Status updates (optimistic, revert on failure) ---
  const changeStatus = async (id, status) => {
    const prev = orders;
    setOrders((os) => os.map((o) => (o.id === id ? { ...o, status } : o)));
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) setOrders(prev);
    } catch {
      setOrders(prev);
    }
  };

  const filteredOrders = orders.filter((o) =>
    o.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.delivery_location?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredComplaints = complaints.filter((c) =>
    c.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.contact_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --- 5. Stats ---
  const pendingCount = orders.filter(
    (o) => o.status !== 'Delivered' && o.status !== 'Cancelled'
  ).length;
  const todayKey = new Date().toDateString();
  const casesToday = orders
    .filter((o) => new Date(o.created_at).toDateString() === todayKey)
    .reduce((sum, o) => sum + (o.total_quantity || 0), 0);
  const lastOrder = orders[0];

  // --- PIN Entry Screen ---
  if (checking) {
    return (
      <div className="min-h-screen bg-[#060B18] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-sky-500/20 border-t-sky-400 rounded-full animate-spin" />
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="relative min-h-screen bg-[#060B18] flex items-center justify-center p-4 overflow-hidden">
        {/* ambient glows + grid */}
        <div className="absolute -top-40 -left-32 w-[480px] h-[480px] rounded-full bg-blue-600/25 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-40 -right-24 w-[420px] h-[420px] rounded-full bg-cyan-500/20 blur-3xl pointer-events-none" />
        <div className="absolute inset-0 grid-dark pointer-events-none" />

        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 18 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 130, damping: 16 }}
          className="relative bg-white/[0.05] backdrop-blur-2xl p-10 rounded-[40px] w-full max-w-sm shadow-2xl shadow-black/60 border border-white/10 text-center"
        >
          <div className="relative w-20 h-20 mx-auto mb-8">
            <span className="absolute -inset-3 rounded-[30px] border border-sky-400/20 ripple pointer-events-none" />
            <div className="relative w-full h-full bg-brand-gradient rounded-[26px] flex items-center justify-center shadow-glow">
              <Lock size={34} className="text-white" />
            </div>
          </div>

          <h2 className="font-display text-3xl font-extrabold text-white mb-2 tracking-tight">
            Admin PIN
          </h2>
          <p className="text-slate-400 mb-9 font-bold text-[10px] uppercase tracking-[0.28em]">
            Factory Access Terminal
          </p>

          <motion.div
            key={pinErrorCount}
            animate={pinErrorCount > 0 ? { x: [0, -10, 10, -6, 6, 0] } : {}}
            transition={{ duration: 0.4 }}
          >
            <input
              type="password"
              inputMode="numeric"
              autoComplete="off"
              pattern="[0-9]*"
              maxLength="4"
              value={pin}
              autoFocus
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '');
                setPin(val);
                setPinError(false);
              }}
              className="w-full p-6 bg-white/[0.04] border-2 border-white/10 rounded-[26px] text-center font-display font-extrabold text-5xl tracking-[0.35em] text-sky-300 focus:border-sky-400/60 focus:bg-white/[0.07] outline-none transition-all placeholder:text-slate-700"
              placeholder="0000"
            />

            {/* Visual PIN dots */}
            <div className="flex justify-center gap-3 mt-7">
              {[1, 2, 3, 4].map((dot) => (
                <div
                  key={dot}
                  className={`w-3.5 h-3.5 rounded-full transition-all duration-200 ${
                    pinError
                      ? 'bg-rose-400 scale-110'
                      : pin.length >= dot
                        ? 'bg-gradient-to-r from-sky-400 to-cyan-300 scale-110 shadow-glow'
                        : 'bg-slate-700'
                  }`}
                />
              ))}
            </div>

            <p className={`text-xs font-bold mt-5 h-4 ${pinError ? 'text-rose-400' : 'text-transparent'}`}>
              Invalid PIN — try again
            </p>
          </motion.div>

          <p className="mt-9 text-slate-600 font-bold text-[10px] uppercase tracking-[0.28em]">
            &copy; 2026 Sunrich Aqua · Secure Access
          </p>
        </motion.div>
      </div>
    );
  }

  // --- Main Dashboard UI ---
  return (
    <div className="min-h-screen bg-[#0A1122] text-slate-200 font-sans antialiased">
      {/* Nav */}
      <nav className="sticky top-0 z-40 bg-[#0A1122]/85 backdrop-blur-xl border-b border-white/[0.06] px-4 md:px-8 py-4">
        <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-brand-gradient rounded-2xl flex items-center justify-center text-white shadow-glow">
              <LayoutDashboard size={20} />
            </div>
            <div>
              <h1 className="font-display text-xl font-extrabold tracking-tight text-white">
                Command Center
              </h1>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                <span className="text-emerald-300">Live</span>
                <span className="mx-1 text-slate-600">|</span>
                {mode === 'mock' ? (
                  <span className="text-amber-300">Demo Data</span>
                ) : (
                  <span className="flex items-center gap-1 text-emerald-300">
                    <Wifi size={10} /> Supabase
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-96">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={17} />
              <input
                type="text" placeholder="Search name, shop or location..."
                value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-6 py-3 bg-white/[0.05] border border-white/10 rounded-2xl outline-none focus:border-sky-400/50 focus:bg-white/[0.08] font-semibold text-sm text-slate-100 placeholder:text-slate-500 transition-all"
              />
            </div>
            <button
              onClick={logout}
              title="Log out"
              className="w-11 h-11 shrink-0 bg-white/[0.05] border border-white/10 hover:border-rose-400/40 hover:text-rose-300 text-slate-400 rounded-2xl flex items-center justify-center transition-colors"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-[1400px] mx-auto p-4 md:p-8">
        {mode === 'mock' && (
          <div className="mb-6 flex items-center gap-2.5 bg-amber-400/10 border border-amber-400/25 text-amber-200 rounded-[20px] px-4 py-3 text-xs font-bold">
            <ShieldCheck size={16} className="shrink-0" />
            Demo mode: sample data lives in memory and resets when the server restarts.
            Add Supabase keys (see README) to switch to your real database.
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
          <motion.div
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white/[0.04] border border-white/[0.08] p-5 rounded-[28px] shadow-lg shadow-black/20"
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.18em]">Queue Depth</p>
              <span className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-400/25 flex items-center justify-center">
                <Activity size={16} className="text-sky-300" />
              </span>
            </div>
            <p className="font-display text-4xl font-extrabold leading-none bg-gradient-to-r from-sky-300 to-cyan-300 bg-clip-text text-transparent">
              {pendingCount}
            </p>
            <p className="text-[10px] font-bold text-slate-500 mt-2">open of {orders.length} total orders</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }}
            className="bg-white/[0.04] border border-white/[0.08] p-5 rounded-[28px] shadow-lg shadow-black/20"
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.18em]">Cases Today</p>
              <span className="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-400/25 flex items-center justify-center">
                <Box size={16} className="text-blue-300" />
              </span>
            </div>
            <p className="font-display text-4xl font-extrabold leading-none text-white">{casesToday}</p>
            <p className="text-[10px] font-bold text-slate-500 mt-2">
              {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })} volume
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}
            className="bg-white/[0.04] border border-white/[0.08] p-5 rounded-[28px] shadow-lg shadow-black/20"
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.18em]">Last Order</p>
              <span className="w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-400/25 flex items-center justify-center">
                <Clock size={16} className="text-violet-300" />
              </span>
            </div>
            <p className="font-display text-4xl font-extrabold leading-none text-white">
              {lastOrder ? timeOf(lastOrder.created_at) : '--:--'}
            </p>
            <p className="text-[10px] font-bold text-slate-500 mt-2">
              {lastOrder ? relativeTime(lastOrder.created_at) : 'no orders yet'}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}
            className="bg-white/[0.04] border border-white/[0.08] p-5 rounded-[28px] shadow-lg shadow-black/20"
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.18em]">Auto-refresh</p>
              <span className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center">
                <Droplets size={16} className="text-emerald-300" />
              </span>
            </div>
            <p className="font-display text-4xl font-extrabold leading-none text-emerald-300 flex items-center gap-2">
              5s <span className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse" />
            </p>
            <p className="text-[10px] font-bold text-slate-500 mt-2">live polling with chime</p>
          </motion.div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2.5 mb-7">
          {[
            { key: 'orders', icon: Box, label: `Orders (${filteredOrders.length})` },
            { key: 'complaints', icon: MessageSquare, label: `Complaints (${filteredComplaints.length})` },
          ].map(({ key, icon: Icon, label }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`relative px-5 py-3 rounded-2xl text-[11px] font-black uppercase tracking-[0.14em] flex items-center gap-2 transition-colors ${
                tab === key ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab === key && (
                <motion.span
                  layoutId="admin-tab"
                  className="absolute inset-0 bg-brand-gradient rounded-2xl shadow-brand"
                  transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                />
              )}
              <Icon size={14} className="relative z-10" />
              <span className="relative z-10">{label}</span>
            </button>
          ))}
        </div>

        {tab === 'orders' ? (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <AnimatePresence>
              {filteredOrders.map((order) => (
                <motion.div
                  key={order.id}
                  layout
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  className="group bg-white/[0.04] border border-white/[0.08] rounded-[28px] overflow-hidden hover:border-sky-400/40 hover:bg-white/[0.06] transition-all flex flex-col md:flex-row shadow-lg shadow-black/20"
                >
                  {/* Left panel: distributor info */}
                  <div className="md:w-2/5 p-6 border-b md:border-b-0 md:border-r border-white/[0.06] bg-white/[0.02] flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center mb-4">
                        <div className="bg-white/[0.05] border border-white/10 px-3 py-1 rounded-full text-[10px] font-black text-slate-400 tracking-wider">
                          #{order.id.toString().slice(-5)}
                        </div>
                        <div className="flex items-center gap-1 text-[10px] font-black text-sky-300 uppercase tracking-tight">
                          <Clock size={12} /> {timeOf(order.created_at)}
                        </div>
                      </div>
                      <h3 className="font-display text-xl font-extrabold text-white leading-tight mb-3 group-hover:text-sky-300 transition-colors">
                        {order.customer_name || 'Generic Distributor'}
                      </h3>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2.5 text-slate-400 text-xs font-bold bg-white/[0.04] p-2.5 rounded-2xl border border-white/[0.06]">
                          <span className="w-7 h-7 rounded-lg bg-rose-500/15 border border-rose-400/25 flex items-center justify-center shrink-0">
                            <MapPin size={13} className="text-rose-300" />
                          </span>
                          <span className="truncate">{order.delivery_location}</span>
                        </div>
                        <div className="flex items-center gap-2.5 text-slate-400 text-xs font-bold bg-white/[0.04] p-2.5 rounded-2xl border border-white/[0.06]">
                          <span className="w-7 h-7 rounded-lg bg-sky-500/15 border border-sky-400/25 flex items-center justify-center shrink-0">
                            <Phone size={13} className="text-sky-300" />
                          </span>
                          {order.contact_number}
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 space-y-2">
                      <select
                        value={order.status}
                        onChange={(e) => changeStatus(order.id, e.target.value)}
                        className={`w-full px-3 py-2.5 rounded-2xl text-[11px] font-black uppercase tracking-[0.12em] border cursor-pointer outline-none transition-colors [&>option]:bg-slate-900 [&>option]:text-slate-100 ${
                          STATUS_STYLES[order.status] || STATUS_STYLES['Quote Requested']
                        }`}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <a
                        href={`tel:${order.contact_number}`}
                        className="w-full bg-brand-gradient text-white py-3 rounded-2xl flex items-center justify-center gap-2 font-black text-xs active:scale-95 transition-all shadow-brand"
                      >
                        <Phone size={14} /> Call Now
                      </a>
                    </div>
                  </div>

                  {/* Right panel: production manifest */}
                  <div className="md:w-3/5 p-6 flex flex-col">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">
                        Product Manifest
                      </span>
                      <span className="text-[10px] font-black text-sky-300 bg-sky-500/10 border border-sky-400/20 px-2.5 py-1 rounded-lg tracking-widest">
                        {new Date(order.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2 flex-grow">
                      {order.order_summary && typeof order.order_summary === 'object' ? (
                        Object.entries(order.order_summary).map(([size, qty]) => qty > 0 && (
                          <div
                            key={size}
                            className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.04] border border-white/[0.06] group-hover:bg-sky-500/[0.07] group-hover:border-sky-400/20 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500/20 to-cyan-500/10 border border-sky-400/25 flex items-center justify-center">
                                <Droplets size={15} className="text-sky-300" />
                              </span>
                              <div className="flex flex-col">
                                <span className="text-white font-display font-bold text-sm uppercase">{size}</span>
                                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tight italic">
                                  Standard Packaging
                                </span>
                              </div>
                            </div>
                            <div className="text-right">
                              <span className="font-display text-2xl font-extrabold text-white">{qty}</span>
                              <span className="text-[10px] font-black text-slate-500 ml-1 uppercase">Cases</span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="h-full flex items-center justify-center border-2 border-dashed border-white/10 rounded-2xl italic text-slate-500 text-xs">
                          Manual Entry: {order.total_quantity} units
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {loadedOnce && filteredOrders.length === 0 && (
              <div className="py-28 text-center col-span-full">
                <div className="w-20 h-20 bg-white/[0.05] border border-white/10 rounded-[26px] flex items-center justify-center mx-auto mb-4">
                  <Package size={30} className="text-slate-500" />
                </div>
                <p className="text-slate-500 font-black uppercase tracking-[0.2em]">No Incoming Shipments</p>
              </div>
            )}
          </div>
        ) : (
          /* --- Complaints Tab --- */
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <AnimatePresence>
              {filteredComplaints.map((complaint) => (
                <motion.div
                  key={complaint.id}
                  layout
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  className="bg-white/[0.04] border border-white/[0.08] rounded-[28px] p-6 shadow-lg shadow-black/20 hover:border-amber-400/30 transition-all"
                >
                  <div className="flex justify-between items-center mb-4">
                    <div className="bg-white/[0.05] border border-white/10 px-3 py-1 rounded-full text-[10px] font-black text-slate-400 tracking-wider">
                      #{complaint.id.toString().slice(-5)}
                    </div>
                    <div className="flex items-center gap-1 text-[10px] font-black text-sky-300 uppercase tracking-tight">
                      <Clock size={12} /> {timeOf(complaint.created_at)} ·{' '}
                      {new Date(complaint.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                    </div>
                  </div>

                  <p className="text-slate-200 font-semibold leading-relaxed mb-5">
                    {complaint.message}
                  </p>

                  <div className="flex items-center gap-2 flex-wrap">
                    {complaint.contact_name || complaint.contact_number ? (
                      <>
                        {complaint.contact_name && (
                          <span className="inline-flex items-center gap-2 bg-white/[0.05] border border-white/10 rounded-xl px-3 py-2 text-xs font-bold text-slate-300">
                            <span className="w-6 h-6 rounded-lg bg-violet-500/15 border border-violet-400/25 flex items-center justify-center">
                              <Package size={12} className="text-violet-300" />
                            </span>
                            {complaint.contact_name}
                          </span>
                        )}
                        {complaint.contact_number && (
                          <a
                            href={`tel:${complaint.contact_number}`}
                            className="inline-flex items-center gap-2 bg-sky-500/15 border border-sky-400/30 text-sky-300 rounded-xl px-3 py-2 text-xs font-bold"
                          >
                            <Phone size={12} /> {complaint.contact_number}
                          </a>
                        )}
                      </>
                    ) : (
                      <span className="italic text-slate-500 text-xs font-semibold">
                        Anonymous complaint
                      </span>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {loadedOnce && filteredComplaints.length === 0 && (
              <div className="py-28 text-center col-span-full">
                <div className="w-20 h-20 bg-white/[0.05] border border-white/10 rounded-[26px] flex items-center justify-center mx-auto mb-4">
                  <Inbox size={30} className="text-slate-500" />
                </div>
                <p className="text-slate-500 font-black uppercase tracking-[0.2em]">No Complaints</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
