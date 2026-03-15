"use client";
import React, { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Phone, Mail, CheckCircle, ArrowLeft, Loader2, ClipboardList, MapPin, ChevronDown } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';

// 1. Define District and Town Data
const DISTRICT_DATA = {
  "Alluri Sitharama Raju": ["Paderu", "Araku Valley", "Chinturu"],
  "Anakapalli": ["Anakapalli", "Chodavaram", "Narsipatnam"],
  "Ananthapuramu": ["Anantapur", "Gooty", "Tadipatri"],
  "Annamayya": ["Rayachoti", "Rajampet", "Madanapalle"],
  "Bapatla": ["Bapatla", "Chirala", "Repalle"],
  "Chittoor": ["Chittoor", "Palamaner", "Kuppam"],
  "Dr. B.R. Ambedkar Konaseema": ["Amalapuram", "Ravulapalem", "Kothapeta"],
  "East Godavari": ["Rajahmundry", "Kovvur", "Nidadavole"],
  "Eluru": ["Eluru", "Jangareddygudem", "Chintalapudi"],
  "Guntur": ["Guntur City", "Tenali", "Mangalagiri", "Ponnur"],
  "Kakinada": ["Kakinada City", "Pithapuram", "Samalkot", "Tuni"],
  "Krishna": ["Machilipatnam", "Gudivada", "Vuyyuru", "Challapalli"],
  "Kurnool": ["Kurnool", "Adoni", "Yemmiganur"],
  "Nandyal": ["Nandyal", "Allagadda", "Dhone"],
  "NTR": ["Vijayawada", "Kanchikacherla", "Nandigama", "Tiruvuru"],
  "Palnadu": ["Narasaraopet", "Sattenapalle", "Vinukonda"],
  "Parvathipuram Manyam": ["Parvathipuram", "Salur"],
  "Prakasam": ["Ongole", "Chirala", "Kandukur"],
  "Sri Potti Sriramulu Nellore": ["Nellore", "Kavali", "Gudur"], 
  "Sri Sathya Sai": ["Puttaparthi", "Dharmavaram", "Kadiri"],
  "Srikakulam": ["Srikakulam", "Tekkali", "Palasa"],
  "Tirupati": ["Tirupati", "Srikalahasti", "Gudur"],
  "Visakhapatnam": ["Visakhapatnam City", "Gajuwaka", "Pendurthi", "Anandapuram"], 
  "Vizianagaram": ["Vizianagaram", "Bobbili", "Gajapathinigaram"],
  "West Godavari": ["Bhimavaram", "Tadepalligudem", "Tanuku", "Palakollu"],
  "YSR Kadapa": ["Kadapa", "Proddatur", "Pulivendula"]
};

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const rawOrder = searchParams.get('order');
  const orderData = JSON.parse(rawOrder || '{}');
  
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ 
    name: '', 
    contact: '', 
    email: '',
    district: '',
    town: '',
    landmark: '' 
  });

  const totalCases = Object.values(orderData).reduce((a, b) => a + b, 0);

  const handleConfirmOrder = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.contact || !formData.district || !formData.town) {
      alert("Please fill in Name, Contact, District, and Town.");
      return;
    }

    setLoading(true);

    // Combine locations for the admin dashboard
    const fullLocation = `${formData.district}, ${formData.town}${formData.landmark ? ` (${formData.landmark})` : ''}`;

    try {
      const { error } = await supabase.from('orders').insert([{
        customer_name: formData.name,
        contact_number: formData.contact,
        delivery_location: fullLocation, 
        order_summary: orderData,
        total_quantity: totalCases,
        status: 'Quote Requested'
      }]);

      if (error) throw error;
      router.push('/success');
    } catch (err) {
      alert("Database Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 pb-12">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/order">
          <button className="p-3 bg-white rounded-2xl shadow-sm border border-gray-100 active:scale-95 transition-transform">
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
        </Link>
        <h1 className="text-xl font-black text-gray-800 tracking-tight">Review Order</h1>
      </div>

      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        
        {/* Order Summary Section */}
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

        {/* Distributor Details Section */}
        <section className="bg-white rounded-[32px] p-6 shadow-md border-2 border-gray-100">
          <h2 className="font-black text-gray-900 mb-6 text-sm uppercase tracking-[0.1em] border-b-2 border-blue-600 w-fit pb-1">
            Distributor Details
          </h2>
          <div className="space-y-5">
            
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600" size={20} />
              <input 
                type="text" 
                placeholder="Full Name / Shop Name"
                className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl border-2 border-gray-200 text-gray-900 font-bold focus:border-blue-600 outline-none transition-all text-lg"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
            
            <div className="relative">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600" size={20} />
              <input 
                type="tel" 
                placeholder="Mobile Number"
                className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl border-2 border-gray-200 text-gray-900 font-bold focus:border-blue-600 outline-none transition-all text-lg"
                value={formData.contact}
                onChange={(e) => setFormData({...formData, contact: e.target.value})}
              />
            </div>

            {/* District Dropdown */}
            <div className="flex flex-col gap-2">
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600 z-10" size={20} />
                <select
                  required
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value, town: '' })}
                  className="w-full pl-12 pr-10 py-4 bg-slate-50 border-2 border-gray-200 rounded-2xl text-black font-bold focus:border-blue-500 outline-none appearance-none cursor-pointer"
                >
                  <option value="">Select District</option>
                  {Object.keys(DISTRICT_DATA).sort().map((dist) => (
                    <option key={dist} value={dist}>{dist}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={20} />
              </div>
            </div>

            {/* Town Dropdown (Conditional) */}
            <AnimatePresence>
              {formData.district && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="flex flex-col gap-2"
                >
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400 z-10" size={20} />
                    <select
                      required
                      value={formData.town}
                      onChange={(e) => setFormData({ ...formData, town: e.target.value })}
                      className="w-full pl-12 pr-10 py-4 bg-blue-50/30 border-2 border-blue-100 rounded-2xl text-black font-bold focus:border-blue-500 outline-none appearance-none cursor-pointer"
                    >
                      <option value="">Select Town / Area</option>
                      {DISTRICT_DATA[formData.district].map((town) => (
                        <option key={town} value={town}>{town}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={20} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Landmark Field */}
            <div className="relative">
              <MapPin className="absolute left-4 top-5 text-gray-400" size={20} />
              <textarea 
                placeholder="Street Name / Landmark (Optional)"
                rows="2"
                className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl border-2 border-gray-200 text-gray-900 font-bold placeholder:text-gray-400 focus:border-blue-600 outline-none transition-all resize-none"
                value={formData.landmark}
                onChange={(e) => setFormData({...formData, landmark: e.target.value})}
              />
            </div>

            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600" size={20} />
              <input 
                type="email" 
                placeholder="Email Address (Optional)"
                className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl border-2 border-gray-200 text-gray-900 font-bold focus:border-blue-600 outline-none transition-all text-lg"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>
          </div>
        </section>

        <button 
          onClick={handleConfirmOrder}
          disabled={loading || totalCases === 0}
          className="w-full bg-blue-600 text-white py-5 rounded-[24px] font-black text-lg flex items-center justify-center gap-3 shadow-xl shadow-blue-100 active:scale-95 transition-all disabled:bg-gray-200"
        >
          {loading ? <Loader2 className="animate-spin" /> : <>Confirm & Request Pricing <CheckCircle size={22} /></>}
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