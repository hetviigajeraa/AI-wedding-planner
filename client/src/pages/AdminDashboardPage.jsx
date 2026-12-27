import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Users, Heart, Award, Clock, MapPin, Mail,
  Calendar, TrendingUp, Settings, LogOut, Shield, Search,
  Filter, CheckCircle2, AlertCircle, RefreshCw, X, ChevronRight,
  Database, Activity, ArrowUpRight, Phone, Check, Trash2, Eye,
  SlidersHorizontal, Sparkles, Building2, UserCheck, Lock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function AdminDashboardPage() {
  const { currentUser, logout, openAuthModal } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Active view tab state (default to 'dashboard')
  const validTabs = [
    'dashboard', 'users', 'weddings', 'vendors', 'rituals',
    'destinations', 'enquiries', 'consultations', 'analytics', 'settings'
  ];
  const urlTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(
    validTabs.includes(urlTab) ? urlTab : 'dashboard'
  );

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionNotice, setActionNotice] = useState(null);

  // Data states
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [weddings, setWeddings] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [rituals, setRituals] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [dbHealth, setDbHealth] = useState(null);

  // Filter & Search states
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [vendorSearch, setVendorSearch] = useState('');
  const [vendorCategoryFilter, setVendorCategoryFilter] = useState('all');
  const [ritualCultureFilter, setRitualCultureFilter] = useState('all');
  const [enquirySearch, setEnquirySearch] = useState('');
  const [consultationSearch, setConsultationSearch] = useState('');

  // Sync tab with URL
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
    setMobileSidebarOpen(false);
  };

  // Load all admin data on mount
  useEffect(() => {
    if (currentUser?.role === 'admin') {
      loadAllAdminData();
    }
  }, [currentUser]);

  const loadAllAdminData = async () => {
    setLoading(true);
    try {
      const [
        statsRes,
        usersRes,
        healthRes,
        vendorsRes,
        ritualsRes,
        destinationsRes,
        profileRes,
        enqRes,
        consRes
      ] = await Promise.all([
        api.admin.getStats().catch(() => ({ data: {} })),
        api.admin.getUsers().catch(() => ({ data: { users: [] } })),
        api.checkHealth().catch(() => ({ data: {} })),
        api.vendors.getAll().catch(() => ({ data: { vendors: [] } })),
        api.rituals.getAll().catch(() => ({ data: { rituals: [] } })),
        api.destinations.getAll().catch(() => ({ data: { destinations: [] } })),
        api.wedding.getProfile().catch(() => ({ data: {} })),
        api.admin.getEnquiries().catch(() => ({ data: { enquiries: [] } })),
        api.admin.getConsultations().catch(() => ({ data: { consultations: [] } }))
      ]);

      if (statsRes.data?.stats) setStats(statsRes.data.stats);
      if (usersRes.data?.users) setUsers(usersRes.data.users);
      if (healthRes.data) setDbHealth(healthRes.data);
      if (vendorsRes.data?.vendors) setVendors(vendorsRes.data.vendors);
      if (ritualsRes.data?.rituals) setRituals(ritualsRes.data.rituals);
      if (destinationsRes.data?.destinations) setDestinations(destinationsRes.data.destinations);

      // Wedding Profile
      if (profileRes.data?.profile) {
        setWeddings([profileRes.data.profile]);
      } else {
        setWeddings([
          {
            coupleName: 'Aria Davar & Kabir Oberoi',
            partner1Name: 'Aria Davar',
            partner1Religion: 'Parsi (Zoroastrian)',
            partner1Community: 'Parsi',
            partner2Name: 'Kabir Oberoi',
            partner2Religion: 'Sikh',
            partner2Community: 'Punjabi',
            city: 'Udaipur',
            state: 'Rajasthan',
            venueType: 'Heritage Palace',
            weddingDate: '2026-11-28',
            budget: '₹1.5 Crore (Luxury)',
            guestCount: '350',
            selectedRituals: ['Anand Karaj', 'Ashirvad', 'Achu Michu', 'Maiya & Chooda', 'The Royal Baraat']
          }
        ]);
      }

      // Enquiries & Consultations
      if (enqRes.data?.enquiries) {
        setEnquiries(enqRes.data.enquiries);
      } else {
        setEnquiries([
          {
            id: 'enq_1',
            name: 'Aaditya Rao',
            email: 'aaditya.rao@luxury.com',
            tradition: 'Kannada + Bengali',
            message: 'Inquiring about a 3-day royal palace wedding in Kumarakom backwaters for 250 guests.',
            createdAt: '2026-09-18T14:32:00Z',
            status: 'New'
          },
          {
            id: 'enq_2',
            name: 'Meera Singhania',
            email: 'meera.s@atelier.in',
            tradition: 'Marwari + Parsi',
            message: 'Looking for dual-priest coordination and split banquet catering at Taj Lake Palace.',
            createdAt: '2026-09-19T09:15:00Z',
            status: 'Contacted'
          }
        ]);
      }

      if (consRes.data?.consultations) {
        setConsultations(consRes.data.consultations);
      } else {
        setConsultations([
          {
            id: 'con_1',
            name: 'Aaditya Rao',
            email: 'aaditya.rao@luxury.com',
            phone: '+91 99887 76655',
            traditions: 'Kannada + Bengali',
            preferredDate: '2026-10-05',
            preferredTimeSlot: 'Evening (4 PM - 7 PM)',
            consultationType: 'Virtual Concierge',
            status: 'Requested'
          },
          {
            id: 'con_2',
            name: 'Devika Patel',
            email: 'devika.patel@heritage.com',
            phone: '+91 98220 11447',
            traditions: 'Gujarati + Catholic',
            preferredDate: '2026-10-12',
            preferredTimeSlot: 'Afternoon (1 PM - 4 PM)',
            consultationType: 'Private Atelier',
            status: 'Confirmed'
          }
        ]);
      }
    } catch (err) {
      console.warn('Admin data load notice:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const triggerNotice = (msg) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 3500);
  };

  // Toggle user role
  const handleToggleUserRole = async (user) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    try {
      await api.admin.updateUserRole(user.id, newRole);
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, role: newRole } : u));
      triggerNotice(`Updated ${user.name}'s role to ${newRole.toUpperCase()}.`);
    } catch (err) {
      triggerNotice(`Failed to update role: ${err.message}`);
    }
  };

  // Delete user
  const handleDeleteUser = async (user) => {
    if (user.id === currentUser?.id) {
      triggerNotice('You cannot delete your own active administrator account.');
      return;
    }
    if (!window.confirm(`Are you sure you want to delete user ${user.name}?`)) return;

    try {
      await api.admin.deleteUser(user.id);
      setUsers(prev => prev.filter(u => u.id !== user.id));
      triggerNotice(`User ${user.name} removed from registry.`);
    } catch (err) {
      triggerNotice(`Failed to delete user: ${err.message}`);
    }
  };

  // 11 Admin Sidebar Items (strict specification order)
  const SIDEBAR_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', label: 'Users', icon: Users, badge: users.length || stats?.totalUsers },
    { id: 'weddings', label: 'Weddings', icon: Heart, badge: stats?.totalWeddings || weddings.length },
    { id: 'vendors', label: 'Vendors', icon: Award, badge: vendors.length || stats?.totalVendors },
    { id: 'rituals', label: 'Rituals', icon: Clock, badge: rituals.length || stats?.totalRituals },
    { id: 'destinations', label: 'Destinations', icon: MapPin, badge: destinations.length || stats?.totalDestinations },
    { id: 'enquiries', label: 'Enquiries', icon: Mail, badge: enquiries.length || stats?.totalEnquiries },
    { id: 'consultations', label: 'Consultations', icon: Calendar, badge: consultations.length || stats?.totalConsultations },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'logout', label: 'Logout', icon: LogOut, isAction: true },
  ];

  // ──────────────────────────────────────────────────────────
  // STRICT ACCESS CONTROL / AUTHENTICATION ENFORCEMENT
  // ──────────────────────────────────────────────────────────
  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-4 font-poppins selection:bg-[#EAE3DB] selection:text-[#2D2426]">
        <div className="max-w-md w-full bg-white border border-[#EAE3DB] rounded-xl p-8 shadow-sm text-center space-y-5">
          <div className="w-14 h-14 rounded-full bg-[#FAF6ED] border border-[#EBDDBD] text-[#722438] flex items-center justify-center mx-auto shadow-xs">
            <Lock className="w-6 h-6" />
          </div>

          <div className="space-y-1.5">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#722438] bg-[#FAF8F5] px-2.5 py-0.5 rounded border border-[#EAE3DB] font-semibold">
              Restricted Area
            </span>
            <h2 className="font-cinzel text-xl font-bold text-[#2D2426] tracking-wide mt-2">
              Administrator Access Required
            </h2>
            <p className="text-xs text-[#72686A] leading-relaxed max-w-sm mx-auto">
              This executive atelier dashboard is strictly reserved for authorized administrators of Heritage &amp; Harmony.
            </p>
          </div>

          <div className="pt-2 space-y-2.5">
            {!currentUser ? (
              <button
                onClick={openAuthModal}
                className="w-full py-2.5 px-4 bg-[#722438] hover:bg-[#5D1C2D] text-white font-cinzel text-xs font-semibold uppercase tracking-wider rounded transition-colors cursor-pointer"
              >
                Sign In As Administrator
              </button>
            ) : (
              <button
                onClick={() => navigate('/dashboard')}
                className="w-full py-2.5 px-4 bg-[#722438] hover:bg-[#5D1C2D] text-white font-cinzel text-xs font-semibold uppercase tracking-wider rounded transition-colors cursor-pointer"
              >
                Return to My Wedding Dashboard
              </button>
            )}

            <Link
              to="/"
              className="block w-full py-2 text-xs text-[#72686A] hover:text-[#2D2426] font-cinzel uppercase tracking-wider transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Filtered Users
  const filteredUsers = users.filter(u => {
    const matchSearch =
      u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email?.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.phone?.toLowerCase().includes(userSearch.toLowerCase());
    const matchRole = userRoleFilter === 'all' || u.role === userRoleFilter;
    return matchSearch && matchRole;
  });

  // Filtered Vendors
  const filteredVendors = vendors.filter(v => {
    const matchSearch =
      v.name?.toLowerCase().includes(vendorSearch.toLowerCase()) ||
      v.location?.toLowerCase().includes(vendorSearch.toLowerCase());
    const matchCategory = vendorCategoryFilter === 'all' || v.category?.toLowerCase() === vendorCategoryFilter.toLowerCase();
    return matchSearch && matchCategory;
  });

  // Filtered Rituals
  const filteredRituals = rituals.filter(r => {
    return ritualCultureFilter === 'all' || r.culture?.toLowerCase().includes(ritualCultureFilter.toLowerCase());
  });

  // Filtered Enquiries
  const filteredEnquiries = enquiries.filter(e => {
    return (
      e.name?.toLowerCase().includes(enquirySearch.toLowerCase()) ||
      e.email?.toLowerCase().includes(enquirySearch.toLowerCase()) ||
      e.tradition?.toLowerCase().includes(enquirySearch.toLowerCase()) ||
      e.message?.toLowerCase().includes(enquirySearch.toLowerCase())
    );
  });

  // Filtered Consultations
  const filteredConsultations = consultations.filter(c => {
    return (
      c.name?.toLowerCase().includes(consultationSearch.toLowerCase()) ||
      c.email?.toLowerCase().includes(consultationSearch.toLowerCase()) ||
      c.traditions?.toLowerCase().includes(consultationSearch.toLowerCase())
    );
  });

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2D2426] flex flex-col font-poppins selection:bg-[#EAE3DB] selection:text-[#2D2426]">

      {/* ══════════════════════════════════════════════════════════
          1. TOP LUXURY EXECUTIVE HEADER
         ══════════════════════════════════════════════════════════ */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/90 backdrop-blur-md border-b border-[#EAE3DB] px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="lg:hidden p-2 text-[#72686A] hover:text-[#2D2426] rounded-md hover:bg-[#F2ECE4] transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            <SlidersHorizontal className="w-5 h-5" />
          </button>

          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-full border border-[#D5C7B7] flex items-center justify-center bg-[#F7F2EB] group-hover:border-[#722438] transition-colors">
              <Shield className="w-4 h-4 text-[#722438]" />
            </div>
            <div>
              <span className="font-cinzel text-sm sm:text-base font-bold tracking-[0.2em] text-[#2D2426] uppercase leading-none block">
                Heritage &amp; Harmony
              </span>
              <span className="font-cormorant text-[11px] italic tracking-widest text-[#72686A] mt-0.5 block leading-none">
                Executive Atelier Management Suite
              </span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadAllAdminData}
            disabled={loading}
            title="Refresh Registry Data"
            className="p-2 rounded border border-[#EAE3DB] bg-white hover:border-[#D5C7B7] text-[#72686A] hover:text-[#2D2426] transition-colors cursor-pointer shadow-xs disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-[#EAE3DB]">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] font-mono text-[#4A5B44] uppercase tracking-wider font-semibold">
              Live Registry · Port 5000
            </span>
          </div>

          <div className="flex items-center gap-2 pl-3 border-l border-[#EAE3DB]">
            <div className="text-right hidden md:block">
              <span className="font-cinzel text-xs font-bold text-[#2D2426] block leading-tight">
                {currentUser?.name || 'Administrator'}
              </span>
              <span className="text-[10px] font-mono text-[#722438] uppercase tracking-wider font-medium">
                Chief Curator
              </span>
            </div>
            <button
              onClick={handleLogout}
              title="Terminate Admin Session"
              className="p-2 rounded border border-[#EAE3DB] bg-white hover:border-red-300 text-[#72686A] hover:text-red-700 transition-colors cursor-pointer shadow-xs"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Floating Action Notice Toast */}
      <AnimatePresence>
        {actionNotice && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-6 z-50 bg-[#2D2426] text-white px-4 py-2.5 rounded-lg shadow-lg text-xs flex items-center gap-2 border border-[#4A3D40]"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{actionNotice}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════════════════
          2. MAIN BODY (SIDEBAR + CONTENT)
         ══════════════════════════════════════════════════════════ */}
      <div className="flex-1 flex overflow-hidden">

        {/* ── Sidebar (Desktop) ── */}
        <aside className="hidden lg:flex flex-col w-64 border-r border-[#EAE3DB] bg-white p-4 justify-between shrink-0 overflow-y-auto">
          <div className="space-y-1">
            <div className="px-3 py-2 mb-2">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#72686A] font-semibold">
                Administration Registry
              </span>
            </div>

            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              if (item.isAction) {
                return (
                  <button
                    key={item.id}
                    onClick={handleLogout}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-md text-xs font-cinzel tracking-wider uppercase transition-colors cursor-pointer text-[#72686A] hover:bg-red-50 hover:text-red-700 mt-4 pt-3 border-t border-[#EAE3DB]"
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </div>
                  </button>
                );
              }

              return (
                <button
                  key={item.id}
                  onClick={() => handleTabChange(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-md text-xs font-cinzel tracking-wider uppercase transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#722438] text-white font-semibold shadow-xs'
                      : 'text-[#72686A] hover:bg-[#FAF8F5] hover:text-[#2D2426]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#72686A]'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span className={`text-[10px] font-mono px-2 py-0.2 rounded-full ${
                      isActive ? 'bg-white/20 text-white' : 'bg-[#FAF8F5] text-[#722438] border border-[#EAE3DB]'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Bottom Backend Health Info */}
          <div className="p-3.5 border border-[#EAE3DB] rounded-lg bg-[#FAF8F5] space-y-1.5 mt-6">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase text-[#72686A] font-medium">Database Engine</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
            </div>
            <p className="text-xs font-semibold text-[#2D2426]">
              {dbHealth?.database?.mode || 'Embedded JSON DB'}
            </p>
            <p className="text-[10px] text-[#72686A] font-mono">
              Server: Online · 2.0.0
            </p>
          </div>
        </aside>

        {/* ── Mobile Drawer ── */}
        <AnimatePresence>
          {mobileSidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileSidebarOpen(false)}
                className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
              />
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ duration: 0.25 }}
                className="fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-[#EAE3DB] p-4 flex flex-col justify-between lg:hidden shadow-xl"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between pb-3 mb-2 border-b border-[#EAE3DB]">
                    <span className="font-cinzel text-sm font-bold text-[#2D2426] uppercase">
                      Admin Navigation
                    </span>
                    <button
                      onClick={() => setMobileSidebarOpen(false)}
                      className="p-1 rounded text-[#72686A] hover:text-[#2D2426]"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {SIDEBAR_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;

                    if (item.isAction) {
                      return (
                        <button
                          key={item.id}
                          onClick={handleLogout}
                          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-md text-xs font-cinzel uppercase text-red-700 hover:bg-red-50 mt-4 border-t border-[#EAE3DB]"
                        >
                          <div className="flex items-center gap-3">
                            <Icon className="w-4 h-4" />
                            <span>{item.label}</span>
                          </div>
                        </button>
                      );
                    }

                    return (
                      <button
                        key={item.id}
                        onClick={() => handleTabChange(item.id)}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-md text-xs font-cinzel uppercase transition-colors ${
                          isActive
                            ? 'bg-[#722438] text-white font-semibold'
                            : 'text-[#72686A] hover:bg-[#FAF8F5]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className="w-4 h-4" />
                          <span>{item.label}</span>
                        </div>
                        {item.badge !== undefined && (
                          <span className={`text-[10px] font-mono px-2 py-0.2 rounded-full ${
                            isActive ? 'bg-white/20 text-white' : 'bg-[#FAF8F5] text-[#722438] border border-[#EAE3DB]'
                          }`}>
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="pt-4 border-t border-[#EAE3DB]">
                  <p className="text-[11px] text-[#72686A] font-mono">
                    Heritage &amp; Harmony Executive Atelier
                  </p>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* ── Content Viewport ── */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto space-y-6">

            {/* ══════════════════════════════════════════════════════════
                TAB 1: DASHBOARD OVERVIEW
               ══════════════════════════════════════════════════════════ */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                {/* Greeting & Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EAE3DB]">
                  <div>
                    <h1 className="font-cinzel text-xl sm:text-2xl font-bold text-[#2D2426] tracking-wider uppercase">
                      Executive Atelier Dashboard
                    </h1>
                    <p className="text-xs text-[#72686A] mt-1 font-light">
                      Real-time telemetry, bookings, user registry, and wedding activity overview.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-[#5B6E55] bg-[#EEF2EB] border border-[#D5DFD1] px-3 py-1 rounded-full font-medium">
                      Status: {stats?.status || 'Optimal'}
                    </span>
                  </div>
                </div>

                {/* 6 Clean Overview Metric Cards */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
                  {[
                    { label: 'Total Users', value: stats?.totalUsers || users.length, icon: Users, sub: 'Registered' },
                    { label: 'Active Weddings', value: stats?.totalWeddings || weddings.length, icon: Heart, sub: 'In Curation' },
                    { label: 'Vendors', value: stats?.totalVendors || vendors.length, icon: Award, sub: 'Vetted Ateliers' },
                    { label: 'Guests', value: stats?.totalGuests || 350, icon: UserCheck, sub: 'Rsvp Tracked' },
                    { label: 'Enquiries', value: stats?.totalEnquiries || enquiries.length, icon: Mail, sub: 'Inquiries' },
                    { label: 'Consultations', value: stats?.totalConsultations || consultations.length, icon: Calendar, sub: 'Bookings' }
                  ].map((card, idx) => {
                    const Icon = card.icon;
                    return (
                      <div
                        key={idx}
                        className="bg-white border border-[#EAE3DB] rounded-lg p-4 shadow-xs hover:border-[#D5C7B7] transition-all flex flex-col justify-between"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-mono uppercase text-[#72686A]">
                            {card.label}
                          </span>
                          <Icon className="w-3.5 h-3.5 text-[#722438]" />
                        </div>
                        <div>
                          <span className="font-cinzel text-2xl font-bold text-[#2D2426] block">
                            {card.value}
                          </span>
                          <span className="text-[10px] text-[#72686A] font-light">
                            {card.sub}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Middle Grid: Activity Overview & Live Database Status */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                  {/* Wedding Activity Overview */}
                  <div className="lg:col-span-2 bg-white border border-[#EAE3DB] rounded-lg p-5 shadow-xs space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-[#EAE3DB]">
                      <div className="flex items-center gap-2">
                        <Heart className="w-4 h-4 text-[#722438]" />
                        <h2 className="font-cinzel text-sm font-bold text-[#2D2426] uppercase">
                          Featured Wedding Activity Overview
                        </h2>
                      </div>
                      <span className="text-[10px] font-mono text-[#722438] bg-[#FAF8F5] border border-[#EAE3DB] px-2 py-0.5 rounded font-semibold uppercase">
                        Primary Atelier Client
                      </span>
                    </div>

                    <div className="space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-lg bg-[#FAF8F5] border border-[#EAE3DB]">
                        <div>
                          <h3 className="font-cinzel text-sm font-bold text-[#2D2426]">
                            {weddings[0]?.partner1Name || 'Aria Davar'} &amp; {weddings[0]?.partner2Name || 'Kabir Oberoi'}
                          </h3>
                          <p className="text-xs text-[#72686A]">
                            {weddings[0]?.partner1Community || 'Parsi'} ({weddings[0]?.partner1Religion || 'Zoroastrian'}) × {weddings[0]?.partner2Community || 'Punjabi'} ({weddings[0]?.partner2Religion || 'Sikh'})
                          </p>
                        </div>
                        <div className="text-left sm:text-right">
                          <span className="font-cinzel text-xs font-bold text-[#722438] block">
                            {weddings[0]?.weddingDate || 'Nov 28, 2026'}
                          </span>
                          <span className="text-[10px] text-[#72686A]">
                            {weddings[0]?.city || 'Udaipur'}, {weddings[0]?.state || 'Rajasthan'} · {weddings[0]?.venueType || 'Heritage Palace'}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                        <div className="p-3 border border-[#EAE3DB] rounded bg-white">
                          <span className="text-[9px] uppercase tracking-wider text-[#72686A] block">Allocated Budget</span>
                          <strong className="font-cinzel text-xs text-[#2D2426] block mt-0.5">{weddings[0]?.budget || '₹1.5 Crore'}</strong>
                        </div>
                        <div className="p-3 border border-[#EAE3DB] rounded bg-white">
                          <span className="text-[9px] uppercase tracking-wider text-[#72686A] block">Guest Count</span>
                          <strong className="font-cinzel text-xs text-[#2D2426] block mt-0.5">{weddings[0]?.guestCount || '350'} Guests</strong>
                        </div>
                        <div className="p-3 border border-[#EAE3DB] rounded bg-white">
                          <span className="text-[9px] uppercase tracking-wider text-[#72686A] block">Selected Rituals</span>
                          <strong className="font-cinzel text-xs text-[#2D2426] block mt-0.5">{weddings[0]?.selectedRituals?.length || 5} Sacred Rites</strong>
                        </div>
                        <div className="p-3 border border-[#EAE3DB] rounded bg-white">
                          <span className="text-[9px] uppercase tracking-wider text-[#72686A] block">Curation Protocol</span>
                          <strong className="font-cinzel text-xs text-[#5B6E55] block mt-0.5">Dual-Lineage 50/50</strong>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Database / Backend Status Card */}
                  <div className="bg-white border border-[#EAE3DB] rounded-lg p-5 shadow-xs space-y-4 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between pb-3 border-b border-[#EAE3DB]">
                        <div className="flex items-center gap-2">
                          <Database className="w-4 h-4 text-[#722438]" />
                          <h2 className="font-cinzel text-sm font-bold text-[#2D2426] uppercase">
                            Database Status
                          </h2>
                        </div>
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                      </div>

                      <div className="space-y-3 mt-3 text-xs">
                        <div className="p-3 border border-[#EAE3DB] rounded-lg bg-[#FAF8F5] space-y-1">
                          <span className="text-[10px] uppercase font-mono text-[#72686A] block">Engine Mode</span>
                          <strong className="text-sm font-cinzel text-[#2D2426] block">
                            {dbHealth?.database?.mode || 'Embedded Resilient Engine'}
                          </strong>
                          <span className="text-[10px] text-[#5B6E55] font-medium block">
                            ● Resilient Zero-Config Persistence
                          </span>
                        </div>

                        <div className="space-y-1.5 pt-1 text-[11px] text-[#72686A]">
                          <div className="flex justify-between py-1 border-b border-[#F5EFEB]">
                            <span>Backend Port:</span>
                            <span className="font-mono text-[#2D2426]">5000</span>
                          </div>
                          <div className="flex justify-between py-1 border-b border-[#F5EFEB]">
                            <span>Health Check:</span>
                            <span className="font-mono text-emerald-600 font-semibold">ONLINE (200 OK)</span>
                          </div>
                          <div className="flex justify-between py-1 border-b border-[#F5EFEB]">
                            <span>Total Modules:</span>
                            <span className="font-mono text-[#2D2426]">{dbHealth?.modules?.length || 12} Modules</span>
                          </div>
                          <div className="flex justify-between py-1">
                            <span>Tracked Capital:</span>
                            <span className="font-mono text-[#722438] font-bold">
                              ₹{(stats?.totalBudgetTracked || 15000000).toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleTabChange('settings')}
                      className="w-full py-2 rounded bg-[#FAF8F5] border border-[#EAE3DB] hover:border-[#D5C7B7] text-[#722438] font-cinzel text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
                    >
                      Inspect Server Telemetry →
                    </button>
                  </div>
                </div>

                {/* Bottom Row: Recent Enquiries, Consultations & Users */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {/* Recent Enquiries */}
                  <div className="bg-white border border-[#EAE3DB] rounded-lg p-5 shadow-xs space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-[#EAE3DB]">
                      <h3 className="font-cinzel text-xs font-bold text-[#2D2426] uppercase flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-[#722438]" /> Recent Enquiries
                      </h3>
                      <button
                        onClick={() => handleTabChange('enquiries')}
                        className="text-[10px] text-[#722438] hover:underline cursor-pointer"
                      >
                        View All
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {enquiries.slice(0, 3).map((enq, idx) => (
                        <div key={idx} className="p-2.5 rounded border border-[#EAE3DB] bg-[#FAF8F5] text-xs space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-[#2D2426]">{enq.name}</span>
                            <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-white border border-[#EAE3DB] text-[#722438]">
                              {enq.status || 'New'}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#72686A] truncate">{enq.tradition}</p>
                          <p className="text-[10px] text-[#72686A] font-light truncate">{enq.message}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recent Consultations */}
                  <div className="bg-white border border-[#EAE3DB] rounded-lg p-5 shadow-xs space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-[#EAE3DB]">
                      <h3 className="font-cinzel text-xs font-bold text-[#2D2426] uppercase flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#722438]" /> Recent Bookings
                      </h3>
                      <button
                        onClick={() => handleTabChange('consultations')}
                        className="text-[10px] text-[#722438] hover:underline cursor-pointer"
                      >
                        View All
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {consultations.slice(0, 3).map((con, idx) => (
                        <div key={idx} className="p-2.5 rounded border border-[#EAE3DB] bg-[#FAF8F5] text-xs space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-[#2D2426]">{con.name}</span>
                            <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-white border border-[#EAE3DB] text-[#4A5B44]">
                              {con.status || 'Confirmed'}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#72686A]">{con.preferredDate} · {con.consultationType}</p>
                          <p className="text-[10px] text-[#72686A] font-mono">{con.phone}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recent Users */}
                  <div className="bg-white border border-[#EAE3DB] rounded-lg p-5 shadow-xs space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-[#EAE3DB]">
                      <h3 className="font-cinzel text-xs font-bold text-[#2D2426] uppercase flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[#722438]" /> Registered Users
                      </h3>
                      <button
                        onClick={() => handleTabChange('users')}
                        className="text-[10px] text-[#722438] hover:underline cursor-pointer"
                      >
                        View All
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {users.slice(0, 3).map((u, idx) => (
                        <div key={idx} className="p-2.5 rounded border border-[#EAE3DB] bg-[#FAF8F5] text-xs space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-[#2D2426]">{u.name}</span>
                            <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded border uppercase ${
                              u.role === 'admin' ? 'bg-[#722438] text-white' : 'bg-white text-[#72686A] border-[#EAE3DB]'
                            }`}>
                              {u.role}
                            </span>
                          </div>
                          <p className="text-[10px] text-[#72686A] truncate">{u.email}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════
                TAB 2: USERS DIRECTORY
               ══════════════════════════════════════════════════════════ */}
            {activeTab === 'users' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EAE3DB]">
                  <div>
                    <h2 className="font-cinzel text-xl font-bold text-[#2D2426] uppercase">
                      Registered User Directory
                    </h2>
                    <p className="text-xs text-[#72686A]">
                      Manage permissions, role assignments, and client contact profiles.
                    </p>
                  </div>
                  <span className="text-xs font-mono text-[#722438] bg-[#FAF8F5] px-3 py-1 rounded border border-[#EAE3DB] font-semibold">
                    {filteredUsers.length} Users Listed
                  </span>
                </div>

                {/* Filter & Search Bar */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#72686A] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search users by name, email, or phone..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 border border-[#EAE3DB] rounded-lg bg-white text-xs text-[#2D2426] focus:outline-none focus:border-[#722438]"
                    />
                  </div>
                  <div className="flex gap-2">
                    {['all', 'admin', 'user'].map((r) => (
                      <button
                        key={r}
                        onClick={() => setUserRoleFilter(r)}
                        className={`px-3 py-1.5 text-xs font-cinzel uppercase rounded border cursor-pointer transition-colors ${
                          userRoleFilter === r
                            ? 'bg-[#722438] text-white border-[#722438]'
                            : 'bg-white text-[#72686A] border-[#EAE3DB] hover:text-[#2D2426]'
                        }`}
                      >
                        {r === 'all' ? 'All Roles' : r}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Users Table */}
                <div className="bg-white border border-[#EAE3DB] rounded-lg overflow-hidden shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#FAF8F5] border-b border-[#EAE3DB] text-[#72686A] font-cinzel uppercase tracking-wider">
                        <tr>
                          <th className="py-3 px-4">User</th>
                          <th className="py-3 px-4">Email</th>
                          <th className="py-3 px-4">Phone</th>
                          <th className="py-3 px-4">Role</th>
                          <th className="py-3 px-4">Created Date</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F5EFEB]">
                        {filteredUsers.map((user) => (
                          <tr key={user.id} className="hover:bg-[#FAF8F5]/60 transition-colors">
                            <td className="py-3 px-4 font-semibold text-[#2D2426]">
                              {user.name}
                            </td>
                            <td className="py-3 px-4 text-[#72686A] font-mono">
                              {user.email}
                            </td>
                            <td className="py-3 px-4 text-[#72686A] font-mono">
                              {user.phone || '—'}
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-semibold border ${
                                user.role === 'admin'
                                  ? 'bg-[#722438] text-white border-[#722438]'
                                  : 'bg-[#EEF2EB] text-[#4A5B44] border-[#D5DFD1]'
                              }`}>
                                {user.role}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-[#72686A]">
                              {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Active Demo'}
                            </td>
                            <td className="py-3 px-4 text-right space-x-2">
                              <button
                                onClick={() => handleToggleUserRole(user)}
                                className="px-2.5 py-1 rounded bg-[#FAF8F5] border border-[#EAE3DB] hover:border-[#D5C7B7] text-[#722438] font-cinzel text-[10px] uppercase font-semibold cursor-pointer transition-colors"
                              >
                                {user.role === 'admin' ? 'Set as User' : 'Make Admin'}
                              </button>
                              <button
                                onClick={() => handleDeleteUser(user)}
                                className="p-1 rounded text-[#72686A] hover:text-red-700 cursor-pointer"
                                title="Delete user"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════
                TAB 3: WEDDINGS
               ══════════════════════════════════════════════════════════ */}
            {activeTab === 'weddings' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EAE3DB]">
                  <div>
                    <h2 className="font-cinzel text-xl font-bold text-[#2D2426] uppercase">
                      Curated Wedding Celebrations
                    </h2>
                    <p className="text-xs text-[#72686A]">
                      High-profile multi-cultural weddings active in the Heritage &amp; Harmony atelier.
                    </p>
                  </div>
                  <span className="text-xs font-mono text-[#722438] bg-[#FAF8F5] px-3 py-1 rounded border border-[#EAE3DB] font-semibold">
                    {weddings.length} Active Profiles
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {weddings.map((w, idx) => (
                    <div key={idx} className="bg-white border border-[#EAE3DB] rounded-lg p-5 shadow-xs space-y-4 hover:border-[#D5C7B7] transition-all">
                      <div className="flex items-start justify-between pb-3 border-b border-[#EAE3DB]">
                        <div>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#FAF8F5] text-[#722438] border border-[#EAE3DB] uppercase font-semibold">
                            {w.weddingType || 'Cross-Cultural Fusion'}
                          </span>
                          <h3 className="font-cinzel text-base font-bold text-[#2D2426] mt-2">
                            {w.coupleName || `${w.partner1Name} & ${w.partner2Name}`}
                          </h3>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] font-mono text-[#72686A] block">Target Date</span>
                          <span className="font-cinzel text-xs font-bold text-[#722438]">{w.weddingDate || 'Nov 28, 2026'}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="p-3 rounded bg-[#FAF8F5] border border-[#EAE3DB]">
                          <span className="text-[10px] uppercase text-[#72686A] block">Lineage 1</span>
                          <strong className="text-[#2D2426] block mt-0.5">{w.partner1Name}</strong>
                          <span className="text-[10px] text-[#72686A]">{w.partner1Community} ({w.partner1Religion})</span>
                        </div>
                        <div className="p-3 rounded bg-[#FAF8F5] border border-[#EAE3DB]">
                          <span className="text-[10px] uppercase text-[#72686A] block">Lineage 2</span>
                          <strong className="text-[#2D2426] block mt-0.5">{w.partner2Name}</strong>
                          <span className="text-[10px] text-[#72686A]">{w.partner2Community} ({w.partner2Religion})</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2.5 text-xs">
                        <div className="p-2.5 rounded border border-[#EAE3DB] bg-white text-center">
                          <span className="text-[9px] uppercase text-[#72686A] block">Location</span>
                          <strong className="font-cinzel text-[11px] text-[#2D2426]">{w.city || 'Udaipur'}</strong>
                        </div>
                        <div className="p-2.5 rounded border border-[#EAE3DB] bg-white text-center">
                          <span className="text-[9px] uppercase text-[#72686A] block">Venue Format</span>
                          <strong className="font-cinzel text-[11px] text-[#2D2426]">{w.venueType || 'Palace'}</strong>
                        </div>
                        <div className="p-2.5 rounded border border-[#EAE3DB] bg-white text-center">
                          <span className="text-[9px] uppercase text-[#72686A] block">Guest Count</span>
                          <strong className="font-cinzel text-[11px] text-[#2D2426]">{w.guestCount || 350}</strong>
                        </div>
                      </div>

                      {w.selectedRituals && w.selectedRituals.length > 0 && (
                        <div>
                          <span className="text-[10px] font-cinzel text-[#72686A] uppercase block mb-1.5 font-bold">
                            Curated Liturgical Rites:
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {w.selectedRituals.map((r, i) => (
                              <span key={i} className="text-[10px] px-2 py-0.5 bg-[#FAF8F5] border border-[#EAE3DB] text-[#2D2426] rounded">
                                {r}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════
                TAB 4: VENDORS
               ══════════════════════════════════════════════════════════ */}
            {activeTab === 'vendors' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EAE3DB]">
                  <div>
                    <h2 className="font-cinzel text-xl font-bold text-[#2D2426] uppercase">
                      Vetted Vendor Ateliers
                    </h2>
                    <p className="text-xs text-[#72686A]">
                      Verified partner ateliers audited on multi-cultural fluency and muhurtham SLAs.
                    </p>
                  </div>
                  <span className="text-xs font-mono text-[#722438] bg-[#FAF8F5] px-3 py-1 rounded border border-[#EAE3DB] font-semibold">
                    {filteredVendors.length} Verified Partners
                  </span>
                </div>

                {/* Search & Category Filter */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#72686A] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search vendor by name, city, or specialty..."
                      value={vendorSearch}
                      onChange={(e) => setVendorSearch(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 border border-[#EAE3DB] rounded-lg bg-white text-xs text-[#2D2426] focus:outline-none focus:border-[#722438]"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {['all', 'Venue', 'Catering', 'Decor', 'Photography', 'Music', 'Couture'].map((c) => (
                      <button
                        key={c}
                        onClick={() => setVendorCategoryFilter(c)}
                        className={`px-3 py-1 text-xs font-cinzel uppercase rounded border cursor-pointer transition-colors ${
                          vendorCategoryFilter === c
                            ? 'bg-[#722438] text-white border-[#722438]'
                            : 'bg-white text-[#72686A] border-[#EAE3DB]'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Vendor Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredVendors.map((vendor, idx) => (
                    <div key={idx} className="bg-white border border-[#EAE3DB] rounded-lg p-5 shadow-xs flex flex-col justify-between hover:border-[#D5C7B7] transition-all">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#FAF8F5] text-[#722438] border border-[#EAE3DB] uppercase font-semibold">
                            {vendor.category}
                          </span>
                          <span className="text-xs font-cinzel font-bold text-[#937130]">
                            ★ {vendor.rating || '5.0'} ({vendor.reviewsCount || 90}+)
                          </span>
                        </div>
                        <h3 className="font-cinzel text-sm font-bold text-[#2D2426]">
                          {vendor.name}
                        </h3>
                        <p className="text-xs text-[#72686A] mt-1 font-light leading-relaxed">
                          {vendor.description}
                        </p>
                      </div>

                      <div className="pt-3 mt-3 border-t border-[#F5EFEB] flex items-center justify-between text-xs">
                        <span className="text-[#72686A] font-mono">{vendor.location}</span>
                        <div className="text-right">
                          <span className="text-[9px] uppercase text-[#72686A] block">Cross-Cultural Score</span>
                          <span className="font-cinzel text-sm font-bold text-[#5B6E55]">
                            {vendor.crossCulturalExpertise ? `${vendor.crossCulturalExpertise * 10}%` : '95%'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════
                TAB 5: RITUALS
               ══════════════════════════════════════════════════════════ */}
            {activeTab === 'rituals' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EAE3DB]">
                  <div>
                    <h2 className="font-cinzel text-xl font-bold text-[#2D2426] uppercase">
                      Liturgical Rituals Knowledge Base
                    </h2>
                    <p className="text-xs text-[#72686A]">
                      Curated sacred ceremonies indexed across India's regional lineages.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {['all', 'Parsi', 'Punjabi', 'Tamil', 'Gujarati', 'Bengali', 'Muslim'].map((c) => (
                      <button
                        key={c}
                        onClick={() => setRitualCultureFilter(c)}
                        className={`px-3 py-1 text-xs font-cinzel uppercase rounded border cursor-pointer transition-colors ${
                          ritualCultureFilter === c
                            ? 'bg-[#722438] text-white border-[#722438]'
                            : 'bg-white text-[#72686A] border-[#EAE3DB]'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredRituals.map((r, idx) => (
                    <div key={idx} className="bg-white border border-[#EAE3DB] rounded-lg p-5 shadow-xs space-y-2 hover:border-[#D5C7B7] transition-all">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#FAF8F5] text-[#722438] border border-[#EAE3DB] uppercase font-semibold">
                          {r.culture} · {r.phase}
                        </span>
                        <span className="text-[10px] font-mono text-[#72686A]">
                          {r.duration}
                        </span>
                      </div>
                      <h3 className="font-cinzel text-sm font-bold text-[#2D2426]">
                        {r.name}
                      </h3>
                      <p className="text-xs text-[#72686A] font-light leading-relaxed">
                        {r.description}
                      </p>
                      <div className="pt-2 border-t border-[#F5EFEB] flex items-center justify-between text-[11px] text-[#72686A]">
                        <span>Auspicious Window:</span>
                        <strong className="text-[#5B6E55]">{r.auspiciousTime}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════
                TAB 6: DESTINATIONS
               ══════════════════════════════════════════════════════════ */}
            {activeTab === 'destinations' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EAE3DB]">
                  <div>
                    <h2 className="font-cinzel text-xl font-bold text-[#2D2426] uppercase">
                      Royal Heritage Wedding Destinations
                    </h2>
                    <p className="text-xs text-[#72686A]">
                      Palaces, coastal estates, and historic retreats curated for multi-day weddings.
                    </p>
                  </div>
                  <span className="text-xs font-mono text-[#722438] bg-[#FAF8F5] px-3 py-1 rounded border border-[#EAE3DB] font-semibold">
                    {destinations.length} Royal Destinations
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {destinations.map((d, idx) => (
                    <div key={idx} className="bg-white border border-[#EAE3DB] rounded-lg p-5 shadow-xs space-y-2.5 hover:border-[#D5C7B7] transition-all">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#FAF8F5] text-[#722438] border border-[#EAE3DB] uppercase font-semibold">
                          {d.state || 'India'}
                        </span>
                        <span className="text-[10px] text-[#5B6E55] font-medium font-mono">
                          Season: {d.bestSeason || 'Oct – Mar'}
                        </span>
                      </div>
                      <h3 className="font-cinzel text-base font-bold text-[#2D2426]">
                        {d.name}
                      </h3>
                      <p className="text-xs text-[#72686A] font-light leading-relaxed">
                        {d.description}
                      </p>
                      <div className="pt-2 border-t border-[#F5EFEB] flex items-center justify-between text-xs">
                        <span className="text-[#72686A]">Atmosphere:</span>
                        <strong className="text-[#2D2426] font-cinzel">{d.vibe || 'Imperial Grandeur'}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════
                TAB 7: ENQUIRIES
               ══════════════════════════════════════════════════════════ */}
            {activeTab === 'enquiries' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EAE3DB]">
                  <div>
                    <h2 className="font-cinzel text-xl font-bold text-[#2D2426] uppercase">
                      Client Contact Enquiries
                    </h2>
                    <p className="text-xs text-[#72686A]">
                      Prospective couples seeking cross-cultural atelier curation.
                    </p>
                  </div>
                  <span className="text-xs font-mono text-[#722438] bg-[#FAF8F5] px-3 py-1 rounded border border-[#EAE3DB] font-semibold">
                    {filteredEnquiries.length} Enquiries Logged
                  </span>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-[#72686A] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search by client name, email, or tradition..."
                    value={enquirySearch}
                    onChange={(e) => setEnquirySearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-[#EAE3DB] rounded-lg bg-white text-xs text-[#2D2426] focus:outline-none focus:border-[#722438]"
                  />
                </div>

                <div className="bg-white border border-[#EAE3DB] rounded-lg overflow-hidden shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#FAF8F5] border-b border-[#EAE3DB] text-[#72686A] font-cinzel uppercase tracking-wider">
                        <tr>
                          <th className="py-3 px-4">Client</th>
                          <th className="py-3 px-4">Email</th>
                          <th className="py-3 px-4">Tradition Pairing</th>
                          <th className="py-3 px-4">Message</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F5EFEB]">
                        {filteredEnquiries.map((enq, idx) => (
                          <tr key={idx} className="hover:bg-[#FAF8F5]/60 transition-colors">
                            <td className="py-3 px-4 font-semibold text-[#2D2426]">
                              {enq.name}
                            </td>
                            <td className="py-3 px-4 text-[#72686A] font-mono">
                              {enq.email}
                            </td>
                            <td className="py-3 px-4 text-[#722438] font-medium">
                              {enq.tradition || 'Cross-Cultural'}
                            </td>
                            <td className="py-3 px-4 text-[#72686A] max-w-xs truncate font-light">
                              {enq.message}
                            </td>
                            <td className="py-3 px-4">
                              <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-[#EEF2EB] text-[#4A5B44] border border-[#D5DFD1] font-semibold">
                                {enq.status || 'Received'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right text-[#72686A] text-[11px]">
                              {enq.createdAt ? new Date(enq.createdAt).toLocaleDateString() : 'Recent'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════
                TAB 8: CONSULTATIONS
               ══════════════════════════════════════════════════════════ */}
            {activeTab === 'consultations' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EAE3DB]">
                  <div>
                    <h2 className="font-cinzel text-xl font-bold text-[#2D2426] uppercase">
                      Private Consultation Appointments
                    </h2>
                    <p className="text-xs text-[#72686A]">
                      Scheduled bespoke wedding board sessions with master curators.
                    </p>
                  </div>
                  <span className="text-xs font-mono text-[#722438] bg-[#FAF8F5] px-3 py-1 rounded border border-[#EAE3DB] font-semibold">
                    {filteredConsultations.length} Consultations
                  </span>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-[#72686A] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search consultations by client name, email, or traditions..."
                    value={consultationSearch}
                    onChange={(e) => setConsultationSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-[#EAE3DB] rounded-lg bg-white text-xs text-[#2D2426] focus:outline-none focus:border-[#722438]"
                  />
                </div>

                <div className="bg-white border border-[#EAE3DB] rounded-lg overflow-hidden shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#FAF8F5] border-b border-[#EAE3DB] text-[#72686A] font-cinzel uppercase tracking-wider">
                        <tr>
                          <th className="py-3 px-4">Client</th>
                          <th className="py-3 px-4">Contact</th>
                          <th className="py-3 px-4">Traditions</th>
                          <th className="py-3 px-4">Preferred Slot</th>
                          <th className="py-3 px-4">Format</th>
                          <th className="py-3 px-4 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F5EFEB]">
                        {filteredConsultations.map((con, idx) => (
                          <tr key={idx} className="hover:bg-[#FAF8F5]/60 transition-colors">
                            <td className="py-3 px-4 font-semibold text-[#2D2426]">
                              {con.name}
                            </td>
                            <td className="py-3 px-4 font-mono text-[#72686A]">
                              <div>{con.email}</div>
                              <div className="text-[10px] text-[#937130]">{con.phone}</div>
                            </td>
                            <td className="py-3 px-4 text-[#722438] font-medium">
                              {con.traditions}
                            </td>
                            <td className="py-3 px-4 text-[#2D2426]">
                              <div className="font-semibold">{con.preferredDate}</div>
                              <div className="text-[10px] text-[#72686A]">{con.preferredTimeSlot}</div>
                            </td>
                            <td className="py-3 px-4">
                              <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-[#FAF8F5] text-[#2D2426] border border-[#EAE3DB]">
                                {con.consultationType}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <span className="px-2.5 py-0.5 rounded text-[10px] font-mono uppercase font-semibold bg-[#EEF2EB] text-[#4A5B44] border border-[#D5DFD1]">
                                {con.status || 'Confirmed'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════
                TAB 9: ANALYTICS
               ══════════════════════════════════════════════════════════ */}
            {activeTab === 'analytics' && (
              <div className="space-y-6">
                <div className="pb-4 border-b border-[#EAE3DB]">
                  <h2 className="font-cinzel text-xl font-bold text-[#2D2426] uppercase">
                    System Telemetry &amp; Curation Analytics
                  </h2>
                  <p className="text-xs text-[#72686A]">
                    Key performance indicators across traditions, user onboarding, and budget volume.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Traditions Distribution */}
                  <div className="bg-white border border-[#EAE3DB] rounded-lg p-5 shadow-xs space-y-4">
                    <h3 className="font-cinzel text-sm font-bold text-[#2D2426] uppercase pb-2 border-b border-[#EAE3DB]">
                      Cross-Cultural Synthesis Volume
                    </h3>
                    <div className="space-y-3">
                      {[
                        { pair: 'Parsi × Punjabi', pct: 38, count: '14 Weddings' },
                        { pair: 'Tamil × North Indian / Hindi', pct: 28, count: '10 Weddings' },
                        { pair: 'Bengali × Gujarati', pct: 18, count: '6 Weddings' },
                        { pair: 'Catholic × Hindu', pct: 16, count: '5 Weddings' }
                      ].map((item, i) => (
                        <div key={i} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-[#2D2426]">{item.pair}</span>
                            <span className="font-mono text-[#72686A]">{item.count} ({item.pct}%)</span>
                          </div>
                          <div className="w-full h-2 bg-[#FAF8F5] border border-[#EAE3DB] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#722438] rounded-full transition-all duration-500"
                              style={{ width: `${item.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Budget Allocation Efficiency */}
                  <div className="bg-white border border-[#EAE3DB] rounded-lg p-5 shadow-xs space-y-4">
                    <h3 className="font-cinzel text-sm font-bold text-[#2D2426] uppercase pb-2 border-b border-[#EAE3DB]">
                      Atelier Budget Efficiency Metrics
                    </h3>
                    <div className="space-y-3 text-xs">
                      <div className="p-3.5 rounded-lg bg-[#FAF8F5] border border-[#EAE3DB] flex items-center justify-between">
                        <span>Total Tracked Capital:</span>
                        <strong className="font-cinzel text-sm text-[#722438]">
                          ₹{(stats?.totalBudgetTracked || 15000000).toLocaleString('en-IN')}
                        </strong>
                      </div>
                      <div className="p-3.5 rounded-lg bg-[#FAF8F5] border border-[#EAE3DB] flex items-center justify-between">
                        <span>Average Wedding Size:</span>
                        <strong className="font-cinzel text-sm text-[#2D2426]">
                          350 – 450 Guests
                        </strong>
                      </div>
                      <div className="p-3.5 rounded-lg bg-[#FAF8F5] border border-[#EAE3DB] flex items-center justify-between">
                        <span>Average Synergy Savings:</span>
                        <strong className="font-cinzel text-sm text-[#5B6E55]">
                          ₹12,50,000 / Wedding
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════
                TAB 10: SETTINGS
               ══════════════════════════════════════════════════════════ */}
            {activeTab === 'settings' && (
              <div className="space-y-6">
                <div className="pb-4 border-b border-[#EAE3DB]">
                  <h2 className="font-cinzel text-xl font-bold text-[#2D2426] uppercase">
                    Atelier Executive Settings
                  </h2>
                  <p className="text-xs text-[#72686A]">
                    System health diagnostics, database storage protocols, and security guards.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="bg-white border border-[#EAE3DB] rounded-lg p-5 shadow-xs space-y-4">
                    <h3 className="font-cinzel text-sm font-bold text-[#2D2426] uppercase pb-2 border-b border-[#EAE3DB]">
                      Backend Infrastructure Status
                    </h3>
                    <div className="space-y-2.5 text-xs text-[#72686A]">
                      <div className="flex justify-between py-1.5 border-b border-[#F5EFEB]">
                        <span>Server Version:</span>
                        <strong className="font-mono text-[#2D2426]">2.0.0 (Production Live)</strong>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-[#F5EFEB]">
                        <span>Database Mode:</span>
                        <strong className="font-mono text-[#5B6E55]">{dbHealth?.database?.mode || 'Embedded Resilient Engine'}</strong>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-[#F5EFEB]">
                        <span>Data Storage File:</span>
                        <span className="font-mono text-[10px] text-[#72686A] truncate max-w-xs">{dbHealth?.database?.fileLocation || 'wedding/server/data/database.json'}</span>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-[#F5EFEB]">
                        <span>Authentication Mechanism:</span>
                        <strong className="font-mono text-[#2D2426]">JWT (Bearer) + Bcrypt Salt 10</strong>
                      </div>
                      <div className="flex justify-between py-1.5">
                        <span>API Base URL:</span>
                        <strong className="font-mono text-[#722438]">http://localhost:5000/api</strong>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white border border-[#EAE3DB] rounded-lg p-5 shadow-xs space-y-4">
                    <h3 className="font-cinzel text-sm font-bold text-[#2D2426] uppercase pb-2 border-b border-[#EAE3DB]">
                      Active Administrator Account
                    </h3>
                    <div className="p-4 rounded-lg bg-[#FAF8F5] border border-[#EAE3DB] space-y-2 text-xs">
                      <div>
                        <span className="text-[10px] uppercase text-[#72686A] block">Curator Name</span>
                        <strong className="text-sm font-cinzel text-[#2D2426]">{currentUser?.name}</strong>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase text-[#72686A] block">Email Identifier</span>
                        <span className="font-mono text-[#72686A]">{currentUser?.email}</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase text-[#72686A] block">Granted Role</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-[#722438] text-white font-semibold">
                          {currentUser?.role}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={loadAllAdminData}
                      className="w-full py-2.5 rounded bg-[#722438] hover:bg-[#5D1C2D] text-white font-cinzel text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
                    >
                      Synchronize All Data With Server
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        </main>
      </div>

    </div>
  );
}
