import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart, Sparkles, Calendar, DollarSign, Users, Award, Compass,
  MapPin, Clock, CheckCircle, Plus, Trash2, X, RefreshCw, LogOut,
  ChevronRight, Play, Edit3, Save, Shield
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import VisualAiCard from './VisualAiCard';
import WeddingConciergeModal from './WeddingConciergeModal';

export default function CouplePlanningSuite({ isOpen, onClose }) {
  const { currentUser, logout, weddingProfile, setWeddingProfile } = useAuth();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'ai' | 'rituals' | 'vendors' | 'budget' | 'guests' | 'timeline' | 'destinations' | 'concierge'
  
  // Modals & sub-states
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [selectedAiSystem, setSelectedAiSystem] = useState(null); // { key, title, data }
  const [aiRunningKey, setAiRunningKey] = useState(null);

  // Data states
  const [profile, setProfile] = useState(weddingProfile || null);
  const [rituals, setRituals] = useState([]);
  const [ritualCultureFilter, setRitualCultureFilter] = useState('All');
  const [vendors, setVendors] = useState([]);
  const [vendorCategoryFilter, setVendorCategoryFilter] = useState('All');
  const [budgetData, setBudgetData] = useState(null);
  const [guests, setGuests] = useState([]);
  const [guestStats, setGuestStats] = useState(null);
  const [timelineEvents, setTimelineEvents] = useState([]);
  const [destinations, setDestinations] = useState([]);

  // Forms
  const [newExpenseTitle, setNewExpenseTitle] = useState('');
  const [newExpenseAmount, setNewExpenseAmount] = useState('');
  const [newExpenseCategory, setNewExpenseCategory] = useState('Venue');
  const [newGuestName, setNewGuestName] = useState('');
  const [newGuestSide, setNewGuestSide] = useState('Bride Side');
  const [newGuestMeal, setNewGuestMeal] = useState('Vegetarian');

  // Load all couple data on mount
  useEffect(() => {
    if (isOpen) {
      loadAllData();
    }
  }, [isOpen]);

  const loadAllData = async () => {
    try {
      const [profRes, ritRes, venRes, budRes, gstRes, statsRes, timeRes, destRes] = await Promise.all([
        api.wedding.getProfile().catch(() => ({ data: {} })),
        api.rituals.getAll().catch(() => ({ data: { rituals: [] } })),
        api.vendors.getAll().catch(() => ({ data: { vendors: [] } })),
        api.budget.get().catch(() => ({ data: { budget: {} } })),
        api.guests.getAll().catch(() => ({ data: { guests: [] } })),
        api.guests.getStats().catch(() => ({ data: { stats: {} } })),
        api.timeline.get().catch(() => ({ data: { timeline: [] } })),
        api.destinations.getAll().catch(() => ({ data: { destinations: [] } }))
      ]);

      if (profRes.data?.profile) setProfile(profRes.data.profile);
      if (ritRes.data?.rituals) setRituals(ritRes.data.rituals);
      if (venRes.data?.vendors) setVendors(venRes.data.vendors);
      if (budRes.data?.budget) setBudgetData(budRes.data.budget);
      if (gstRes.data?.guests) setGuests(gstRes.data.guests);
      if (statsRes.data?.stats) setGuestStats(statsRes.data.stats);
      if (timeRes.data?.timeline) setTimelineEvents(timeRes.data.timeline);
      if (destRes.data?.destinations) setDestinations(destRes.data.destinations);
    } catch (e) {
      console.warn('Error loading couple planning data:', e);
    }
  };

  // 6 AI Systems Definitions
  const AI_SYSTEMS = [
    {
      key: 'culturalFusion',
      title: 'AI Cultural Fusion Engine',
      category: 'Tradition Harmony',
      desc: 'Blends dual cultural vows, balances ceremonial prominence 50/50, and creates a dual-culture banquet strategy.',
      action: () => api.ai.culturalFusion({})
    },
    {
      key: 'ritualIntelligence',
      title: 'AI Ritual Intelligence System',
      category: 'Sacred Muhurtham',
      desc: 'Calculates auspicious Shubh Muhurtham windows, schedules sacred fire ventilation, and harmonizes dual priests.',
      action: () => api.ai.ritualIntelligence({})
    },
    {
      key: 'familyHarmony',
      title: 'AI Family Harmony System',
      category: 'Diplomacy & Seating',
      desc: 'Designs diplomatic amphitheatre seating, elder honoring rituals, and segregated pure-veg/Jain dining lines.',
      action: () => api.ai.familyHarmony({})
    },
    {
      key: 'vendorIntelligence',
      title: 'AI Smart Vendor Intelligence',
      category: 'Atelier Matching',
      desc: 'Scores fine-art photographers, banquet caterers, and decorators on cross-cultural fluency and punctuality SLAs.',
      action: () => api.ai.vendorIntelligence({})
    },
    {
      key: 'budgetOptimizer',
      title: 'AI Budget & Timeline Optimizer',
      category: 'Fiscal Strategy',
      desc: 'Identifies production synergies across multi-day events, projecting up to ₹12,50,000 in venue and crew savings.',
      action: () => api.ai.budgetOptimizer({})
    },
    {
      key: 'digitalWeddingTwin',
      title: 'AI Digital Wedding Twin',
      category: 'Logistical Simulation',
      desc: 'Executes 1,000 Monte Carlo weekend simulations auditing transit buffers, weather, and vendor queues.',
      action: () => api.ai.digitalWeddingTwin({})
    }
  ];

  const handleRunAi = async (sys) => {
    setAiRunningKey(sys.key);
    try {
      const res = await sys.action();
      if (res.data?.success) {
        setSelectedAiSystem({
          key: sys.key,
          title: sys.title,
          data: res.data.result
        });
      }
    } catch (e) {
      console.warn('AI run error:', e);
    } finally {
      setAiRunningKey(null);
    }
  };

  // Budget expense creation
  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!newExpenseTitle || !newExpenseAmount) return;
    try {
      const res = await api.budget.addExpense({
        title: newExpenseTitle,
        plannedAmount: Number(newExpenseAmount),
        category: newExpenseCategory,
        paid: false
      });
      if (res.data.success) {
        setBudgetData(prev => ({
          ...prev,
          expenses: [...(prev?.expenses || []), res.data.expense],
          totalPlanned: (prev?.totalPlanned || 0) + Number(newExpenseAmount)
        }));
        setNewExpenseTitle('');
        setNewExpenseAmount('');
      }
    } catch (err) {
      console.warn('Expense add error:', err);
    }
  };

  // Guest creation
  const handleAddGuest = async (e) => {
    e.preventDefault();
    if (!newGuestName.trim()) return;
    try {
      const res = await api.guests.add({
        name: newGuestName.trim(),
        side: newGuestSide,
        mealPreference: newGuestMeal,
        rsvp: 'Pending'
      });
      if (res.data.success) {
        setGuests(prev => [...prev, res.data.guest]);
        setNewGuestName('');
      }
    } catch (err) {
      console.warn('Guest add error:', err);
    }
  };

  // Toggle ritual selection
  const handleToggleRitual = async (ritualName) => {
    const isSelected = profile?.selectedRituals?.includes(ritualName);
    try {
      if (isSelected) {
        await api.rituals.removeRitual(ritualName);
        setProfile(prev => ({
          ...prev,
          selectedRituals: (prev?.selectedRituals || []).filter(r => r !== ritualName)
        }));
      } else {
        await api.rituals.selectRitual(ritualName);
        setProfile(prev => ({
          ...prev,
          selectedRituals: [...(prev?.selectedRituals || []), ritualName]
        }));
      }
    } catch (err) {
      console.warn('Ritual toggle error:', err);
    }
  };

  if (!isOpen) return null;

  const coupleTitle = profile
    ? `${profile.partner1Name} & ${profile.partner2Name}`
    : 'Aria Davar & Kabir Oberoi';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[99998] flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-hidden">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/85 backdrop-blur-md"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 15 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-6xl h-[92vh] bg-[#140205] border border-gold/40 shadow-[0_25px_80px_rgba(0,0,0,0.95)] rounded-[3px] flex flex-col z-10 overflow-hidden text-ivory"
        >
          {/* Top Gold Shimmer Border */}
          <span className="gold-line-full absolute top-0 left-0" />

          {/* Header Bar */}
          <div className="p-5 md:px-8 border-b border-gold/20 bg-gradient-to-r from-maroon/50 via-maroon-black/70 to-maroon/50 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full border border-gold flex items-center justify-center text-gold bg-gold/10 shadow-[0_0_15px_rgba(212,175,55,0.2)]">
                <Heart className="w-5 h-5 fill-gold/15" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-cinzel text-base md:text-lg font-bold text-ivory tracking-wide">
                    {coupleTitle}
                  </h2>
                  <span className="text-[8.5px] font-mono px-2 py-0.5 rounded-[1px] bg-gold/15 text-gold border border-gold/30 uppercase tracking-widest">
                    {profile?.weddingType || 'Fusion'} Celebration
                  </span>
                </div>
                <p className="text-xs font-cormorant italic text-champagne/75 tracking-wider">
                  {profile?.partner1Community || 'Parsi'} × {profile?.partner2Community || 'Punjabi'} · Udaipur, Rajasthan
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Concierge Shortcut Button */}
              <button
                onClick={() => setConciergeOpen(true)}
                className="px-3.5 py-1.5 border border-gold/60 bg-gradient-to-r from-gold via-gold to-gold-light text-maroon-black font-cinzel text-[9.5px] font-bold tracking-widest uppercase rounded-[1px] shadow-sm hover:brightness-110 flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Wedding Concierge</span>
              </button>

              <button
                onClick={logout}
                className="px-3 py-1.5 border border-gold/30 hover:border-red-400 text-champagne/70 hover:text-red-300 text-[9px] font-cinzel tracking-widest uppercase rounded-[1px] flex items-center gap-1 cursor-pointer transition-colors"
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

          {/* 9 Modules Navigation Bar */}
          <div className="flex border-b border-gold/15 bg-maroon-black/80 px-4 md:px-8 overflow-x-auto text-[9.5px] font-cinzel tracking-[0.16em] uppercase no-scrollbar">
            {[
              { id: 'overview', label: 'My Wedding', icon: Heart },
              { id: 'ai', label: 'AI Planner (6 Systems)', icon: Sparkles },
              { id: 'rituals', label: 'Rituals & Fusion', icon: Clock },
              { id: 'vendors', label: 'Vendors', icon: Award },
              { id: 'budget', label: 'Budget Ledger', icon: DollarSign },
              { id: 'guests', label: 'Guests & RSVP', icon: Users },
              { id: 'timeline', label: 'Timeline', icon: Calendar },
              { id: 'destinations', label: 'Destinations', icon: MapPin },
            ].map(tab => {
              const IconComp = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSelectedAiSystem(null);
                  }}
                  className={`flex items-center gap-2 px-4 py-3 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'border-gold text-gold font-bold bg-gold/10'
                      : 'border-transparent text-champagne/60 hover:text-champagne/90 hover:bg-white/5'
                  }`}
                >
                  <IconComp className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Main Body Content */}
          <div className="flex-1 overflow-y-auto p-5 md:p-8 space-y-6">

            {/* ── 1. MY WEDDING OVERVIEW TAB ── */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Hero Summary Card */}
                <div className="luxury-glass-card luxury-glass-card-inset p-6 md:p-8 rounded-[2px] relative overflow-hidden">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    <div className="md:col-span-8 space-y-2.5">
                      <span className="editorial-overline text-gold">Curated Atelier Profile</span>
                      <h3 className="font-cinzel text-2xl md:text-3xl font-bold text-ivory">
                        {coupleTitle}
                      </h3>
                      <p className="editorial-pullquote text-base text-champagne/85 leading-relaxed">
                        A harmonious celebration uniting {profile?.partner1Community || 'Parsi'} Zoroastrian heritage and {profile?.partner2Community || 'Punjabi'} Sikh ancestral traditions under the skies of Udaipur.
                      </p>
                      <div className="flex flex-wrap gap-2 pt-2">
                        <span className="px-3 py-1 bg-gold/15 border border-gold/30 rounded-[1px] text-[9px] font-mono text-gold">
                          Date: {profile?.weddingDate || '2026-11-28'}
                        </span>
                        <span className="px-3 py-1 bg-gold/15 border border-gold/30 rounded-[1px] text-[9px] font-mono text-gold">
                          Venue: {profile?.venueType || 'Heritage Palace'}
                        </span>
                        <span className="px-3 py-1 bg-gold/15 border border-gold/30 rounded-[1px] text-[9px] font-mono text-gold">
                          Palette: {profile?.preferences?.colorPalette || 'Ivory, Gold, Wine'}
                        </span>
                      </div>
                    </div>

                    <div className="md:col-span-4 bg-maroon-black/60 p-5 border border-gold/25 rounded-[2px] space-y-2 text-right">
                      <span className="text-[9px] uppercase tracking-wider text-champagne/60 block">Planned Capital</span>
                      <span className="font-cinzel text-2xl font-bold text-gold block">
                        ₹{(budgetData?.totalBudget || 15000000).toLocaleString('en-IN')}
                      </span>
                      <span className="text-[10px] text-emerald-400 block">
                        Remaining: ₹{(budgetData?.remainingBudget || 420000).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quick Access Tiles */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div
                    onClick={() => setActiveTab('ai')}
                    className="p-5 border border-gold/20 hover:border-gold rounded-[2px] bg-maroon/20 hover:bg-gold/5 transition-all cursor-pointer group"
                  >
                    <Sparkles className="w-5 h-5 text-gold mb-2 group-hover:scale-110 transition-transform" />
                    <h4 className="font-cinzel text-sm font-bold text-ivory mb-1">6 Cognitive Systems</h4>
                    <p className="text-xs text-champagne/70 leading-relaxed">
                      Run dual-ceremony protocol, auspicious muhurtham, and Monte Carlo twin simulations.
                    </p>
                  </div>

                  <div
                    onClick={() => setActiveTab('budget')}
                    className="p-5 border border-gold/20 hover:border-gold rounded-[2px] bg-maroon/20 hover:bg-gold/5 transition-all cursor-pointer group"
                  >
                    <DollarSign className="w-5 h-5 text-gold mb-2 group-hover:scale-110 transition-transform" />
                    <h4 className="font-cinzel text-sm font-bold text-ivory mb-1">Budget Ledger</h4>
                    <p className="text-xs text-champagne/70 leading-relaxed">
                      Track planned vs actual expenses across Venue, Catering, Decor, and Photography.
                    </p>
                  </div>

                  <div
                    onClick={() => setConciergeOpen(true)}
                    className="p-5 border border-gold/20 hover:border-gold rounded-[2px] bg-maroon/20 hover:bg-gold/5 transition-all cursor-pointer group"
                  >
                    <Heart className="w-5 h-5 text-gold mb-2 group-hover:scale-110 transition-transform" />
                    <h4 className="font-cinzel text-sm font-bold text-ivory mb-1">Personal Concierge</h4>
                    <p className="text-xs text-champagne/70 leading-relaxed">
                      Consult your AI assistant on sacred fire etiquette, bilingual invitations, and seating diplomacy.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ── 2. AI SYSTEMS (6 COGNITIVE SYSTEMS) TAB ── */}
            {activeTab === 'ai' && (
              <div className="space-y-6">
                {!selectedAiSystem ? (
                  <>
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="editorial-overline text-gold">Proprietary Cognitive Architecture</span>
                        <h3 className="font-cinzel text-lg font-bold text-ivory">6 Cognitive Heritage Systems</h3>
                      </div>
                      <span className="text-[9px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-2.5 py-0.5 rounded-[1px]">
                        ZERO RAW JSON · VISUAL REPORTS
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {AI_SYSTEMS.map((sys) => {
                        const isRunning = aiRunningKey === sys.key;
                        return (
                          <div
                            key={sys.key}
                            className="luxury-glass-card p-5 rounded-[2px] border border-gold/20 hover:border-gold transition-all duration-300 flex flex-col justify-between group"
                          >
                            <div>
                              <div className="flex items-center justify-between mb-2.5">
                                <span className="text-[8px] font-mono px-2 py-0.5 bg-gold/15 text-gold border border-gold/30 rounded-[1px] uppercase tracking-wider">
                                  {sys.category}
                                </span>
                              </div>
                              <h4 className="font-cinzel text-sm font-bold text-ivory mb-1.5 group-hover:text-gold transition-colors">
                                {sys.title}
                              </h4>
                              <p className="editorial-body text-xs text-champagne/75 leading-relaxed mb-4">
                                {sys.desc}
                              </p>
                            </div>

                            <button
                              onClick={() => handleRunAi(sys)}
                              disabled={isRunning}
                              className="w-full py-2.5 px-4 border border-gold/50 bg-maroon/30 hover:bg-gold hover:text-maroon-black text-gold font-cinzel text-[9px] font-bold tracking-[0.2em] uppercase rounded-[1px] flex items-center justify-center gap-2 transition-all cursor-pointer"
                            >
                              {isRunning ? (
                                <>
                                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                  <span>Generating Your Plan...</span>
                                </>
                              ) : (
                                <>
                                  <Play className="w-3 h-3 fill-current" />
                                  <span>Generate My Plan ✦</span>
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-gold/15 pb-3">
                      <div>
                        <span className="text-[9px] font-mono uppercase tracking-widest text-emerald-400">
                          ● Intelligence Report Generated
                        </span>
                        <h3 className="font-cinzel text-lg font-bold text-ivory mt-0.5">
                          {selectedAiSystem.title}
                        </h3>
                      </div>
                      <button
                        onClick={() => setSelectedAiSystem(null)}
                        className="text-xs text-champagne/60 hover:text-gold font-cinzel uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                      >
                        ← Back to 6 Systems
                      </button>
                    </div>

                    {/* Human-Readable Visual Report */}
                    <VisualAiCard
                      systemKey={selectedAiSystem.key}
                      data={selectedAiSystem.data}
                      onClose={() => setSelectedAiSystem(null)}
                    />
                  </div>
                )}
              </div>
            )}

            {/* ── 3. RITUALS TAB ── */}
            {activeTab === 'rituals' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="editorial-overline text-gold">Ancestral Heritage Knowledge</span>
                    <h3 className="font-cinzel text-base font-bold text-ivory">Sacred Rituals Catalog</h3>
                  </div>

                  {/* Culture filter pills */}
                  <div className="flex flex-wrap gap-1.5 text-[9px] font-cinzel tracking-wider uppercase">
                    {['All', 'Parsi', 'Punjabi', 'Tamil', 'Gujarati', 'Bengali', 'Muslim'].map(c => (
                      <button
                        key={c}
                        onClick={() => setRitualCultureFilter(c)}
                        className={`px-3 py-1 rounded-[1px] border cursor-pointer transition-colors ${
                          ritualCultureFilter === c
                            ? 'border-gold bg-gold text-maroon-black font-bold'
                            : 'border-gold/20 text-champagne/60 hover:border-gold/50'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {rituals
                    .filter(r => ritualCultureFilter === 'All' || r.culture === ritualCultureFilter)
                    .map((ritual, idx) => {
                      const isSelected = profile?.selectedRituals?.includes(ritual.name);
                      return (
                        <div
                          key={idx}
                          className="p-4 border border-gold/20 rounded-[2px] bg-maroon/20 space-y-2 flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="text-[8px] font-mono px-2 py-0.2 bg-gold/15 text-gold border border-gold/30 rounded-[1px] uppercase">
                                {ritual.culture} · {ritual.phase}
                              </span>
                              <span className="text-[9px] font-mono text-champagne/60">
                                {ritual.duration}
                              </span>
                            </div>
                            <h4 className="font-cinzel text-sm font-bold text-ivory mt-2 mb-1">
                              {ritual.name}
                            </h4>
                            <p className="text-xs text-champagne/75 leading-relaxed">
                              {ritual.description}
                            </p>
                          </div>

                          <div className="pt-2 flex items-center justify-between border-t border-gold/10">
                            <span className="text-[9px] text-champagne/50">
                              Auspicious: {ritual.auspiciousTime}
                            </span>
                            <button
                              onClick={() => handleToggleRitual(ritual.name)}
                              className={`text-[8.5px] font-cinzel tracking-widest uppercase px-2.5 py-1 rounded-[1px] border cursor-pointer transition-colors ${
                                isSelected
                                  ? 'border-emerald-500/50 bg-emerald-950/60 text-emerald-300'
                                  : 'border-gold/40 hover:border-gold text-gold'
                              }`}
                            >
                              {isSelected ? '✓ Included In Plan' : '+ Include In Wedding'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* ── 4. VENDORS TAB ── */}
            {activeTab === 'vendors' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="editorial-overline text-gold">Curated Wedding Atelier</span>
                    <h3 className="font-cinzel text-base font-bold text-ivory">Verified Master Vendors</h3>
                  </div>

                  {/* Category filters */}
                  <div className="flex flex-wrap gap-1.5 text-[9px] font-cinzel tracking-wider uppercase">
                    {['All', 'Venue', 'Catering', 'Photography', 'Decoration', 'Makeup', 'Music'].map(cat => (
                      <button
                        key={cat}
                        onClick={() => setVendorCategoryFilter(cat)}
                        className={`px-3 py-1 rounded-[1px] border cursor-pointer transition-colors ${
                          vendorCategoryFilter === cat
                            ? 'border-gold bg-gold text-maroon-black font-bold'
                            : 'border-gold/20 text-champagne/60 hover:border-gold/50'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {vendors
                    .filter(v => vendorCategoryFilter === 'All' || v.category === vendorCategoryFilter)
                    .map((v, i) => (
                      <div key={i} className="p-4 border border-gold/20 rounded-[2px] bg-maroon/20 space-y-2 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-[8px] font-mono px-2 py-0.2 bg-gold/15 text-gold border border-gold/30 rounded-[1px] uppercase">
                              {v.category}
                            </span>
                            <span className="text-[10px] text-amber-400 font-bold">
                              ★ {v.rating} ({v.reviewsCount} reviews)
                            </span>
                          </div>

                          <h4 className="font-cinzel text-sm font-bold text-ivory mt-2">{v.name}</h4>
                          <p className="text-[11px] text-champagne/60 font-mono">{v.location}</p>
                          <p className="text-xs text-champagne/75 leading-relaxed mt-1">{v.description}</p>
                        </div>

                        <div className="pt-2 flex items-center justify-between border-t border-gold/10 text-xs">
                          <span className="font-cinzel text-gold font-bold text-xs">{v.price}</span>
                          <span className="text-[9px] text-emerald-400 font-mono">
                            Fluency: {v.crossCulturalExpertise}/10
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* ── 5. BUDGET TAB ── */}
            {activeTab === 'budget' && (
              <div className="space-y-6">
                <div className="border border-gold/30 p-5 rounded-[2px] bg-maroon/20 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <span className="editorial-overline text-gold">Capital Allocation</span>
                    <h3 className="font-cinzel text-2xl font-bold text-gold">
                      ₹{(budgetData?.totalBudget || 15000000).toLocaleString('en-IN')}
                    </h3>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] uppercase text-champagne/60 block">Remaining Capital</span>
                    <span className="font-cinzel text-lg font-bold text-emerald-400">
                      ₹{(budgetData?.remainingBudget || 420000).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Add Expense Form */}
                <form onSubmit={handleAddExpense} className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-maroon-black/60 p-4 border border-gold/15 rounded-[2px]">
                  <input
                    type="text"
                    required
                    placeholder="Expense item (e.g. Sangeet Fireworks)"
                    value={newExpenseTitle}
                    onChange={e => setNewExpenseTitle(e.target.value)}
                    className="luxury-input text-xs sm:col-span-2"
                  />
                  <input
                    type="number"
                    required
                    placeholder="Planned Amount (₹)"
                    value={newExpenseAmount}
                    onChange={e => setNewExpenseAmount(e.target.value)}
                    className="luxury-input text-xs"
                  />
                  <button
                    type="submit"
                    className="border border-gold bg-gold text-maroon-black font-cinzel text-[9px] font-bold tracking-widest uppercase rounded-[1px] hover:brightness-110 cursor-pointer"
                  >
                    + Add Expense
                  </button>
                </form>

                {/* Expenses Table */}
                <div className="overflow-x-auto border border-gold/15 rounded-[2px]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-maroon-black/80 font-cinzel text-[9px] text-gold uppercase tracking-wider border-b border-gold/15">
                      <tr>
                        <th className="p-3">Title</th>
                        <th className="p-3">Category</th>
                        <th className="p-3">Planned</th>
                        <th className="p-3">Actual</th>
                        <th className="p-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gold/10">
                      {(budgetData?.expenses || []).map((exp, idx) => (
                        <tr key={idx} className="hover:bg-white/5">
                          <td className="p-3 font-medium text-ivory">{exp.title}</td>
                          <td className="p-3 text-champagne/60 font-mono text-[10px]">{exp.category}</td>
                          <td className="p-3 text-gold">₹{(exp.plannedAmount || 0).toLocaleString('en-IN')}</td>
                          <td className="p-3 text-champagne/80">₹{(exp.actualAmount || 0).toLocaleString('en-IN')}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 text-[8px] font-mono rounded-[1px] ${
                              exp.paid ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30' : 'bg-amber-950 text-amber-400 border border-amber-500/30'
                            }`}>
                              {exp.paid ? 'PAID' : 'PENDING'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ── 6. GUESTS & RSVP TAB ── */}
            {activeTab === 'guests' && (
              <div className="space-y-6">
                {/* Stats */}
                {guestStats && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 border border-gold/15 rounded-[2px] bg-maroon/20">
                      <span className="text-[8px] font-mono uppercase text-champagne/50">Total Invitations</span>
                      <span className="font-cinzel text-xl font-bold text-ivory block mt-1">{guestStats.totalInvitations}</span>
                    </div>
                    <div className="p-3 border border-gold/15 rounded-[2px] bg-maroon/20">
                      <span className="text-[8px] font-mono uppercase text-emerald-400">Attending</span>
                      <span className="font-cinzel text-xl font-bold text-emerald-400 block mt-1">{guestStats.rsvp?.Attending || 0}</span>
                    </div>
                    <div className="p-3 border border-gold/15 rounded-[2px] bg-maroon/20">
                      <span className="text-[8px] font-mono uppercase text-amber-400">Pending</span>
                      <span className="font-cinzel text-xl font-bold text-amber-400 block mt-1">{guestStats.rsvp?.Pending || 0}</span>
                    </div>
                    <div className="p-3 border border-gold/15 rounded-[2px] bg-maroon/20">
                      <span className="text-[8px] font-mono uppercase text-gold">Est. Headcount</span>
                      <span className="font-cinzel text-xl font-bold text-gold block mt-1">{guestStats.estimatedHeadcount || 0}</span>
                    </div>
                  </div>
                )}

                {/* Add Guest Form */}
                <form onSubmit={handleAddGuest} className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-maroon-black/60 p-4 border border-gold/15 rounded-[2px]">
                  <input
                    type="text"
                    required
                    placeholder="Guest name (e.g. Zubin Petit)"
                    value={newGuestName}
                    onChange={e => setNewGuestName(e.target.value)}
                    className="luxury-input text-xs"
                  />
                  <select
                    value={newGuestSide}
                    onChange={e => setNewGuestSide(e.target.value)}
                    className="luxury-select text-xs"
                  >
                    <option value="Bride Side">Bride Side</option>
                    <option value="Groom Side">Groom Side</option>
                    <option value="Joint">Joint Family</option>
                  </select>
                  <select
                    value={newGuestMeal}
                    onChange={e => setNewGuestMeal(e.target.value)}
                    className="luxury-select text-xs"
                  >
                    <option value="Vegetarian">Vegetarian</option>
                    <option value="Non-Veg">Non-Veg</option>
                    <option value="Jain">Jain Pure Veg</option>
                    <option value="Vegan">Vegan</option>
                  </select>
                  <button
                    type="submit"
                    className="border border-gold bg-gold text-maroon-black font-cinzel text-[9px] font-bold tracking-widest uppercase rounded-[1px] hover:brightness-110 cursor-pointer"
                  >
                    + Invite Guest
                  </button>
                </form>

                {/* Guest List */}
                <div className="overflow-x-auto border border-gold/15 rounded-[2px]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-maroon-black/80 font-cinzel text-[9px] text-gold uppercase tracking-wider border-b border-gold/15">
                      <tr>
                        <th className="p-3">Guest Name</th>
                        <th className="p-3">Allegiance</th>
                        <th className="p-3">Meal</th>
                        <th className="p-3">Seating</th>
                        <th className="p-3">RSVP</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gold/10">
                      {guests.map((g, idx) => (
                        <tr key={idx} className="hover:bg-white/5">
                          <td className="p-3 font-medium text-ivory">{g.name}</td>
                          <td className="p-3 text-champagne/70">{g.side}</td>
                          <td className="p-3 text-champagne/60 text-[10px] font-mono">{g.mealPreference}</td>
                          <td className="p-3 text-champagne/60 text-[10px] font-mono">{g.tableNumber || 'Table 1'}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 text-[8px] font-mono rounded-[1px] ${
                              g.rsvp === 'Attending' ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30' : 'bg-amber-950 text-amber-400 border border-amber-500/30'
                            }`}>
                              {g.rsvp}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ── 7. TIMELINE TAB ── */}
            {activeTab === 'timeline' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="editorial-overline text-gold">Sequential Itinerary</span>
                    <h3 className="font-cinzel text-base font-bold text-ivory">Royal Wedding Schedule</h3>
                  </div>
                  <button
                    onClick={async () => {
                      const res = await api.timeline.generate({
                        partner1Community: profile?.partner1Community || 'Parsi',
                        partner2Community: profile?.partner2Community || 'Punjabi',
                        weddingDate: profile?.weddingDate || '2026-11-28'
                      });
                      if (res.data.success) setTimelineEvents(res.data.timeline);
                    }}
                    className="border border-gold/40 hover:border-gold px-3 py-1.5 text-[8.5px] font-cinzel text-gold tracking-widest uppercase rounded-[1px] cursor-pointer"
                  >
                    Auto-Generate 2-Day Schedule ✦
                  </button>
                </div>

                <div className="space-y-3">
                  {timelineEvents.map((evt, idx) => (
                    <div key={idx} className="p-4 border border-gold/15 rounded-[2px] bg-maroon/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[8px] font-mono px-2 py-0.2 bg-gold/15 text-gold border border-gold/30 rounded-[1px] uppercase">
                            {evt.day} · {evt.startTime} - {evt.endTime}
                          </span>
                          <span className="text-[9px] text-champagne/50 font-mono">
                            {evt.venue}
                          </span>
                        </div>
                        <h4 className="font-cinzel text-sm font-bold text-ivory">{evt.title}</h4>
                        <p className="text-xs text-champagne/70 leading-relaxed max-w-xl">{evt.description}</p>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <span className="text-[8px] font-mono text-champagne/50 uppercase block">Attire Guide</span>
                        <span className="text-xs text-gold font-cormorant italic">{evt.attire}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── 8. DESTINATIONS TAB ── */}
            {activeTab === 'destinations' && (
              <div className="space-y-6">
                <div>
                  <span className="editorial-overline text-gold">Heritage Royal Palaces</span>
                  <h3 className="font-cinzel text-base font-bold text-ivory">Destinations Portfolio</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {destinations.map((dest, i) => (
                    <div key={i} className="border border-gold/20 rounded-[2px] bg-maroon/20 p-5 space-y-3 flex flex-col justify-between">
                      <div>
                        <span className="text-[8px] font-mono uppercase tracking-widest px-2 py-0.5 bg-gold/15 text-gold border border-gold/30 rounded-[1px]">
                          {dest.location}
                        </span>
                        <h4 className="font-cinzel text-base font-bold text-ivory mt-2">{dest.name}</h4>
                        <p className="text-xs text-champagne/75 leading-relaxed mt-1">{dest.description}</p>
                      </div>

                      <div className="pt-3 border-t border-gold/10 flex items-center justify-between text-xs">
                        <span className="font-cinzel text-gold font-bold">{dest.cost}</span>
                        <span className="text-[10px] font-mono text-champagne/60">{dest.capacity}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </motion.div>
      </div>

      {/* ── Personal AI Wedding Concierge Modal ── */}
      <WeddingConciergeModal
        coupleName={coupleTitle}
        weddingProfile={profile}
        isOpen={conciergeOpen}
        onClose={() => setConciergeOpen(false)}
      />
    </AnimatePresence>
  );
}
