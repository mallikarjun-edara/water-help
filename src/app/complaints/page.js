"use client";
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Send, ArrowLeft, CheckCircle2, AlertCircle, User, Phone } from 'lucide-react';
import Link from 'next/link';

const MAX_LEN = 2000;

export default function ComplaintPage() {
  const [form, setForm] = useState({ message: '', name: '', contact: '' });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const setField = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    setError('');
  };

  const submitComplaint = async (e) => {
    e.preventDefault();
    if (!form.message.trim()) {
      setError('Please describe the issue first.');
      return;
    }
    if (form.contact.trim() && !/^[6-9]\d{9}$/.test(form.contact.replace(/\D/g, ''))) {
      setError('Enter a valid 10-digit mobile number, or leave it empty.');
      return;
    }
    setSending(true);
    setError('');

    try {
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: form.message.trim(),
          name: form.name.trim(),
          contact: form.contact.replace(/\D/g, ''),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Could not submit the complaint. Please try again.');
      }
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F2F6FB] p-6">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-8 font-semibold"
      >
        <ArrowLeft size={18} /> Back
      </Link>

      {done ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-10 rounded-[36px] shadow-card border border-slate-100 max-w-lg mx-auto text-center mt-10"
        >
          <motion.div
            initial={{ scale: 0, rotate: -120 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 240, damping: 15, delay: 0.1 }}
            className="w-24 h-24 bg-gradient-to-br from-emerald-50 to-green-100 rounded-full border border-emerald-100 flex items-center justify-center mx-auto mb-7"
          >
            <CheckCircle2 size={46} className="text-emerald-500" />
          </motion.div>
          <h2 className="font-display text-2xl font-extrabold text-slate-900 mb-2">
            Complaint submitted
          </h2>
          <p className="text-slate-500 font-medium mb-8 leading-relaxed">
            Thank you. The factory team will review it and get back to you shortly.
          </p>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => {
                setForm({ message: '', name: '', contact: '' });
                setDone(false);
              }}
              className="w-full bg-brand-gradient text-white py-4 rounded-[20px] font-display font-extrabold shadow-brand active:scale-95 transition-all"
            >
              Submit Another
            </button>
            <Link
              href="/"
              className="w-full bg-white text-blue-700 border border-blue-100 py-4 rounded-[20px] font-display font-bold active:scale-95 transition-all"
            >
              Back to Home
            </Link>
          </div>
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-lg mx-auto">
          <div className="w-14 h-14 rounded-[20px] bg-brand-gradient text-white flex items-center justify-center shadow-brand mb-5">
            <MessageSquare size={24} />
          </div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 mb-2 tracking-tight">
            Raise Complaint
          </h1>
          <p className="text-slate-500 mb-7 font-medium">
            Describe the issue with your delivery or stock.
          </p>

          <form
            onSubmit={submitComplaint}
            className="bg-white p-6 rounded-[32px] shadow-card border border-slate-100 space-y-5"
          >
            <div className="relative">
              <textarea
                value={form.message}
                onChange={setField('message')}
                placeholder="Type your issue here..."
                maxLength={MAX_LEN}
                className="w-full h-44 p-4 pb-8 rounded-[22px] border-2 border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all resize-none font-medium text-slate-800"
              />
              <span className={`absolute bottom-3 right-4 text-[10px] font-black tracking-wider ${form.message.length > MAX_LEN - 200 ? 'text-amber-500' : 'text-slate-300'}`}>
                {form.message.length}/{MAX_LEN}
              </span>
            </div>

            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500" size={17} />
              <input
                type="text"
                value={form.name}
                onChange={setField('name')}
                placeholder="Your Name / Shop Name (Optional)"
                className="w-full pl-12 pr-4 py-4 rounded-[20px] border-2 border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-semibold text-slate-800"
              />
            </div>

            <div className="relative">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500" size={17} />
              <input
                type="tel"
                inputMode="numeric"
                value={form.contact}
                onChange={setField('contact')}
                placeholder="Mobile Number (Optional, so we can reach you)"
                className="w-full pl-12 pr-4 py-4 rounded-[20px] border-2 border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-semibold text-slate-800"
              />
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 text-sm font-bold text-red-600 bg-red-50 border border-red-100 rounded-[18px] px-4 py-3"
              >
                <AlertCircle size={16} className="shrink-0" /> {error}
              </motion.p>
            )}

            <button
              type="submit"
              disabled={sending}
              className="w-full bg-brand-gradient text-white py-4 rounded-[20px] font-display font-extrabold flex items-center justify-center gap-2 shadow-brand active:scale-95 transition-all disabled:opacity-60 disabled:shadow-none"
            >
              {sending ? 'Sending...' : 'Submit Complaint'} <Send size={17} />
            </button>
          </form>
        </motion.div>
      )}
    </div>
  );
}
