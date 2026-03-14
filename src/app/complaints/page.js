"use client";
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Send, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function ComplaintPage() {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const submitComplaint = async () => {
    if (!text) return alert("Please type something!");
    setSending(true);
    
    // Save to a new 'complaints' table in Supabase
    const { error } = await supabase.from('complaints').insert([{ message: text }]);
    
    if (error) alert(error.message);
    else {
      alert("Complaint submitted. We will review it shortly.");
      setText("");
    }
    setSending(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <Link href="/">
        <button className="flex items-center gap-2 text-gray-500 mb-8"><ArrowLeft size={18}/> Back</button>
      </Link>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-black text-gray-800 flex items-center gap-2 mb-2">
          <MessageSquare className="text-blue-600" /> Raise Complaint
        </h1>
        <p className="text-gray-500 mb-6">Describe the issue with your delivery or stock.</p>

        <textarea 
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type your issue here..."
          className="w-full h-40 p-4 rounded-2xl border border-gray-200 shadow-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all mb-6"
        />

        <button 
          onClick={submitComplaint}
          disabled={sending}
          className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg disabled:bg-gray-400"
        >
          {sending ? "Sending..." : "Submit Complaint"} <Send size={18} />
        </button>
      </motion.div>
    </div>
  );
}