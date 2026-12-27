import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, UserCheck, Clock, UserX, Hotel, Plus, Search, Filter,
  Edit3, Trash2, CheckCircle2, AlertCircle, X, ChevronDown,
  Utensils, Phone, Mail, Sparkles, RefreshCw, Check, Layers,
  BedDouble, HeartHandshake, ArrowRight, ShieldCheck, PieChart
} from 'lucide-react';
import api from '../../services/api';
import banquetImg from '../../assets/gallery_tablescape_banquet.jpg';

// Canonical Options
const RSVP_OPTIONS = ['Attending', 'Pending', 'Declined'];
const SIDE_OPTIONS = ['Bride Side', 'Groom Side', 'Joint'];
const MEAL_OPTIONS = ['Vegetarian', 'Non-Veg', 'Jain', 'Vegan', 'Halal'];
const ACCOMMODATION_OPTIONS = ['Required', 'Arranged', 'Not Required'];

// Aesthetic Badges
const RSVP_BADGES = {
  'Attending': { label: 'Confirmed Attending', color: '#5B6E55', bg: '#EEF2EB', border: '#D5DFD1', icon: UserCheck },
  'Pending': { label: 'Response Pending', color: '#937130', bg: '#FAF6ED', border: '#EBDDBD', icon: Clock },
  'Declined': { label: 'Regretfully Declined', color: '#722438', bg: '#FAF2F4', border: '#EDD4D8', icon: UserX }
};

const SIDE_BADGES = {
  'Bride Side': { label: 'Bride Side (Parsi)', color: '#722438', bg: '#FAF4F5', border: '#EDD4D8' },
  'Groom Side': { label: 'Groom Side (Punjabi)', color: '#937130', bg: '#FAF6ED', border: '#EBDDBD' },
  'Joint': { label: 'Joint Family & Friends', color: '#5B6E55', bg: '#EEF2EB', border: '#D5DFD1' }
};

const MEAL_BADGES = {
  'Vegetarian': { color: '#5B6E55', bg: '#EEF2EB', border: '#D5DFD1' },
  'Non-Veg': { color: '#722438', bg: '#FAF2F4', border: '#EDD4D8' },
  'Jain': { color: '#937130', bg: '#FAF6ED', border: '#EBDDBD' },
  'Vegan': { color: '#4A5B44', bg: '#EBF1EB', border: '#D2DDD0' },
  'Halal': { color: '#6A6466', bg: '#F4F2F3', border: '#DFDCDE' }
};

export default function GuestManagementView({ guests: initialGuests, guestStats: initialGuestStats, onGuestsUpdated }) {
  // State
  const [guestsList, setGuestsList] = useState(initialGuests || []);
  const [stats, setStats] = useState(initialGuestStats || null);
  const [loading, setLoading] = useState(!initialGuests || initialGuests.length === 0);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorNotice, setErrorNotice] = useState(null);
  const [successNotice, setSuccessNotice] = useState(null);

  // Filter & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRsvp, setFilterRsvp] = useState('All');
  const [filterSide, setFilterSide] = useState('All');
  const [filterMeal, setFilterMeal] = useState('All');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState(null);
  const [deletingGuestId, setDeletingGuestId] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    side: 'Joint',
    rsvp: 'Pending',
    mealPreference: 'Vegetarian',
    accommodation: 'Not Required',
    plusOnes: 0,
    tableNumber: 'Table 1',
    relationship: 'Friend & Family',
    notes: ''
  });

  // Auto-dismiss notices
  useEffect(() => {
    if (successNotice) {
      const timer = setTimeout(() => setSuccessNotice(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [successNotice]);

  // Load Guests & Stats from API
  const loadData = async (isSilent = false) => {
    if (!isSilent) setRefreshing(true);
    try {
      const [gRes, sRes] = await Promise.all([
        api.guests.getAll().catch(() => ({ data: { guests: [] } })),
        api.guests.getStats().catch(() => ({ data: { stats: null } }))
      ]);

      if (gRes.data?.guests) {
        setGuestsList(gRes.data.guests);
        if (onGuestsUpdated) onGuestsUpdated(gRes.data.guests);
      }
      if (sRes.data?.stats) {
        setStats(sRes.data.stats);
      }
    } catch (err) {
      console.error('Error fetching guest data:', err);
      setErrorNotice('Unable to refresh guest ledger. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!initialGuests || initialGuests.length === 0) {
      loadData();
    } else {
      setGuestsList(initialGuests);
      setStats(initialGuestStats);
      setLoading(false);
    }
  }, [initialGuests, initialGuestStats]);

  // Calculations & Aggregations
  const totalGuests = guestsList.length;
  const confirmedCount = useMemo(() => guestsList.filter(g => g.rsvp === 'Attending').length, [guestsList]);
  const pendingCount = useMemo(() => guestsList.filter(g => g.rsvp === 'Pending').length, [guestsList]);
  const declinedCount = useMemo(() => guestsList.filter(g => g.rsvp === 'Declined').length, [guestsList]);
  const accommodationRequiredCount = useMemo(() => {
    return guestsList.filter(g => g.accommodation === 'Required' || g.accommodation === 'Arranged').length;
  }, [guestsList]);
  const totalHeadcount = useMemo(() => {
    return guestsList.reduce((sum, g) => sum + 1 + (Number(g.plusOnes) || 0), 0);
  }, [guestsList]);

  const confirmationPercentage = totalGuests > 0 ? Math.round((confirmedCount / totalGuests) * 100) : 0;
  const pendingPercentage = totalGuests > 0 ? Math.round((pendingCount / totalGuests) * 100) : 0;
  const declinedPercentage = totalGuests > 0 ? Math.round((declinedCount / totalGuests) * 100) : 0;

  // Dietary counts
  const dietaryStats = useMemo(() => {
    const counts = { 'Vegetarian': 0, 'Non-Veg': 0, 'Jain': 0, 'Vegan': 0, 'Halal': 0 };
    guestsList.forEach(g => {
      const meal = g.mealPreference || 'Vegetarian';
      if (counts[meal] !== undefined) counts[meal]++;
      else counts['Vegetarian']++;
    });
    return counts;
  }, [guestsList]);

  // Family side counts
  const sideStats = useMemo(() => {
    const counts = { 'Bride Side': 0, 'Groom Side': 0, 'Joint': 0 };
    guestsList.forEach(g => {
      const side = g.side || 'Joint';
      if (counts[side] !== undefined) counts[side]++;
      else counts['Joint']++;
    });
    return counts;
  }, [guestsList]);

  // Filtered Guests List
  const filteredGuests = useMemo(() => {
    return guestsList.filter(g => {
      const matchesSearch = searchQuery === '' ||
        g.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.phone?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.relationship?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.tableNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.notes?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesRsvp = filterRsvp === 'All' || g.rsvp === filterRsvp;
      const matchesSide = filterSide === 'All' || g.side === filterSide;
      const matchesMeal = filterMeal === 'All' || g.mealPreference === filterMeal;

      return matchesSearch && matchesRsvp && matchesSide && matchesMeal;
    });
  }, [guestsList, searchQuery, filterRsvp, filterSide, filterMeal]);

  // Open Add Modal
  const handleOpenAdd = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      side: 'Joint',
      rsvp: 'Pending',
      mealPreference: 'Vegetarian',
      accommodation: 'Not Required',
      plusOnes: 0,
      tableNumber: 'Table 1',
      relationship: 'Friend & Family',
      notes: ''
    });
    setEditingGuest(null);
    setIsAddModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (guest) => {
    setEditingGuest(guest);
    setFormData({
      name: guest.name || '',
      email: guest.email || '',
      phone: guest.phone || '',
      side: guest.side || 'Joint',
      rsvp: guest.rsvp || 'Pending',
      mealPreference: guest.mealPreference || 'Vegetarian',
      accommodation: guest.accommodation || 'Not Required',
      plusOnes: guest.plusOnes !== undefined ? guest.plusOnes : 0,
      tableNumber: guest.tableNumber || 'Table 1',
      relationship: guest.relationship || 'Friend & Family',
      notes: guest.notes || ''
    });
    setIsAddModalOpen(true);
  };

  // Submit Add or Edit
  const handleSubmitGuest = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setErrorNotice('Guest name is required.');
      return;
    }

    setActionLoading(true);
    setErrorNotice(null);

    const payload = {
      name: formData.name.trim(),
      email: formData.email?.trim() || '',
      phone: formData.phone?.trim() || '',
      side: formData.side,
      rsvp: formData.rsvp,
      mealPreference: formData.mealPreference,
      accommodation: formData.accommodation,
      plusOnes: Number(formData.plusOnes) || 0,
      tableNumber: formData.tableNumber?.trim() || 'Table 1',
      relationship: formData.relationship?.trim() || 'Friend & Family',
      notes: formData.notes?.trim() || ''
    };

    try {
      if (editingGuest) {
        // Edit existing
        const targetId = editingGuest._id || editingGuest.id;
        const res = await api.guests.update(targetId, payload);
        if (res.data?.success) {
          setSuccessNotice(`Updated invitation for ${payload.name}`);
          setIsAddModalOpen(false);
          setEditingGuest(null);
          await loadData(true);
        } else {
          throw new Error(res.data?.message || 'Update failed');
        }
      } else {
        // Add new
        const res = await api.guests.add(payload);
        if (res.data?.success) {
          setSuccessNotice(`Added ${payload.name} to wedding guest list.`);
          setIsAddModalOpen(false);
          await loadData(true);
        } else {
          throw new Error(res.data?.message || 'Add failed');
        }
      }
    } catch (err) {
      console.error('Guest save error:', err);
      setErrorNotice(err.response?.data?.message || err.message || 'Failed to save guest.');
    } finally {
      setActionLoading(false);
    }
  };

  // Quick RSVP update directly from table
  const handleQuickRsvpUpdate = async (guest, newStatus) => {
    if (guest.rsvp === newStatus) return;
    const targetId = guest._id || guest.id;
    try {
      const res = await api.guests.update(targetId, { rsvp: newStatus });
      if (res.data?.success) {
        setSuccessNotice(`Updated ${guest.name}'s RSVP to "${newStatus}".`);
        await loadData(true);
      }
    } catch (err) {
      console.error('Quick RSVP update failed:', err);
      setErrorNotice('Failed to update RSVP status.');
    }
  };

  // Delete Guest
  const handleDeleteGuest = async (guestId) => {
    setActionLoading(true);
    setErrorNotice(null);
    try {
      const res = await api.guests.delete(guestId);
      if (res.data?.success) {
        setSuccessNotice('Guest invitation removed successfully.');
        setDeletingGuestId(null);
        await loadData(true);
      } else {
        throw new Error(res.data?.message || 'Delete failed');
      }
    } catch (err) {
      console.error('Delete guest error:', err);
      setErrorNotice(err.response?.data?.message || err.message || 'Failed to delete guest.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16">
      {/* ── TOP BANNER & ACTIONS ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#EAE3DB]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono uppercase tracking-[0.25em] px-2.5 py-0.5 rounded bg-[#FAF6ED] text-[#937130] border border-[#EBDDBD] font-bold">
              Guest Diplomacy &amp; Seating
            </span>
            <span className="text-[10px] font-mono text-[#5B6E55] bg-[#EEF2EB] px-2 py-0.5 rounded border border-[#D5DFD1]">
              ● Real-Time Registry
            </span>
          </div>
          <h1 className="font-cinzel text-2xl md:text-3xl font-bold text-[#2D2426] tracking-wide">
            Wedding Guest &amp; RSVP Atelier
          </h1>
          <p className="font-cormorant italic text-sm md:text-base text-[#72686A] mt-0.5">
            Coordinate family diplomacy, dietary preferences, royal palace suites and dual-ceremony seating.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Refresh Button */}
          <button
            id="guests-refresh-btn"
            onClick={() => loadData(false)}
            disabled={refreshing}
            className="p-2.5 rounded-lg border border-[#EAE3DB] bg-white hover:bg-[#FAF8F5] text-[#72686A] transition-colors shadow-xs cursor-pointer"
            title="Refresh Guest List"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-[#722438]' : ''}`} />
          </button>

          {/* Add Guest Button */}
          <button
            id="open-add-guest-modal-btn"
            onClick={handleOpenAdd}
            className="px-4 py-2.5 rounded-lg bg-[#722438] text-white hover:bg-[#581C2B] transition-colors flex items-center gap-2 text-xs font-semibold tracking-wider font-cinzel shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Guest</span>
          </button>
        </div>
      </div>

      {/* ── NOTICES ── */}
      <AnimatePresence>
        {errorNotice && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3.5 rounded-lg bg-[#FDF2F4] border border-[#F5C6CB] text-[#722438] flex items-center justify-between text-xs"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorNotice}</span>
            </div>
            <button onClick={() => setErrorNotice(null)} className="text-[#722438] hover:opacity-75 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {successNotice && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3.5 rounded-lg bg-[#EEF2EB] border border-[#D5DFD1] text-[#5B6E55] flex items-center justify-between text-xs"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{successNotice}</span>
            </div>
            <button onClick={() => setSuccessNotice(null)} className="text-[#5B6E55] hover:opacity-75 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── SECTION 1: 5 CORE MANDATORY METRICS ── */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {/* Metric 1: Total Guests */}
        <div className="bg-white border border-[#EAE3DB] rounded-xl p-4 shadow-xs hover:border-[#D9CFBF] transition-all">
          <div className="flex items-center justify-between text-[11px] font-cinzel text-[#72686A] uppercase tracking-wider mb-1">
            <span>Total Guests</span>
            <Users className="w-3.5 h-3.5 text-[#937130]" />
          </div>
          <div className="font-cinzel text-xl md:text-2xl font-bold text-[#2D2426] tracking-tight">
            {totalGuests}
          </div>
          <div className="text-[10px] text-[#72686A] font-cormorant italic mt-1">
            {totalHeadcount} estimated headcount
          </div>
        </div>

        {/* Metric 2: Confirmed */}
        <div className="bg-white border border-[#EAE3DB] rounded-xl p-4 shadow-xs hover:border-[#D9CFBF] transition-all">
          <div className="flex items-center justify-between text-[11px] font-cinzel text-[#72686A] uppercase tracking-wider mb-1">
            <span>Confirmed</span>
            <UserCheck className="w-3.5 h-3.5 text-[#5B6E55]" />
          </div>
          <div className="font-cinzel text-xl md:text-2xl font-bold text-[#5B6E55] tracking-tight">
            {confirmedCount}
          </div>
          <div className="text-[10px] text-[#5B6E55] font-cormorant italic mt-1">
            {confirmationPercentage}% confirmation rate
          </div>
        </div>

        {/* Metric 3: Pending */}
        <div className="bg-white border border-[#EAE3DB] rounded-xl p-4 shadow-xs hover:border-[#D9CFBF] transition-all">
          <div className="flex items-center justify-between text-[11px] font-cinzel text-[#72686A] uppercase tracking-wider mb-1">
            <span>Pending</span>
            <Clock className="w-3.5 h-3.5 text-[#937130]" />
          </div>
          <div className="font-cinzel text-xl md:text-2xl font-bold text-[#937130] tracking-tight">
            {pendingCount}
          </div>
          <div className="text-[10px] text-[#937130] font-cormorant italic mt-1">
            {pendingPercentage}% pending response
          </div>
        </div>

        {/* Metric 4: Declined */}
        <div className="bg-white border border-[#EAE3DB] rounded-xl p-4 shadow-xs hover:border-[#D9CFBF] transition-all">
          <div className="flex items-center justify-between text-[11px] font-cinzel text-[#72686A] uppercase tracking-wider mb-1">
            <span>Declined</span>
            <UserX className="w-3.5 h-3.5 text-[#722438]" />
          </div>
          <div className="font-cinzel text-xl md:text-2xl font-bold text-[#722438] tracking-tight">
            {declinedCount}
          </div>
          <div className="text-[10px] text-[#72686A] font-cormorant italic mt-1">
            {declinedPercentage}% regrets received
          </div>
        </div>

        {/* Metric 5: Accommodation Required */}
        <div className="bg-white border border-[#EAE3DB] rounded-xl p-4 shadow-xs hover:border-[#D9CFBF] transition-all col-span-2 md:col-span-1">
          <div className="flex items-center justify-between text-[11px] font-cinzel text-[#72686A] uppercase tracking-wider mb-1">
            <span>Accommodation</span>
            <Hotel className="w-3.5 h-3.5 text-[#526E63]" />
          </div>
          <div className="font-cinzel text-xl md:text-2xl font-bold text-[#526E63] tracking-tight">
            {accommodationRequiredCount}
          </div>
          <div className="text-[10px] text-[#526E63] font-cormorant italic mt-1">
            Suites &amp; wing allocations
          </div>
        </div>
      </div>

      {/* ── SECTION 2: VISUAL RSVP SUMMARY & CHARTS ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* RSVP Multi-segment Progress Indicator (6 cols) */}
        <div className="lg:col-span-6 bg-white border border-[#EAE3DB] rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#F5EFEB]">
              <h2 className="font-cinzel text-sm font-bold text-[#2D2426] uppercase tracking-wider">
                RSVP Attendance Distribution
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#FAF6ED] text-[#937130] font-semibold border border-[#EBDDBD]">
                Response Ratio
              </span>
            </div>

            {/* Multi-segment Horizontal Progress Bar */}
            <div className="mt-5 space-y-3">
              <div className="w-full h-4 rounded-full bg-[#F2ECE4] overflow-hidden flex shadow-inner">
                <div
                  style={{ width: `${confirmationPercentage}%` }}
                  className="bg-[#5B6E55] transition-all duration-700"
                  title={`Confirmed: ${confirmationPercentage}%`}
                />
                <div
                  style={{ width: `${pendingPercentage}%` }}
                  className="bg-[#937130] transition-all duration-700"
                  title={`Pending: ${pendingPercentage}%`}
                />
                <div
                  style={{ width: `${declinedPercentage}%` }}
                  className="bg-[#722438] transition-all duration-700"
                  title={`Declined: ${declinedPercentage}%`}
                />
              </div>

              {/* Legend with exact numbers & percentages */}
              <div className="grid grid-cols-3 gap-2 pt-2 text-xs text-center">
                <div className="p-2.5 rounded-lg bg-[#EEF2EB] border border-[#D5DFD1]">
                  <span className="text-[10px] font-mono uppercase text-[#5B6E55] block font-semibold">
                    Confirmed
                  </span>
                  <span className="font-cinzel text-base font-bold text-[#5B6E55]">
                    {confirmedCount} ({confirmationPercentage}%)
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-[#FAF6ED] border border-[#EBDDBD]">
                  <span className="text-[10px] font-mono uppercase text-[#937130] block font-semibold">
                    Pending
                  </span>
                  <span className="font-cinzel text-base font-bold text-[#937130]">
                    {pendingCount} ({pendingPercentage}%)
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-[#FAF2F4] border border-[#EDD4D8]">
                  <span className="text-[10px] font-mono uppercase text-[#722438] block font-semibold">
                    Declined
                  </span>
                  <span className="font-cinzel text-base font-bold text-[#722438]">
                    {declinedCount} ({declinedPercentage}%)
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Side Harmony Balance Indicator */}
          <div className="pt-4 border-t border-[#F5EFEB] mt-5">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-[#72686A]">Dual-Family Balance</span>
              <span className="font-mono text-[11px] text-[#2D2426] font-semibold">
                Bride: {sideStats['Bride Side']} · Groom: {sideStats['Groom Side']} · Joint: {sideStats['Joint']}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#F2ECE4] overflow-hidden flex">
              <div
                style={{ width: `${totalGuests > 0 ? (sideStats['Bride Side'] / totalGuests) * 100 : 33}%` }}
                className="bg-[#722438]"
                title="Bride Side"
              />
              <div
                style={{ width: `${totalGuests > 0 ? (sideStats['Groom Side'] / totalGuests) * 100 : 33}%` }}
                className="bg-[#937130]"
                title="Groom Side"
              />
              <div
                style={{ width: `${totalGuests > 0 ? (sideStats['Joint'] / totalGuests) * 100 : 34}%` }}
                className="bg-[#5B6E55]"
                title="Joint"
              />
            </div>
          </div>
        </div>

        {/* Visual Dietary & Hospitality Blueprint (6 cols) */}
        <div className="lg:col-span-6 bg-white border border-[#EAE3DB] rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#F5EFEB]">
              <h2 className="font-cinzel text-sm font-bold text-[#2D2426] uppercase tracking-wider">
                Dietary &amp; Hospitality Spread
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#EEF2EB] text-[#5B6E55] font-semibold border border-[#D5DFD1]">
                Catering Alignment
              </span>
            </div>

            {/* Dietary Bars */}
            <div className="space-y-3 mt-4">
              {Object.entries(dietaryStats).map(([meal, count]) => {
                const pct = totalGuests > 0 ? Math.round((count / totalGuests) * 100) : 0;
                const meta = MEAL_BADGES[meal] || MEAL_BADGES['Vegetarian'];
                return (
                  <div key={meal} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5">
                        <Utensils className="w-3 h-3 text-[#72686A]" />
                        <span className="font-medium text-[#2D2426]">{meal}</span>
                      </div>
                      <span className="text-[#72686A] font-mono text-[11px]">
                        {count} guests ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#F2ECE4] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: meta.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-[#F5EFEB] mt-4 flex items-center justify-between text-xs text-[#72686A]">
            <span>Royal Banquet Sync:</span>
            <span className="font-cinzel text-[#5B6E55] font-semibold">
              Taj Lake Palace Dual Kitchen Protocols Verified
            </span>
          </div>
        </div>
      </div>

      {/* ── SECTION 3: GUEST INSIGHTS ── */}
      <div className="bg-gradient-to-br from-[#FAF6ED] via-[#FAF8F5] to-[#EEF2EB] border border-[#EBDDBD] rounded-2xl p-6 shadow-xs">
        <div className="flex items-center gap-2 pb-3 border-b border-[#EBDDBD] mb-5">
          <Sparkles className="w-4 h-4 text-[#937130]" />
          <h2 className="font-cinzel text-base font-bold text-[#2D2426] tracking-wide uppercase">
            Guest Insights &amp; Operational Governance
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Insight 1: Confirmation percentage */}
          <div className="bg-white border border-[#EAE3DB] rounded-xl p-4 shadow-xs space-y-1.5">
            <span className="text-[10px] font-cinzel text-[#72686A] uppercase tracking-wider block">
              Confirmation Percentage
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-cinzel text-2xl font-bold text-[#5B6E55]">
                {confirmationPercentage}%
              </span>
              <span className="text-[10px] text-[#5B6E55] font-mono font-medium">
                ({confirmedCount} of {totalGuests})
              </span>
            </div>
            <p className="text-[11px] text-[#72686A] leading-relaxed">
              Exceeds the 70% threshold for primary seating chart lock with Udaipur venues.
            </p>
          </div>

          {/* Insight 2: Pending responses */}
          <div className="bg-white border border-[#EAE3DB] rounded-xl p-4 shadow-xs space-y-1.5">
            <span className="text-[10px] font-cinzel text-[#72686A] uppercase tracking-wider block">
              Pending Responses
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-cinzel text-2xl font-bold text-[#937130]">
                {pendingCount}
              </span>
              <span className="text-[10px] text-[#937130] font-mono font-medium">
                Pending invitations
              </span>
            </div>
            <p className="text-[11px] text-[#72686A] leading-relaxed">
              Recommended follow-up trigger: Send digital RSVP reminders before Oct 30 cut-off.
            </p>
          </div>

          {/* Insight 3: Dietary requirements */}
          <div className="bg-white border border-[#EAE3DB] rounded-xl p-4 shadow-xs space-y-1.5">
            <span className="text-[10px] font-cinzel text-[#72686A] uppercase tracking-wider block">
              Dietary Requirements
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-cinzel text-2xl font-bold text-[#722438]">
                {dietaryStats['Jain'] + dietaryStats['Vegan']}
              </span>
              <span className="text-[10px] text-[#722438] font-mono font-medium">
                Specialized Diets
              </span>
            </div>
            <p className="text-[11px] text-[#72686A] leading-relaxed">
              {dietaryStats['Jain']} Jain and {dietaryStats['Vegetarian']} Pure Veg orders separated into sanitized royal buffet lines.
            </p>
          </div>

          {/* Insight 4: Accommodation requirements */}
          <div className="bg-white border border-[#EAE3DB] rounded-xl p-4 shadow-xs space-y-1.5">
            <span className="text-[10px] font-cinzel text-[#72686A] uppercase tracking-wider block">
              Accommodation Required
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-cinzel text-2xl font-bold text-[#526E63]">
                {accommodationRequiredCount}
              </span>
              <span className="text-[10px] text-[#526E63] font-mono font-medium">
                VIP Suite Requests
              </span>
            </div>
            <p className="text-[11px] text-[#72686A] leading-relaxed">
              Allocated across The Oberoi Udaivilas Lake Wing and Taj Lake Palace heritage suites.
            </p>
          </div>
        </div>
      </div>

      {/* ── SECTION 4: INTERACTIVE GUEST DIRECTORY & ACTIONS ── */}
      <div className="bg-white border border-[#EAE3DB] rounded-2xl p-6 shadow-xs">
        {/* Header & Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#F5EFEB]">
          <div>
            <h2 className="font-cinzel text-lg font-bold text-[#2D2426] tracking-wide">
              Invited Guests Directory
            </h2>
            <p className="font-cormorant italic text-xs md:text-sm text-[#72686A]">
              Filter by family side, response status or dietary preference.
            </p>
          </div>

          {/* Search bar & Add Guest */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 transform -translate-y-1/2 text-[#72686A]" />
              <input
                id="search-guests-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search guest or table..."
                className="pl-8 pr-3 py-1.5 rounded-lg border border-[#EAE3DB] text-xs focus:outline-none focus:border-[#722438] bg-[#FAF8F5] text-[#2D2426] w-48 sm:w-56"
              />
            </div>

            <button
              onClick={handleOpenAdd}
              className="px-3.5 py-1.5 rounded-lg bg-[#722438] text-white hover:bg-[#581C2B] transition-colors flex items-center gap-1.5 text-xs font-cinzel font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Guest</span>
            </button>
          </div>
        </div>

        {/* Filter Controls Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 py-4 border-b border-[#F5EFEB] text-xs">
          {/* Filter 1: RSVP */}
          <div>
            <label className="block text-[10px] font-cinzel text-[#72686A] uppercase mb-1">
              Filter by RSVP
            </label>
            <select
              id="filter-rsvp-select"
              value={filterRsvp}
              onChange={(e) => setFilterRsvp(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-[#EAE3DB] bg-[#FAF8F5] text-xs focus:outline-none focus:border-[#722438]"
            >
              <option value="All">All Responses ({guestsList.length})</option>
              <option value="Attending">Attending ({confirmedCount})</option>
              <option value="Pending">Pending ({pendingCount})</option>
              <option value="Declined">Declined ({declinedCount})</option>
            </select>
          </div>

          {/* Filter 2: Family / Group */}
          <div>
            <label className="block text-[10px] font-cinzel text-[#72686A] uppercase mb-1">
              Filter by Family / Group
            </label>
            <select
              id="filter-side-select"
              value={filterSide}
              onChange={(e) => setFilterSide(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-[#EAE3DB] bg-[#FAF8F5] text-xs focus:outline-none focus:border-[#722438]"
            >
              <option value="All">All Family Sides</option>
              <option value="Bride Side">Bride Side (Parsi)</option>
              <option value="Groom Side">Groom Side (Punjabi)</option>
              <option value="Joint">Joint Celebration</option>
            </select>
          </div>

          {/* Filter 3: Meal Preference */}
          <div>
            <label className="block text-[10px] font-cinzel text-[#72686A] uppercase mb-1">
              Filter by Meal Preference
            </label>
            <select
              id="filter-meal-select"
              value={filterMeal}
              onChange={(e) => setFilterMeal(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-[#EAE3DB] bg-[#FAF8F5] text-xs focus:outline-none focus:border-[#722438]"
            >
              <option value="All">All Meal Types</option>
              <option value="Vegetarian">Vegetarian</option>
              <option value="Non-Veg">Non-Veg</option>
              <option value="Jain">Jain / Satvik</option>
              <option value="Vegan">Vegan</option>
              <option value="Halal">Halal</option>
            </select>
          </div>
        </div>

        {/* Guest List Table */}
        {filteredGuests.length === 0 ? (
          <div className="py-12 text-center text-[#72686A] bg-[#FAF8F5] rounded-xl border border-dashed border-[#EAE3DB] my-4">
            <Users className="w-8 h-8 mx-auto text-[#937130] opacity-60 mb-2" />
            <p className="font-cinzel text-sm font-semibold text-[#2D2426]">No guests match your criteria</p>
            <p className="text-xs text-[#72686A] mt-1">
              Try adjusting your search query or reset your filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto mt-3">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EAE3DB] text-[11px] font-cinzel text-[#72686A] uppercase tracking-wider bg-[#FAF8F5]">
                  <th className="py-3 px-3">Guest Name</th>
                  <th className="py-3 px-3">Family / Group</th>
                  <th className="py-3 px-3">Contact</th>
                  <th className="py-3 px-3">RSVP Status</th>
                  <th className="py-3 px-3">Meal Preference</th>
                  <th className="py-3 px-3">Accommodation</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5EFEB] text-xs">
                {filteredGuests.map(guest => {
                  const rBadge = RSVP_BADGES[guest.rsvp] || RSVP_BADGES['Pending'];
                  const sBadge = SIDE_BADGES[guest.side] || SIDE_BADGES['Joint'];
                  const mBadge = MEAL_BADGES[guest.mealPreference] || MEAL_BADGES['Vegetarian'];
                  const guestId = guest._id || guest.id;

                  return (
                    <tr key={guestId} className="hover:bg-[#FAF8F5] transition-colors group">
                      {/* Name & Relationship */}
                      <td className="py-3 px-3">
                        <div className="font-semibold text-[#2D2426] text-xs">
                          {guest.name}
                          {guest.plusOnes > 0 && (
                            <span className="ml-1.5 text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-[#FAF6ED] text-[#937130] border border-[#EBDDBD]">
                              +{guest.plusOnes} guest
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-[#72686A] font-cormorant italic mt-0.5">
                          {guest.relationship || 'Friend & Family'} · {guest.tableNumber || 'Table 1'}
                        </div>
                      </td>

                      {/* Family / Group */}
                      <td className="py-3 px-3">
                        <span
                          className="px-2 py-0.5 rounded-full text-[10px] font-medium border"
                          style={{
                            color: sBadge.color,
                            backgroundColor: sBadge.bg,
                            borderColor: sBadge.border
                          }}
                        >
                          {guest.side || 'Joint'}
                        </span>
                      </td>

                      {/* Contact */}
                      <td className="py-3 px-3 text-[#72686A] text-[11px]">
                        {guest.email && (
                          <div className="flex items-center gap-1">
                            <Mail className="w-3 h-3 text-[#937130]" />
                            <span>{guest.email}</span>
                          </div>
                        )}
                        {guest.phone && (
                          <div className="flex items-center gap-1 mt-0.5">
                            <Phone className="w-3 h-3 text-[#5B6E55]" />
                            <span>{guest.phone}</span>
                          </div>
                        )}
                        {!guest.email && !guest.phone && (
                          <span className="text-[10px] text-[#72686A] italic">No contact filed</span>
                        )}
                      </td>

                      {/* RSVP Status with Quick Update Dropdown */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <select
                            id={`quick-rsvp-select-${guestId}`}
                            value={guest.rsvp || 'Pending'}
                            onChange={(e) => handleQuickRsvpUpdate(guest, e.target.value)}
                            className="px-2 py-0.5 rounded text-[10px] font-semibold border cursor-pointer focus:outline-none"
                            style={{
                              color: rBadge.color,
                              backgroundColor: rBadge.bg,
                              borderColor: rBadge.border
                            }}
                          >
                            <option value="Attending">● Attending</option>
                            <option value="Pending">○ Pending</option>
                            <option value="Declined">✕ Declined</option>
                          </select>
                        </div>
                      </td>

                      {/* Meal Preference */}
                      <td className="py-3 px-3">
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-medium border"
                          style={{
                            color: mBadge.color,
                            backgroundColor: mBadge.bg,
                            borderColor: mBadge.border
                          }}
                        >
                          {guest.mealPreference || 'Vegetarian'}
                        </span>
                      </td>

                      {/* Accommodation */}
                      <td className="py-3 px-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium border ${
                          guest.accommodation === 'Required'
                            ? 'bg-[#EFF4F2] text-[#526E63] border-[#D4E2DD]'
                            : guest.accommodation === 'Arranged'
                            ? 'bg-[#EEF2EB] text-[#5B6E55] border-[#D5DFD1]'
                            : 'bg-[#FAF8F5] text-[#72686A] border-[#EAE3DB]'
                        }`}>
                          <BedDouble className="w-2.5 h-2.5" />
                          <span>{guest.accommodation || 'Not Required'}</span>
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            id={`edit-guest-btn-${guestId}`}
                            onClick={() => handleOpenEdit(guest)}
                            className="p-1.5 rounded hover:bg-[#FAF2F4] text-[#72686A] hover:text-[#722438] transition-colors cursor-pointer"
                            title="Edit Guest"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            id={`delete-guest-btn-${guestId}`}
                            onClick={() => setDeletingGuestId(guestId)}
                            className="p-1.5 rounded hover:bg-[#FDF2F4] text-[#72686A] hover:text-[#722438] transition-colors cursor-pointer"
                            title="Delete Guest"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════════════════════════
          MODAL 1: ADD / EDIT GUEST MODAL
         ══════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-[#EAE3DB] rounded-2xl shadow-xl max-w-lg w-full p-6 relative overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-[#F5EFEB]">
                <div>
                  <h3 className="font-cinzel text-base font-bold text-[#2D2426]">
                    {editingGuest ? 'Edit Guest Invitation' : 'Add New Guest to Ledger'}
                  </h3>
                  <p className="text-xs text-[#72686A]">
                    {editingGuest ? 'Update RSVP status, family side & dietary preferences' : 'Enter guest information, side affiliation & accommodations'}
                  </p>
                </div>
                <button
                  id="close-guest-modal-btn"
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-1 rounded-lg text-[#72686A] hover:bg-[#FAF8F5] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmitGuest} className="space-y-3.5 mt-4 text-xs">
                {/* Guest Name */}
                <div>
                  <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                    Guest Full Name *
                  </label>
                  <input
                    id="guest-name-input"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Maharani Gayatri Devi"
                    className="w-full px-3 py-2 rounded-lg border border-[#EAE3DB] focus:outline-none focus:border-[#722438] bg-[#FAF8F5]"
                  />
                </div>

                {/* Family Side & RSVP */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                      Family / Side Group *
                    </label>
                    <select
                      id="guest-side-select"
                      value={formData.side}
                      onChange={(e) => setFormData({ ...formData, side: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#EAE3DB] focus:outline-none focus:border-[#722438] bg-[#FAF8F5]"
                    >
                      {SIDE_OPTIONS.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                      RSVP Status *
                    </label>
                    <select
                      id="guest-rsvp-select"
                      value={formData.rsvp}
                      onChange={(e) => setFormData({ ...formData, rsvp: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#EAE3DB] focus:outline-none focus:border-[#722438] bg-[#FAF8F5]"
                    >
                      {RSVP_OPTIONS.map(r => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Email & Phone */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                      Email Address
                    </label>
                    <input
                      id="guest-email-input"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="e.g. guest@example.com"
                      className="w-full px-3 py-2 rounded-lg border border-[#EAE3DB] focus:outline-none focus:border-[#722438] bg-[#FAF8F5]"
                    />
                  </div>

                  <div>
                    <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                      Phone / Mobile
                    </label>
                    <input
                      id="guest-phone-input"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="e.g. +91 98200 12345"
                      className="w-full px-3 py-2 rounded-lg border border-[#EAE3DB] focus:outline-none focus:border-[#722438] bg-[#FAF8F5]"
                    />
                  </div>
                </div>

                {/* Meal Preference & Accommodation */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                      Meal Preference *
                    </label>
                    <select
                      id="guest-meal-select"
                      value={formData.mealPreference}
                      onChange={(e) => setFormData({ ...formData, mealPreference: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#EAE3DB] focus:outline-none focus:border-[#722438] bg-[#FAF8F5]"
                    >
                      {MEAL_OPTIONS.map(m => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                      Accommodation *
                    </label>
                    <select
                      id="guest-accommodation-select"
                      value={formData.accommodation}
                      onChange={(e) => setFormData({ ...formData, accommodation: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#EAE3DB] focus:outline-none focus:border-[#722438] bg-[#FAF8F5]"
                    >
                      {ACCOMMODATION_OPTIONS.map(a => (
                        <option key={a} value={a}>{a}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Plus-Ones & Table Seating */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                      Plus-Ones Count
                    </label>
                    <input
                      id="guest-plus-ones-input"
                      type="number"
                      min="0"
                      max="10"
                      value={formData.plusOnes}
                      onChange={(e) => setFormData({ ...formData, plusOnes: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#EAE3DB] focus:outline-none focus:border-[#722438] bg-[#FAF8F5]"
                    />
                  </div>

                  <div>
                    <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                      Table / Seating Zone
                    </label>
                    <input
                      id="guest-table-input"
                      type="text"
                      value={formData.tableNumber}
                      onChange={(e) => setFormData({ ...formData, tableNumber: e.target.value })}
                      placeholder="e.g. Table 1 (Family Elders)"
                      className="w-full px-3 py-2 rounded-lg border border-[#EAE3DB] focus:outline-none focus:border-[#722438] bg-[#FAF8F5]"
                    />
                  </div>
                </div>

                {/* Relationship / Notes */}
                <div>
                  <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                    Relationship / Special Notes
                  </label>
                  <textarea
                    id="guest-notes-input"
                    rows="2"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="e.g. High mobility assistance needed; elder seating near dais."
                    className="w-full px-3 py-2 rounded-lg border border-[#EAE3DB] focus:outline-none focus:border-[#722438] bg-[#FAF8F5]"
                  />
                </div>

                {/* Form Actions */}
                <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#F5EFEB]">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2 rounded-lg border border-[#EAE3DB] text-[#72686A] hover:bg-[#FAF8F5] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    id="submit-guest-btn"
                    type="submit"
                    disabled={actionLoading}
                    className="px-5 py-2 rounded-lg bg-[#722438] text-white hover:bg-[#581C2B] transition-colors font-cinzel font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    {actionLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                    <span>{editingGuest ? 'Update Invitation' : 'Save Invitation'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════════════════
          MODAL 2: DELETE GUEST CONFIRMATION
         ══════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {deletingGuestId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-[#EAE3DB] rounded-2xl shadow-xl max-w-sm w-full p-6 text-center"
            >
              <div className="w-12 h-12 rounded-full bg-[#FDF2F4] text-[#722438] flex items-center justify-center mx-auto mb-3">
                <Trash2 className="w-6 h-6" />
              </div>
              <h4 className="font-cinzel text-base font-bold text-[#2D2426]">
                Remove Guest Invitation?
              </h4>
              <p className="text-xs text-[#72686A] mt-1 mb-5">
                Are you sure you want to remove this guest from your wedding registry? This will immediately recalculate seating and catering headcounts.
              </p>
              <div className="flex items-center justify-center gap-2.5">
                <button
                  id="cancel-delete-guest-btn"
                  onClick={() => setDeletingGuestId(null)}
                  className="px-4 py-2 rounded-lg border border-[#EAE3DB] text-[#72686A] text-xs hover:bg-[#FAF8F5] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="confirm-delete-guest-btn"
                  onClick={() => handleDeleteGuest(deletingGuestId)}
                  disabled={actionLoading}
                  className="px-4 py-2 rounded-lg bg-[#722438] text-white text-xs font-cinzel font-semibold hover:bg-[#581C2B] transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  {actionLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Delete Guest</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
