"use client";
import React, { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Phone, Mail, CheckCircle, ArrowLeft, Loader2, ClipboardList,
  MapPin, ChevronDown, AlertCircle, PackageOpen, ShieldCheck, Droplets,
} from 'lucide-react';
import Link from 'next/link';
import { DISTRICT_DATA } from '@/lib/districts';
import { PRODUCTS } from '@/lib/products';

// Friendly display name per product id ("1L_SCR" -> "1 Liter SCR")
const PRODUCT_LABELS = Object.fromEntries(PRODUCTS.map((p) => [p.id, p.size]));

// Robust cart parsing: crashes are impossible on a malformed/stale link.
function parseOrder(raw) {
  try {
    const parsed = JSON.parse(raw || '{}');
    const clean = {};
    for (const [id, qty] of Object.entries(parsed)) {
      const n = parseInt(qty, 10);
      if (PRODUCT_LABELS[id] && Number.isFinite(n) && n > 0) {
        clean[id] = Math.min(n, 9999);
      }
    }
    return clean;
  } catch {
    return {};
  }
}

function FieldError({ message }) {
  if (!message) return null;
  return (
    <motion.p
      initial={{ opacity: 0, x: -6 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-center gap-1.5 text-xs font-bold text-red-500 mt-1.5 pl-1"
    >
      <AlertCircle size={13} className="shrink-0" /> {message}
    </motion.p>
  );
}

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const orderData = parseOrder(searchParams.get('order'));
  const totalCases = Object.values(orderData).reduce((a, b) => a + b, 0);

  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    email: '',
    district: '',
    town: '',
    landmark: ''
  });

  const setField = (key) => (e) => {
    setFormData((prev) => ({ ...prev, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    setServerError('');
  };

  const validate = () => {
    const next = {};
    if (!formData.name.trim()) next.name = 'Name or shop name is required.';
    const digits = formData.contact.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(digits)) {
      next.contact = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (!formData.district) next.district = 'Select a district.';
    if (!formData.town) next.town = 'Select a town / area.';
    if (formData.email.trim() && !/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      next.email = 'Enter a valid email, or leave it empty.';
    }
    return next;
  };

  const handleConfirmOrder = async (e) => {
    e.preventDefault();
    setServerError('');

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          contact: formData.contact.replace(/\D/g, ''),
          email: formData.email.trim(),
          district: formData.district,
          town: formData.town,
          landmark: formData.landmark.trim(),
          order_summary: orderData,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Could not place the order. Please try again.');
      }
      router.push('/success');
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputShell = (hasError) =>
    `w-full pl-12 pr-4 py-4 bg-white rounded-[20px] border-2 text-gray-900 font-semibold focus:outline-none transition-all text-base ${
      hasError
        ? 'border-red-300 focus:border-red-500 bg-red-50/40'
        : 'border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
    }`;

  // Empty / broken cart: guide back to the grid.
  if (totalCases === 0) {
    return (
      <div className="min-h-screen bg-[#F2F6FB] flex flex-col items-center justify-center p-6 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="bg-white p-10 rounded-[36px] shadow-card border border-slate-100 max-w-sm w-full"
        >
          <div className="w-24 h-24 bg-gradient-to-br from-sky-50 to-blue-100 rounded-[28px] flex items-center justify-center mx-auto mb-7 border border-blue-100">
            <PackageOpen size={38} className="text-blue-600" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 mb-2">
            Your order list is empty
          </h1>
          <p className="text-slate-500 text-sm font-medium mb-8 leading-relaxed">
            Pick the cases you need first, then come back to review them.
          </p>
          <Link
            href="/order"
            className="w-full bg-brand-gradient text-white py-4 rounded-[20px] font-display font-extrabold flex items-center justify-center gap-2 shadow-brand active:scale-95 transition-all"
          >
            Back to Selection Grid
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F2F6FB] p-4 pb-14">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link
          href="/order"
          className="w-12 h-12 bg-white rounded-[18px] shadow-card border border-slate-100 flex items-center justify-center active:scale-95 transition-transform"
          aria-label="Back to selection"
        >
          <ArrowLeft size={20} className="text-slate-600" />
        </Link>
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 tracking-tight">
            Review Order
          </h1>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
            Step 2 of 2 — Your details
          </p>
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 max-w-lg mx-auto">

        {/* Order summary */}
        <section className="bg-white rounded-[32px] p-6 shadow-card border border-slate-100">
          <h2 className="flex items-center gap-2 font-bold text-slate-800 mb-2 text-xs uppercase tracking-[0.16em]">
            <span className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
              <ClipboardList size={15} className="text-blue-600" />
            </span>
            Selected Items
          </h2>
          <div className="divide-y divide-slate-50">
            {Object.entries(orderData).map(([id, qty]) => (
              <div key={id} className="py-3.5 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-sky-50 to-blue-100 border border-blue-100 flex items-center justify-center shrink-0">
                    <Droplets size={17} className="text-blue-500" />
                  </span>
                  <div>
                    <p className="font-display font-bold text-slate-800 text-sm">{PRODUCT_LABELS[id]}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Water Cases</p>
                  </div>
                </div>
                <div className="bg-blue-50 px-4 py-2 rounded-2xl border border-blue-100">
                  <span className="font-display font-extrabold text-blue-700">{qty}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 bg-brand-gradient rounded-[22px] px-5 py-4 flex justify-between items-center text-white shadow-brand">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-sky-100">
              Total Quantity
            </p>
            <p className="font-display font-extrabold text-2xl leading-none">
              {totalCases} <span className="text-sm font-bold text-sky-100">Cases</span>
            </p>
          </div>
        </section>

        {/* Distributor details */}
        <section className="bg-white rounded-[32px] p-6 shadow-card border border-slate-100">
          <h2 className="font-display font-extrabold text-slate-900 mb-6 text-base flex items-center gap-2">
            <span className="w-1.5 h-5 rounded-full bg-brand-gradient inline-block" />
            Distributor Details
          </h2>
          <form onSubmit={handleConfirmOrder} noValidate>
            <div className="space-y-5">

              <div>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500" size={18} />
                  <input
                    type="text"
                    placeholder="Full Name / Shop Name"
                    className={inputShell(errors.name)}
                    value={formData.name}
                    onChange={setField('name')}
                  />
                </div>
                <FieldError message={errors.name} />
              </div>

              <div>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500" size={18} />
                  <input
                    type="tel"
                    inputMode="numeric"
                    placeholder="Mobile Number"
                    className={inputShell(errors.contact)}
                    value={formData.contact}
                    onChange={setField('contact')}
                  />
                </div>
                <FieldError message={errors.contact} />
              </div>

              {/* District */}
              <div>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500 z-10" size={18} />
                  <select
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value, town: '' })}
                    className={`w-full pl-12 pr-10 py-4 bg-white border-2 rounded-[20px] text-slate-900 font-semibold focus:outline-none appearance-none cursor-pointer transition-all ${
                      errors.district
                        ? 'border-red-300 bg-red-50/40'
                        : 'border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
                    }`}
                  >
                    <option value="">Select District</option>
                    {Object.keys(DISTRICT_DATA).sort().map((dist) => (
                      <option key={dist} value={dist}>{dist}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
                </div>
                <FieldError message={errors.district} />
              </div>

              {/* Town (conditional) */}
              <AnimatePresence>
                {formData.district && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-500 z-10" size={18} />
                      <select
                        value={formData.town}
                        onChange={setField('town')}
                        className={`w-full pl-12 pr-10 py-4 border-2 rounded-[20px] text-slate-900 font-semibold focus:outline-none appearance-none cursor-pointer transition-all ${
                          errors.town
                            ? 'border-red-300 bg-red-50/40'
                            : 'border-cyan-200 bg-cyan-50/40 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
                        }`}
                      >
                        <option value="">Select Town / Area</option>
                        {DISTRICT_DATA[formData.district].map((town) => (
                          <option key={town} value={town}>{town}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
                    </div>
                    <FieldError message={errors.town} />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Landmark */}
              <div className="relative">
                <MapPin className="absolute left-4 top-5 text-slate-400" size={18} />
                <textarea
                  placeholder="Street Name / Landmark (Optional)"
                  rows="2"
                  className="w-full pl-12 pr-4 py-4 bg-white rounded-[20px] border-2 border-slate-200 text-gray-900 font-semibold placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all resize-none"
                  value={formData.landmark}
                  onChange={setField('landmark')}
                />
              </div>

              {/* Email */}
              <div>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500" size={18} />
                  <input
                    type="email"
                    placeholder="Email Address (Optional)"
                    className={inputShell(errors.email)}
                    value={formData.email}
                    onChange={setField('email')}
                  />
                </div>
                <FieldError message={errors.email} />
              </div>
            </div>

            {serverError && (
              <motion.p
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 flex items-center gap-2 text-sm font-bold text-red-600 bg-red-50 border border-red-100 rounded-[18px] px-4 py-3"
              >
                <AlertCircle size={16} className="shrink-0" /> {serverError}
              </motion.p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-7 w-full bg-brand-gradient text-white py-5 rounded-[24px] font-display font-extrabold text-lg flex items-center justify-center gap-3 shadow-brand active:scale-95 transition-all disabled:opacity-60 disabled:shadow-none"
            >
              {loading ? <Loader2 className="animate-spin" /> : <>Confirm & Request Pricing <CheckCircle size={20} /></>}
            </button>

            <p className="mt-4 flex items-center justify-center gap-2 text-[11px] font-bold text-slate-400">
              <ShieldCheck size={13} className="text-emerald-500" />
              No payment now — the factory calls you back with pricing.
            </p>
          </form>
        </section>
      </motion.div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center font-bold text-blue-600 animate-pulse">Initializing Order...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
