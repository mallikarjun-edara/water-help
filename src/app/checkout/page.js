"use client";
import React, { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { User, Phone, Mail, CheckCircle, ArrowLeft, Loader2, ClipboardList, MapPin } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // 1. Get the order data from the URL
  const rawOrder = searchParams.get('order');
  const orderData = JSON.parse(rawOrder || '{}');
  
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ 
    name: '', 
    contact: '', 
    email: '',
    location: '' // New state for location
  });

  // Calculate total cases for the summary
  const totalCases = Object.values(orderData).reduce((a, b) => a + b, 0);

  const handleConfirmOrder = async (e) => {
    e.preventDefault();
    
    // Updated Validation to include location
    if (!formData.name || !formData.contact || !formData.location) {
      alert("Please enter Name, Contact, and Delivery Location.");
      return;
    }

    setLoading(true);

    try {
      // 2. Save to Supabase 'orders' table (Make sure delivery_location column exists!)
      const { error } = await supabase.from('orders').insert([{
  customer_name: formData.name,
  contact_number: formData.contact,
  delivery_location: formData.location,
  order_summary: orderData, // Check that this matches your DB column name!
  total_quantity: totalCases,
  status: 'Quote Requested'
}]);

      if (error) throw error;
      
      // 3. Move to Success Page
      router.push('/success');
    } catch (err) {
      alert("Database Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 pb-12">
      {/* Back Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link href="/order">
          <button className="p-3 bg-white rounded-2xl shadow-sm border border-gray-100 active:scale-95 transition-transform">
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
        </Link>
        <h1 className="text-xl font-black text-gray-800 tracking-tight">Review Order</h1>
      </div>

      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        
        {/* --- SUMMARY TABLE --- */}
        <section className="bg-white rounded-[32px] p-6 shadow-sm border border-gray-100">
          <h2 className="flex items-center gap-2 font-bold text-gray-800 mb-4 text-sm uppercase tracking-wider">
            <ClipboardList size={18} className="text-blue-600" /> Selected Items
          </h2>
          
          <div className="divide-y divide-gray-50">
            {Object.entries(orderData).map(([id, qty]) => qty > 0 && (
              <div key={id} className="py-4 flex justify-between items-center">
                <div>
                  <p className="font-bold text-gray-800">{id}</p>
                  <p className="text-xs text-gray-400 font-medium">Water Cases</p>
                </div>
                <div className="bg-blue-50 px-4 py-2 rounded-xl border border-blue-100">
                  <span className="font-black text-blue-600">{qty}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-dashed border-gray-200 flex justify-between items-center">
            <p className="font-black text-gray-400 text-xs uppercase">Total Quantity</p>
            <p className="font-black text-blue-600 text-xl">{totalCases} Cases</p>
          </div>
        </section>

        {/* --- CONTACT & LOCATION FORM --- */}
        {/* --- UPDATED HIGH-CONTRAST FORM --- */}
<section className="bg-white rounded-[32px] p-6 shadow-md border-2 border-gray-100">
  <h2 className="font-black text-gray-900 mb-6 text-sm uppercase tracking-[0.1em] border-b-2 border-blue-600 w-fit pb-1">
    Distributor Details
  </h2>
  <div className="space-y-5">
    
    {/* Full Name Field */}
    <div className="relative group">
      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600" size={20} />
      <input 
        type="text" 
        placeholder="Full Name / Shop Name"
        className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl border-2 border-gray-300 text-gray-900 font-bold placeholder:text-gray-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-lg"
        value={formData.name}
        onChange={(e) => setFormData({...formData, name: e.target.value})}
      />
    </div>
    
    {/* Mobile Number Field */}
    <div className="relative group">
      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600" size={20} />
      <input 
        type="tel" 
        placeholder="Mobile Number"
        className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl border-2 border-gray-300 text-gray-900 font-bold placeholder:text-gray-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-lg"
        value={formData.contact}
        onChange={(e) => setFormData({...formData, contact: e.target.value})}
      />
    </div>

    {/* Location Field */}
    <div className="relative group">
      <MapPin className="absolute left-4 top-5 text-blue-600" size={20} />
      <textarea 
        placeholder="Detailed Delivery Location / Landmark"
        rows="3"
        className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl border-2 border-gray-300 text-gray-900 font-bold placeholder:text-gray-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-50 outline-none transition-all resize-none text-lg"
        value={formData.location}
        onChange={(e) => setFormData({...formData, location: e.target.value})}
      />
    </div>
    <div className="flex flex-col gap-2">
  <label className="text-slate-700 font-bold text-sm ml-1 uppercase tracking-wide">
    Delivery District
  </label>
  <div className="relative group">
    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500 z-10">
      <MapPin size={20} />
    </div>
    
    <select
      required
      value={formData.delivery_location}
      onChange={(e) => setFormData({ ...formData, delivery_location: e.target.value })}
      className="w-full pl-12 pr-10 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-black font-bold focus:border-blue-500 focus:bg-white outline-none appearance-none cursor-pointer transition-all hover:border-slate-200"
    >
      <option value="" disabled>Select your district</option>
      {[
        "Alluri Sitharama Raju", "Anakapalli", "Ananthapuramu", "Annamayya", "Bapatla",
        "Chittoor", "Dr. B.R. Ambedkar Konaseema", "East Godavari", "Eluru", "Guntur",
        "Kakinada", "Krishna", "Kurnool", "Nandyal", "NTR", "Palnadu",
        "Parvathipuram Manyam", "Prakasam", "Sri Potti Sriramulu Nellore", 
        "Sri Sathya Sai", "Srikakulam", "Tirupati", "Visakhapatnam", 
        "Vizianagaram", "West Godavari", "YSR Kadapa"
      ].map((district) => (
        <option key={district} value={district}>
          {district}
        </option>
      ))}
    </select>

    {/* Custom Dropdown Arrow */}
    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 9l6 6 6-6"/>
      </svg>
    </div>
  </div>
  <p className="text-[10px] text-slate-400 ml-1 font-medium italic">
    * Currently delivering only within Andhra Pradesh districts
  </p>
</div>

    {/* Email Field */}
    <div className="relative group">
      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600" size={20} />
      <input 
        type="email" 
        placeholder="Email Address (Optional)"
        className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl border-2 border-gray-300 text-gray-900 font-bold placeholder:text-gray-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-lg"
        value={formData.email}
        onChange={(e) => setFormData({...formData, email: e.target.value})}
      />
    </div>
  </div>
</section>

        {/* --- CONFIRM BUTTON --- */}
        <button 
          onClick={handleConfirmOrder}
          disabled={loading || totalCases === 0}
          className="w-full bg-blue-600 text-white py-5 rounded-[24px] font-black text-lg flex items-center justify-center gap-3 shadow-xl shadow-blue-100 active:scale-95 transition-all disabled:bg-gray-200 disabled:shadow-none"
        >
          {loading ? (
            <Loader2 className="animate-spin" />
          ) : (
            <>
              Confirm & Request Pricing <CheckCircle size={22} />
            </>
          )}
        </button>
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