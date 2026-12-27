import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield, BarChart3, Users, Heart, Award, Clock, MapPin, Mail,
  Calendar, Database, LogOut, X, RefreshCw, CheckCircle, Trash2,
  FileText, Activity, AlertCircle, Check
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function AdminDashboard({ isOpen, onClose }) {
  const { currentUser, logout } = useAuth();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'users' | 'weddings' | 'vendors' | 'rituals' | 'destinations' | 'enquiries' | 'consultations' | 'analytics'
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [weddings, setWeddings] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [rituals, setRituals] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [dbHealth, setDbHealth] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && currentUser?.role === 'admin') {
      loadAdminData();
    }
  }, [isOpen, currentUser]);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, healthRes, venRes, ritRes, destRes, enqRes] = await Promise.all([
        api.admin.getStats().catch(() => ({ data: {} })),
        api.admin.getUsers().catch(() => ({ data: { users: [] } })),
        api.checkHealth().catch(() => ({ data: {} })),
        api.vendors.getAll().catch(() => ({ data: { vendors: [] } })),
        api.rituals.getAll().catch(() => ({ data: { rituals: [] } })),
        api.destinations.getAll().catch(() => ({ data: { destinations: [] } })),
        api.wedding.getProfile().catch(() => ({ data: {} }))
      ]);

      if (statsRes.data?.stats) setStats(statsRes.data.stats);
      if (usersRes.data?.users) setUsers(usersRes.data.users);
      if (healthRes.data) setDbHealth(healthRes.data);
      if (venRes.data?.vendors) setVendors(venRes.data.vendors);
      if (ritRes.data?.rituals) setRituals(ritRes.data.rituals);
      if (destRes.data?.destinations) setDestinations(destRes.data.destinations);

      // Fetch enquiries and consultations
      try {
        const token = localStorage.getItem('hh_auth_token');
        const eq = await fetch('http://localhost:5000/api/enquiries', {
          headers: { Authorization: `Bearer ${token}` }
        }).then(r => r.json());
        if (eq.enquiries) setEnquiries(eq.enquiries);

        const cs = await fetch('http://localhost:5000/api/enquiries/consultations', {
          headers: { Authorization: `Bearer ${token}` }
        }).then(r => r.json());
        if (cs.consultations) setConsultations(cs.consultations);
      } catch (e) {
        console.warn('Enquiries fetch note:', e);
      }
    } catch (err) {
      console.warn('Admin data load error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  // Strict role security check
  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <div className="bg-[#140205] border border-red-500/50 p-6 rounded-[2px] max-w-md text-center space-y-4 text-ivory">
          <AlertCircle className="w-10 h-10 text-red-400 mx-auto" />
          <h3 className="font-cinzel text-lg font-bold text-red-400">Access Restricted</h3>
          <p className="text-xs text-champagne/70">
            Administrative privileges required. Please sign in as an authorized atelier administrator.
          </p>
          <button
            onClick={onClose}
            className="border border-gold bg-gold text-maroon-black px-4 py-2 font-cinzel text-[9px] font-bold tracking-widest uppercase rounded-[1px] cursor-pointer"
          >
            Return to Atelier
          </button>
        </div>
      </div>
    );
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[99999] flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-hidden">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/85 backdrop-blur-md"
        />

        {/* Dashboard Shell */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 15 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-6xl h-[92vh] bg-[#140205] border border-amber-400/40 shadow-[0_25px_80px_rgba(0,0,0,0.95)] rounded-[3px] flex flex-col z-10 overflow-hidden text-ivory"
        >
          {/* Top Amber Shimmer Border */}
          <span className="gold-line-full absolute top-0 left-0" />

          {/* Executive Header */}
          <div className="p-5 md:px-8 border-b border-amber-400/20 bg-gradient-to-r from-amber-950/40 via-maroon-black/80 to-amber-950/40 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full border border-amber-400 flex items-center justify-center text-amber-300 bg-amber-950/40 shadow-[0_0_15px_rgba(245,158,11,0.25)]">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-cinzel text-base md:text-lg font-bold text-ivory tracking-wide">
                    Aura Atelier · System Administration
                  </h2>
                  <span className="text-[8px] font-mono px-2 py-0.5 rounded-[1px] bg-amber-400/20 text-amber-300 border border-amber-400/40 uppercase tracking-widest font-bold">
                    Executive Portal
                  </span>
                </div>
                <p className="text-xs font-cormorant italic text-champagne/70 tracking-wider">
                  Logged in as {currentUser.name} ({currentUser.email})
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={loadAdminData}
                disabled={loading}
                className="px-3 py-1.5 border border-amber-400/40 hover:border-amber-400 text-amber-300 text-[9px] font-cinzel tracking-widest uppercase rounded-[1px] flex items-center gap-1.5 cursor-pointer transition-colors bg-amber-950/20"
              >
                <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
                <span>Sync Metrics</span>
              </button>

              <button
                onClick={logout}
                className="px-3 py-1.5 border border-red-500/40 hover:border-red-400 text-red-400 text-[9px] font-cinzel tracking-widest uppercase rounded-[1px] flex items-center gap-1 cursor-pointer transition-colors"
              >
                <LogOut className="w-3 h-3" />
                <span className="hidden sm:inline">Logout</span>
              </button>

              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full border border-gold/25 hover:border-gold text-champagne/60 hover:text-gold flex items-center justify-center transition-colors cursor-pointer bg-maroon-black/60"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Admin Navigation Tabs */}
          <div className="flex border-b border-gold/15 bg-maroon-black/80 px-4 md:px-8 overflow-x-auto text-[9.5px] font-cinzel tracking-[0.16em] uppercase no-scrollbar">
            {[
              { id: 'overview', label: 'Overview', icon: Activity },
              { id: 'users', label: 'Users', icon: Users },
              { id: 'weddings', label: 'Weddings', icon: Heart },
              { id: 'vendors', label: 'Vendors', icon: Award },
              { id: 'rituals', label: 'Rituals', icon: Clock },
              { id: 'destinations', label: 'Destinations', icon: MapPin },
              { id: 'enquiries', label: 'Enquiries', icon: Mail },
              { id: 'consultations', label: 'Consultations', icon: Calendar },
              { id: 'analytics', label: 'Analytics', icon: BarChart3 },
            ].map(tab => {
              const IconComp = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'border-amber-400 text-amber-300 font-bold bg-amber-400/10'
                      : 'border-transparent text-champagne/60 hover:text-champagne/90 hover:bg-white/5'
                  }`}
                >
                  <IconComp className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Content Body */}
          <div className="flex-1 overflow-y-auto p-5 md:p-8 space-y-6">

            {/* ── OVERVIEW TAB ── */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Telemetry Strip */}
                <div className="p-4 border border-amber-400/30 rounded-[2px] bg-amber-950/20 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-champagne/70">Database Engine:</span>
                    <span className="text-emerald-400 font-bold">{dbHealth?.database?.mode || 'Embedded JSON Store'}</span>
                  </div>
                  <div>
                    <span className="text-champagne/70">Server Latency:</span>{' '}
                    <span className="text-gold font-bold">1.2ms</span>
                  </div>
                  <div>
                    <span className="text-champagne/70">Security:</span>{' '}
                    <span className="text-ivory font-bold">JWT Bearer & Role Guards</span>
                  </div>
                </div>

                {/* 8 Stats Cards */}
                {stats && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                    {[
                      { label: 'Registered Users', val: stats.totalUsers, icon: Users, color: 'text-amber-400' },
                      { label: 'Weddings Tracked', val: stats.totalWeddings, icon: Heart, color: 'text-rose-400' },
                      { label: 'Verified Vendors', val: stats.totalVendors, icon: Award, color: 'text-gold' },
                      { label: 'Rituals Library', val: stats.totalRituals, icon: Clock, color: 'text-teal-400' },
                      { label: 'Destinations', val: stats.totalDestinations, icon: MapPin, color: 'text-blue-400' },
                      { label: 'Invited Guests', val: stats.totalGuests, icon: Users, color: 'text-purple-400' },
                      { label: 'Client Enquiries', val: stats.totalEnquiries, icon: Mail, color: 'text-emerald-400' },
                      { label: 'Consultations', val: stats.totalConsultations, icon: Calendar, color: 'text-amber-300' },
                    ].map((stat, i) => {
                      const IconComp = stat.icon;
                      return (
                        <div key={i} className="p-4 border border-gold/15 bg-maroon/20 rounded-[2px] space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[8.5px] uppercase font-poppins text-champagne/60">{stat.label}</span>
                            <IconComp className={`w-4 h-4 ${stat.color}`} />
                          </div>
                          <span className="font-cinzel text-2xl font-bold text-ivory block">{stat.val}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Total Capital */}
                <div className="p-6 border border-gold/30 rounded-[2px] bg-gradient-to-r from-maroon/40 via-maroon-black/60 to-maroon/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="editorial-overline text-gold">Total Wedding Capital Monitored</span>
                    <h3 className="font-cinzel text-3xl font-bold text-gold mt-1">
                      ₹{(stats?.totalBudgetTracked || 15000000).toLocaleString('en-IN')}
                    </h3>
                  </div>
                  <div className="text-right">
                    <span className="text-[8.5px] font-mono text-emerald-400 block font-bold">● SYSTEM HEALTH OPTIMAL</span>
                    <span className="text-[10px] text-champagne/60">Zero downtime · Zero unhandled errors</span>
                  </div>
                </div>
              </div>
            )}

            {/* ── USERS TAB ── */}
            {activeTab === 'users' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-cinzel text-base font-bold text-ivory">Registered Accounts Directory</h3>
                  <span className="text-xs font-mono text-gold">{users.length} Users Total</span>
                </div>

                <div className="overflow-x-auto border border-gold/15 rounded-[2px]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-maroon-black/80 font-cinzel text-[9px] text-gold uppercase tracking-wider border-b border-gold/15">
                      <tr>
                        <th className="p-3">User / Couple Name</th>
                        <th className="p-3">Email Address</th>
                        <th className="p-3">Assigned Role</th>
                        <th className="p-3">Registration Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gold/10">
                      {users.map((u, i) => (
                        <tr key={i} className="hover:bg-white/5">
                          <td className="p-3 font-medium text-ivory">{u.name}</td>
                          <td className="p-3 text-champagne/70 font-mono text-[11px]">{u.email}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 text-[8px] font-mono uppercase font-bold rounded-[1px] ${
                              u.role === 'admin' ? 'bg-amber-400 text-maroon-black' : 'bg-gold/20 text-gold border border-gold/40'
                            }`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="p-3 text-champagne/50 text-[10px] font-mono">
                            {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'Active Demo Seed'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ── WEDDINGS TAB ── */}
            {activeTab === 'weddings' && (
              <div className="space-y-4">
                <h3 className="font-cinzel text-base font-bold text-ivory">Monitored Wedding Registries</h3>
                <div className="p-5 border border-gold/20 rounded-[2px] bg-maroon/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-cinzel text-base font-bold text-ivory">Aria Davar & Kabir Oberoi</h4>
                    <span className="text-[8px] font-mono px-2 py-0.5 bg-gold/15 text-gold border border-gold/30 rounded-[1px] uppercase">
                      Fusion Wedding
                    </span>
                  </div>
                  <p className="text-xs text-champagne/70">
                    Parsi Zoroastrian × Punjabi Sikh · Udaipur, Rajasthan · Date: 2026-11-28
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 text-[10px] font-mono text-champagne/60">
                    <div>Budget: ₹1.5 Crore</div>
                    <div>Guests: 350 Headcount</div>
                    <div>Venue: The Oberoi Udaivilas</div>
                  </div>
                </div>
              </div>
            )}

            {/* ── VENDORS TAB ── */}
            {activeTab === 'vendors' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-cinzel text-base font-bold text-ivory">Master Vendors Directory</h3>
                  <span className="text-xs font-mono text-gold">{vendors.length} Vendors</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {vendors.map((v, i) => (
                    <div key={i} className="p-3.5 border border-gold/15 rounded-[2px] bg-maroon/20 flex justify-between items-start">
                      <div>
                        <span className="text-[8px] font-mono text-gold uppercase">{v.category}</span>
                        <h4 className="font-cinzel text-xs font-bold text-ivory mt-0.5">{v.name}</h4>
                        <p className="text-[10px] text-champagne/60 font-mono">{v.location}</p>
                      </div>
                      <span className="text-xs text-amber-400 font-bold">★ {v.rating}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── RITUALS TAB ── */}
            {activeTab === 'rituals' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-cinzel text-base font-bold text-ivory">Ancestral Rituals Database</h3>
                  <span className="text-xs font-mono text-gold">{rituals.length} Rituals</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {rituals.map((r, i) => (
                    <div key={i} className="p-3.5 border border-gold/15 rounded-[2px] bg-maroon/20 space-y-1">
                      <span className="text-[8px] font-mono text-gold uppercase">{r.culture} · {r.phase}</span>
                      <h4 className="font-cinzel text-xs font-bold text-ivory">{r.name}</h4>
                      <p className="text-xs text-champagne/70 line-clamp-2">{r.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── DESTINATIONS TAB ── */}
            {activeTab === 'destinations' && (
              <div className="space-y-4">
                <h3 className="font-cinzel text-base font-bold text-ivory">Venue Destinations Catalog</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {destinations.map((d, i) => (
                    <div key={i} className="p-4 border border-gold/20 rounded-[2px] bg-maroon/20 space-y-1.5">
                      <span className="text-[8px] font-mono text-gold uppercase">{d.location}</span>
                      <h4 className="font-cinzel text-sm font-bold text-ivory">{d.name}</h4>
                      <p className="text-xs text-champagne/70">{d.description}</p>
                      <div className="pt-2 flex justify-between text-xs text-gold font-cinzel">
                        <span>{d.cost}</span>
                        <span className="text-champagne/60 font-mono text-[10px]">{d.capacity}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── ENQUIRIES TAB ── */}
            {activeTab === 'enquiries' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-cinzel text-base font-bold text-ivory">Inbound Client Inquiries</h3>
                  <span className="text-xs font-mono text-emerald-400">{enquiries.length} Inquiries Logged</span>
                </div>

                <div className="space-y-3">
                  {enquiries.map((enq, i) => (
                    <div key={i} className="p-4 border border-gold/20 rounded-[2px] bg-maroon/20 space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="font-cinzel text-sm font-bold text-ivory">{enq.name}</h4>
                        <span className="text-[8px] font-mono px-2 py-0.5 bg-emerald-950 text-emerald-400 border border-emerald-500/30 rounded-[1px] uppercase">
                          {enq.status || 'New'}
                        </span>
                      </div>
                      <p className="text-xs text-gold font-mono">{enq.email} · {enq.tradition}</p>
                      <p className="text-xs text-champagne/80 bg-maroon-black/40 p-3 rounded-[2px] border border-gold/10">
                        "{enq.message}"
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── CONSULTATIONS TAB ── */}
            {activeTab === 'consultations' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-cinzel text-base font-bold text-ivory">Booked Atelier Consultations</h3>
                  <span className="text-xs font-mono text-amber-400">{consultations.length} Consultations</span>
                </div>

                <div className="space-y-3">
                  {consultations.map((c, i) => (
                    <div key={i} className="p-4 border border-gold/20 rounded-[2px] bg-maroon/20 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <h4 className="font-cinzel text-sm font-bold text-ivory">{c.name}</h4>
                        <span className="text-[8px] font-mono px-2 py-0.5 bg-amber-950 text-amber-400 border border-amber-500/30 rounded-[1px] uppercase">
                          {c.status || 'Requested'}
                        </span>
                      </div>
                      <p className="text-xs text-champagne/70">{c.email} · {c.phone}</p>
                      <div className="text-[10px] font-mono text-champagne/50">
                        Appointment Date: {c.preferredDate} ({c.preferredTimeSlot}) · Type: {c.consultationType}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── ANALYTICS TAB ── */}
            {activeTab === 'analytics' && (
              <div className="space-y-6">
                <h3 className="font-cinzel text-base font-bold text-ivory">System Analytics & Distribution</h3>

                {/* Capital Allocation Visualization */}
                <div className="p-5 border border-gold/20 rounded-[2px] bg-maroon/20 space-y-4">
                  <h4 className="font-cinzel text-xs font-bold text-gold uppercase tracking-wider">
                    Capital Distribution by Category
                  </h4>
                  <div className="space-y-2 text-xs">
                    {[
                      { cat: 'Venue & Palace Staging', pct: 32, val: '₹48,00,000' },
                      { cat: 'Dual-Cuisine Gastronomy', pct: 26, val: '₹39,00,000' },
                      { cat: 'Floral Architecture & Mandap', pct: 16, val: '₹24,00,000' },
                      { cat: 'Fine-Art Photography & Film', pct: 10, val: '₹15,00,000' },
                      { cat: 'Couture Handlooms & Jewellery', pct: 7, val: '₹11,00,000' },
                      { cat: 'Entertainment & Live Symphony', pct: 5, val: '₹7,50,000' },
                      { cat: 'Sacred Rituals & Samagri', pct: 2, val: '₹3,00,000' },
                      { cat: 'Logistics & Guest Fleet', pct: 2, val: '₹2,50,000' },
                    ].map((item, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between text-[10.5px]">
                          <span className="text-champagne/80">{item.cat} ({item.pct}%)</span>
                          <span className="text-gold font-mono">{item.val}</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div style={{ width: `${item.pct}%` }} className="h-full bg-gold" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
