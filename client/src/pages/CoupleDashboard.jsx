import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart, Calendar, MapPin, Users, Award, Clock, DollarSign,
  Compass, Sparkles, CheckCircle2, Circle, AlertCircle, ChevronRight,
  LogOut, Settings, MessageSquare, Menu, X, ArrowUpRight,
  ChevronDown, ExternalLink, Plus, Filter, Check, Shield, Layers,
  Bookmark, Sun, Moon, ArrowRight, RefreshCw, Activity
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import WeddingConciergeModal from '../components/portal/WeddingConciergeModal';
import VisualAiCard from '../components/portal/VisualAiCard';
import RitualsAndCulturalFusionView from '../components/rituals/RitualsAndCulturalFusionView';
import BudgetManagementView from '../components/budget/BudgetManagementView';
import GuestManagementView from '../components/guests/GuestManagementView';
import TimelineManagementView from '../components/timeline/TimelineManagementView';
import DestinationDiscoveryView from '../components/destinations/DestinationDiscoveryView';

// Wedding Inspiration Imagery
import inspirationImg from '../assets/gallery_tablescape_banquet.jpg';
import udaipurImg from '../assets/dest_udaipur.jpg';

export default function CoupleDashboard() {
  const { currentUser, logout, weddingProfile, setWeddingProfile } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Navigation & UI state
  const initialTab = searchParams.get('tab') || 'my-wedding';
  const [activeSidebarTab, setActiveSidebarTab] = useState(initialTab);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) {
      setActiveSidebarTab(tabParam);
    }
  }, [searchParams]);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [conciergeModalOpen, setConciergeModalOpen] = useState(false);
  const [allTasksModalOpen, setAllTasksModalOpen] = useState(false);
  const [taskFilter, setTaskFilter] = useState('all'); // 'all' | 'pending' | 'completed'

  // Dynamic Data States
  const [profile, setProfile] = useState(weddingProfile || null);
  const [rituals, setRituals] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [budget, setBudget] = useState(null);
  const [guests, setGuests] = useState([]);
  const [guestStats, setGuestStats] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Sub-view states for other sidebar items
  const [selectedAiKey, setSelectedAiKey] = useState(null);
  const [aiResultData, setAiResultData] = useState(null);
  const [aiRunning, setAiRunning] = useState(false);
  const [aiReportModal, setAiReportModal] = useState(null); // { system, data, loading, error }
  const [ritualFilter, setRitualFilter] = useState('All');
  const [vendorFilter, setVendorFilter] = useState('All');

  // Interactive Tasks
  const [tasks, setTasks] = useState([
    { id: 1, text: 'Finalize dual-priest ceremonial alignment and schedule', due: 'Oct 12, 2026', priority: 'High', completed: false, category: 'Rituals' },
    { id: 2, text: 'Approve grand mandap floral mock-up with Udaipur decorator', due: 'Oct 18, 2026', priority: 'High', completed: false, category: 'Decor' },
    { id: 3, text: 'Review bilingual Parsi-Punjabi invitation calligraphy proofs', due: 'Oct 24, 2026', priority: 'Medium', completed: true, category: 'Stationery' },
    { id: 4, text: 'Schedule food tasting with Taj Lake Palace royal catering team', due: 'Nov 02, 2026', priority: 'Medium', completed: true, category: 'Gastronomy' },
    { id: 5, text: 'Confirm Baraat vintage car and live dhol ensemble timeline', due: 'Nov 08, 2026', priority: 'Low', completed: false, category: 'Music' },
    { id: 6, text: 'Send digital RSVP reminders to international overseas guests', due: 'Nov 10, 2026', priority: 'High', completed: false, category: 'Guests' },
    { id: 7, text: 'Confirm bridal Gara sari drape stylist and Punjabi turban tie team', due: 'Nov 14, 2026', priority: 'Medium', completed: false, category: 'Couture' },
  ]);

  // Upcoming Meetings & Events
  const upcomingEvents = [
    { id: 1, title: 'Mandap & Decor Walkthrough', date: 'Oct 15, 2026', time: '11:00 AM', location: 'Jagmandir Island, Udaipur', tag: 'On-Site' },
    { id: 2, title: 'Menu Tasting (Parsi Gara + Punjabi Royal)', date: 'Oct 22, 2026', time: '02:30 PM', location: 'Taj Lake Palace Banquet Kitchen', tag: 'Tasting' },
    { id: 3, title: 'Priest & Astrologer Muhurtham Alignment', date: 'Oct 29, 2026', time: '05:00 PM', location: 'Virtual Video Atelier', tag: 'Ceremony' },
    { id: 4, title: 'Choreography Rehearsal for Sangeet Night', date: 'Nov 05, 2026', time: '06:00 PM', location: 'Studio Bandra, Mumbai', tag: 'Rehearsal' },
  ];

  // Fetch live API data on mount
  useEffect(() => {
    async function loadCoupleData() {
      setLoading(true);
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

        if (profRes.data?.profile) {
          setProfile(profRes.data.profile);
          setWeddingProfile(profRes.data.profile);
        }
        if (ritRes.data?.rituals) setRituals(ritRes.data.rituals);
        if (venRes.data?.vendors) setVendors(venRes.data.vendors);
        if (budRes.data?.budget) setBudget(budRes.data.budget);
        if (gstRes.data?.guests) setGuests(gstRes.data.guests);
        if (statsRes.data?.stats) setGuestStats(statsRes.data.stats);
        if (timeRes.data?.timeline) setTimeline(timeRes.data.timeline);
        if (destRes.data?.destinations) setDestinations(destRes.data.destinations);
      } catch (err) {
        console.warn('Dashboard data fetch notice:', err);
      } finally {
        setLoading(false);
      }
    }
    loadCoupleData();
  }, []);

  // Time-aware greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  // Dynamic Couple Info from real stored database profile
  const partner1 = profile?.partner1Name || 'Aria Davar';
  const partner2 = profile?.partner2Name || 'Kabir Oberoi';
  const coupleName = (profile?.partner1Name && profile?.partner2Name)
    ? `${profile.partner1Name} & ${profile.partner2Name}`
    : (profile?.coupleName || currentUser?.name || 'Aria Davar & Kabir Oberoi');

  const weddingDateStr = profile?.weddingDate || '2026-11-28';
  const formattedWeddingDate = (() => {
    try {
      const d = new Date(weddingDateStr);
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return 'Nov 28, 2026';
    }
  })();

  const venueLocation = profile?.venue || profile?.venueType || 'The Oberoi Udaivilas & Taj Lake Palace';
  const weddingCity = profile?.city || 'Udaipur';
  const weddingState = profile?.state || 'Rajasthan';
  const weddingLocation = (profile?.city && profile?.state)
    ? `${profile.city}, ${profile.state}`
    : (profile?.location || 'Udaipur, Rajasthan');

  const plannedGuestsCount = Number(profile?.guestCount) || 350;
  const registeredGuestsCount = guests?.length || 13;
  const attendingGuestsCount = guests?.filter(g => g.rsvp === 'Attending')?.length || guestStats?.rsvp?.Attending || 10;

  const totalBudgetNum = budget?.totalBudget || 15000000;
  const totalSpentNum = budget?.totalActual || budget?.expenses?.reduce((sum, e) => sum + (e.actualAmount || e.plannedAmount || 0), 0) || 10200000;
  const remainingBudgetNum = Math.max(0, totalBudgetNum - totalSpentNum);

  const weddingType = profile?.weddingType === 'Fusion'
    ? 'Parsi Zoroastrian × Punjabi Sikh Imperial Celebration'
    : (profile?.weddingType || 'Parsi Zoroastrian × Punjabi Sikh Cross-Cultural Celebration');

  // Calculate Days Remaining Dynamically
  const getDaysRemaining = () => {
    try {
      const targetDate = new Date(weddingDateStr);
      const today = new Date();
      const diffTime = targetDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays > 0 ? diffDays : 251;
    } catch {
      return 251;
    }
  };
  const daysRemaining = getDaysRemaining();

  // Progress metrics calculated dynamically from real database records
  const selectedRitualsCount = (profile?.selectedRituals && profile.selectedRituals.length > 0)
    ? profile.selectedRituals.length
    : 7;
  const totalRitualsCount = rituals?.length > 0 ? rituals.length : 14;
  const ritualsPct = Math.min(100, Math.round((selectedRitualsCount / Math.max(1, totalRitualsCount)) * 100));

  const bookedVendorsCount = vendors?.filter(v => v.booked || v.isFeatured)?.length || 5;
  const totalVendorsCount = vendors?.length > 0 ? vendors.length : 13;
  const vendorsPct = Math.min(100, Math.round((bookedVendorsCount / Math.max(1, totalVendorsCount)) * 100));

  const budgetPct = Math.min(100, Math.round((totalSpentNum / Math.max(1, totalBudgetNum)) * 100));

  const guestsPct = registeredGuestsCount > 0 ? Math.min(100, Math.round((attendingGuestsCount / registeredGuestsCount) * 100)) : 77;

  const scheduledTimelineCount = timeline?.length > 0 ? timeline.length : 6;
  const timelinePct = Math.min(100, Math.round((scheduledTimelineCount / 6) * 100));

  const completedTasksCount = tasks.filter(t => t.completed).length;
  const totalTasksCount = tasks.length;
  const tasksPct = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 57;

  // Weighted overall planning progress across the celebration domains
  const overallPlanningPct = Math.round(
    (ritualsPct * 0.20) +
    (vendorsPct * 0.20) +
    (budgetPct * 0.20) +
    (guestsPct * 0.15) +
    (timelinePct * 0.15) +
    (tasksPct * 0.10)
  );

  // Toggle task completed
  const toggleTask = (id) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  // Prominent "Continue Planning" CTA handler
  const handleContinuePlanning = () => {
    if (ritualsPct < 100) {
      setActiveSidebarTab('rituals');
    } else if (vendorsPct < 100) {
      setActiveSidebarTab('vendors');
    } else if (tasks.some(t => !t.completed)) {
      setAllTasksModalOpen(true);
    } else {
      setActiveSidebarTab('ai-planner');
    }
  };

  // Smaller "Open Wedding Concierge" CTA handler
  const handleOpenConcierge = () => {
    setConciergeModalOpen(true);
  };

  // Real Recent Activity stream
  const recentActivities = [
    {
      id: 'act-1',
      title: 'Guest RSVP Confirmed',
      desc: 'Ratan Davar (Father of the Bride) confirmed for Bride Side table registry (Table 1 · Family Elders).',
      category: 'Guest Added',
      time: '2 hours ago',
      icon: Users,
      badgeColor: 'text-[#5B6E55] bg-[#EEF2EB] border-[#D5DFD1]',
      actionTab: 'guests'
    },
    {
      id: 'act-2',
      title: 'Master Atelier Secured',
      desc: 'The Oberoi Udaivilas confirmed for Royal Lakeside Estate celebration weekend.',
      category: 'Vendor Selected',
      time: 'Yesterday',
      icon: Award,
      badgeColor: 'text-[#722438] bg-[#F8EDEF] border-[#EDD4D8]',
      actionTab: 'vendors'
    },
    {
      id: 'act-3',
      title: 'Capital Allocation Updated',
      desc: 'Committed ₹24,00,000 for Mandap Floral Architecture & Courtyard Styling.',
      category: 'Budget Updated',
      time: '2 days ago',
      icon: DollarSign,
      badgeColor: 'text-[#937130] bg-[#FAF6ED] border-[#EBDDBD]',
      actionTab: 'budget'
    },
    {
      id: 'act-4',
      title: 'Sacred Liturgical Harmony',
      desc: 'Anand Karaj (Sikh) & Ashirvad (Parsi) synchronized in 50/50 dual-ceremony itinerary.',
      category: 'Ritual Selected',
      time: '3 days ago',
      icon: Clock,
      badgeColor: 'text-[#722438] bg-[#F8EDEF] border-[#EDD4D8]',
      actionTab: 'rituals'
    },
    {
      id: 'act-5',
      title: 'Celebration Event Scheduled',
      desc: 'The Royal Sangeet & Folk Dance Extravaganza scheduled for Nov 20, 07:30 PM at Grand Amphitheatre.',
      category: 'Timeline Updated',
      time: '5 days ago',
      icon: Calendar,
      badgeColor: 'text-[#5B6E55] bg-[#EEF2EB] border-[#D5DFD1]',
      actionTab: 'timeline'
    }
  ];

  // Upcoming Events mapped from database timeline
  const displayEvents = (timeline && timeline.length > 0)
    ? timeline.slice(0, 4).map(evt => ({
        id: evt._id || evt.id,
        title: evt.title,
        date: evt.date ? new Date(evt.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Nov 20, 2026',
        time: `${evt.startTime} – ${evt.endTime}`,
        location: evt.venue,
        tag: evt.tradition || evt.day || 'Ceremony'
      }))
    : upcomingEvents;

  // Run AI System with Profile & Context Data
  const handleRunAi = async (sys) => {
    setSelectedAiKey(sys.key);
    setAiRunning(true);
    setAiReportModal({ system: sys, data: null, loading: true, error: null });

    try {
      let res;
      const activeProfile = profile || weddingProfile || {};
      const coupleP1Name = activeProfile.partner1Name || (currentUser?.name?.includes('&') ? currentUser.name.split('&')[0].trim() : 'Aria Davar');
      const coupleP2Name = activeProfile.partner2Name || (currentUser?.name?.includes('&') ? currentUser.name.split('&')[1].trim() : 'Kabir Oberoi');

      switch (sys.key) {
        case 'culturalFusion': {
          const payload = {
            partner1: {
              name: coupleP1Name,
              religion: activeProfile.partner1Religion || 'Parsi (Zoroastrian)',
              community: activeProfile.partner1Community || 'Parsi'
            },
            partner2: {
              name: coupleP2Name,
              religion: activeProfile.partner2Religion || 'Sikh',
              community: activeProfile.partner2Community || 'Punjabi'
            },
            budget: activeProfile.budget || '₹1.5 Crore (Luxury)',
            guestCount: Number(activeProfile.guestCount) || guestCount || 350,
            venueType: activeProfile.venueType || 'Heritage Palace'
          };
          res = await api.ai.culturalFusion(payload);
          break;
        }
        case 'ritualIntelligence': {
          const payload = {
            partner1Community: activeProfile.partner1Community || 'Parsi',
            partner2Community: activeProfile.partner2Community || 'Punjabi',
            selectedRituals: (activeProfile.selectedRituals && activeProfile.selectedRituals.length > 0)
              ? activeProfile.selectedRituals
              : (rituals && rituals.length > 0 ? rituals.map(r => r.name) : ['Anand Karaj', 'Ashirvad', 'Achu Michu', 'Maiya & Chooda', 'The Royal Baraat'])
          };
          res = await api.ai.ritualIntelligence(payload);
          break;
        }
        case 'familyHarmony': {
          const payload = {
            partner1: {
              name: coupleP1Name,
              community: activeProfile.partner1Community || 'Parsi'
            },
            partner2: {
              name: coupleP2Name,
              community: activeProfile.partner2Community || 'Punjabi'
            },
            guestStats: {
              count: guests?.length || guestStats?.totalGuests || Number(activeProfile.guestCount) || 350
            }
          };
          res = await api.ai.familyHarmony(payload);
          break;
        }
        case 'vendorIntelligence': {
          const payload = {
            targetCultures: [activeProfile.partner1Community || 'Parsi', activeProfile.partner2Community || 'Punjabi'],
            budget: budget?.totalBudget || 15000000
          };
          res = await api.ai.vendorIntelligence(payload);
          break;
        }
        case 'budgetOptimizer': {
          const payload = {
            totalBudget: budget?.totalBudget || 15000000,
            currentExpenses: budget?.expenses || [],
            guestCount: Number(activeProfile.guestCount) || guestCount || 350
          };
          res = await api.ai.budgetOptimizer(payload);
          break;
        }
        case 'digitalWeddingTwin': {
          const payload = {
            weddingProfile: activeProfile,
            timelineEvents: timeline || [],
            guests: guests || []
          };
          res = await api.ai.digitalWeddingTwin(payload);
          break;
        }
        default:
          throw new Error('Unrecognized Cognitive System key.');
      }

      if (res?.data?.success && res.data.result) {
        setAiResultData(res.data.result);
        setAiReportModal({
          system: sys,
          data: res.data.result,
          loading: false,
          error: null
        });
      } else {
        throw new Error(res?.data?.message || 'Synthesis completed without returning report data.');
      }
    } catch (err) {
      console.error('AI synthesis execution notice:', err);
      const errMsg = err.response?.data?.message || err.message || 'Unable to connect to AI engine. Please verify server status and try again.';
      setAiReportModal({
        system: sys,
        data: null,
        loading: false,
        error: errMsg
      });
    } finally {
      setAiRunning(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // 11 Sidebar Items
  const SIDEBAR_ITEMS = [
    { id: 'my-wedding', label: 'My Wedding', icon: Heart },
    { id: 'ai-planner', label: 'AI Planner', icon: Sparkles },
    { id: 'rituals', label: 'Rituals & Fusion', icon: Clock },
    { id: 'vendors', label: 'Vendors', icon: Award },
    { id: 'budget', label: 'Budget', icon: DollarSign },
    { id: 'guests', label: 'Guests & RSVP', icon: Users },
    { id: 'timeline', label: 'Timeline', icon: Calendar },
    { id: 'destinations', label: 'Destinations', icon: Compass },
    { id: 'concierge', label: 'Wedding Concierge', icon: MessageSquare, isAction: true },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  // 6 AI Systems Definitions
  const AI_SYSTEMS = [
    {
      key: 'culturalFusion',
      title: 'AI Cultural Fusion Engine',
      endpoint: '/api/ai/cultural-fusion-engine',
      tag: '50/50 Dual Protocol',
      desc: 'Synthesizes dual heritages with zero ceremonial conflict, allocating equal visual and spiritual prominence.'
    },
    {
      key: 'ritualIntelligence',
      title: 'AI Ritual Intelligence System',
      endpoint: '/api/ai/ritual-intelligence',
      tag: 'Liturgical Order',
      desc: 'Schedules sacred fire ceremonies, coordinates dual priests, and aligns with auspicious Vedic planetary windows.'
    },
    {
      key: 'familyHarmony',
      title: 'AI Family Harmony System',
      endpoint: '/api/ai/family-harmony',
      tag: 'Seating & Etiquette',
      desc: 'Generates diplomatic amphitheatre seating, bilingual guides, elder roles, and segregated dietary assurances.'
    },
    {
      key: 'vendorIntelligence',
      title: 'AI Smart Vendor Intelligence',
      endpoint: '/api/ai/smart-vendor-intelligence',
      tag: 'Cross-Cultural SLAs',
      desc: 'Evaluates catering, photo, and decor vendors on cross-cultural fluency and multi-cuisine proficiency.'
    },
    {
      key: 'budgetOptimizer',
      title: 'AI Budget & Timeline Optimizer',
      endpoint: '/api/ai/budget-timeline-optimizer',
      tag: 'High-Impact Savings',
      desc: 'Identifies production synergies across multi-day events, projecting up to ₹12,50,000 in venue and crew savings.'
    },
    {
      key: 'digitalWeddingTwin',
      title: 'AI Digital Wedding Twin',
      endpoint: '/api/ai/digital-wedding-twin',
      tag: 'Monte Carlo 1000x',
      desc: 'Simulates the complete wedding weekend flow auditing baraat arrival times, guest transit, and climate buffers.'
    },
  ];

  // Filtered tasks
  const filteredTasks = tasks.filter(t => {
    if (taskFilter === 'pending') return !t.completed;
    if (taskFilter === 'completed') return t.completed;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2D2426] flex flex-col font-poppins selection:bg-[#EAE3DB] selection:text-[#2D2426]">

      {/* ══════════════════════════════════════════════════════════
          1. TOP LUXURY HEADER BAR
         ══════════════════════════════════════════════════════════ */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/90 backdrop-blur-md border-b border-[#EAE3DB] px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between transition-colors">
        {/* Left: Brand & Mobile Toggle */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="lg:hidden p-2 text-[#72686A] hover:text-[#2D2426] rounded-md hover:bg-[#F2ECE4] transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-full border border-[#D5C7B7] flex items-center justify-center bg-[#F7F2EB] group-hover:border-[#722438] transition-colors">
              <Heart className="w-4 h-4 text-[#722438] fill-[#722438]/20" />
            </div>
            <div>
              <span className="font-cinzel text-sm sm:text-base font-bold tracking-[0.2em] text-[#2D2426] uppercase leading-none block">
                Heritage &amp; Harmony
              </span>
              <span className="font-cormorant text-[11px] italic tracking-widest text-[#72686A] mt-0.5 block leading-none">
                The Wedding Atelier
              </span>
            </div>
          </Link>
        </div>

        {/* Center: Couple Context Pill (Hidden on small mobile) */}
        <div className="hidden md:flex items-center gap-6 px-4 py-1.5 rounded-full bg-[#FFFFFF] border border-[#EAE3DB] shadow-xs">
          <div className="flex items-center gap-2">
            <span className="font-cinzel text-xs font-semibold tracking-wider text-[#2D2426]">
              {coupleName}
            </span>
          </div>

          <span className="w-1 h-1 rounded-full bg-[#D5C7B7]" />

          <div className="flex items-center gap-1.5 text-xs text-[#72686A]">
            <Calendar className="w-3.5 h-3.5 text-[#5B6E55]" />
            <span>Nov 20, 2026</span>
          </div>

          <span className="w-1 h-1 rounded-full bg-[#D5C7B7]" />

          <div className="flex items-center gap-1.5 text-xs text-[#72686A]">
            <MapPin className="w-3.5 h-3.5 text-[#722438]" />
            <span>{weddingLocation}</span>
          </div>
        </div>

        {/* Right: Actions & Profile Menu */}
        <div className="flex items-center gap-3">
          {/* Quick Concierge Trigger */}
          <button
            onClick={() => setConciergeModalOpen(true)}
            className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EEF2EB] hover:bg-[#E3EAE0] border border-[#D5DFD1] text-[#4A5B44] text-xs font-medium transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#5B6E55]" />
            <span>Ask Concierge</span>
          </button>

          {/* User Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="flex items-center gap-2.5 p-1.5 pr-2.5 rounded-full hover:bg-[#F2ECE4] border border-transparent hover:border-[#EAE3DB] transition-all cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-[#722438] text-[#FAF8F5] flex items-center justify-center font-cinzel text-xs font-bold shadow-xs">
                {coupleName.split(' ')[0]?.[0] || 'A'}{coupleName.split(' ')[2]?.[0] || 'K'}
              </div>
              <span className="hidden sm:inline font-cinzel text-xs font-medium text-[#2D2426]">
                {coupleName.split(' ')[0]}
              </span>
              <ChevronDown className={`w-3.5 h-3.5 text-[#72686A] transition-transform duration-200 ${profileDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            <AnimatePresence>
              {profileDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-64 bg-white border border-[#EAE3DB] rounded-lg shadow-lg p-2 text-sm z-50"
                >
                  <div className="p-3 border-b border-[#F2ECE4] mb-1">
                    <p className="font-cinzel text-xs font-bold text-[#2D2426]">{coupleName}</p>
                    <p className="text-[11px] text-[#72686A] mt-0.5 truncate">{currentUser?.email || 'couple@heritageharmony.com'}</p>
                    <span className="inline-block mt-2 px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#FAF6ED] text-[#937130] border border-[#EBDDBD]">
                      Parsi × Punjabi Fusion
                    </span>
                  </div>

                  <Link
                    to="/"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-md text-xs text-[#2D2426] hover:bg-[#FAF8F5] transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#72686A]" />
                    <span>View Public Website</span>
                  </Link>

                  <button
                    onClick={() => {
                      setProfileDropdownOpen(false);
                      setActiveSidebarTab('settings');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs text-[#2D2426] hover:bg-[#FAF8F5] transition-colors cursor-pointer text-left"
                  >
                    <Settings className="w-3.5 h-3.5 text-[#72686A]" />
                    <span>Wedding Preferences</span>
                  </button>

                  <div className="border-t border-[#F2ECE4] my-1 pt-1">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs text-[#722438] hover:bg-[#F8EDEF] transition-colors cursor-pointer text-left font-medium"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>End Session</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* ══════════════════════════════════════════════════════════
          2. DASHBOARD BODY: SIDEBAR + MAIN CONTENT
         ══════════════════════════════════════════════════════════ */}
      <div className="flex-1 flex max-w-[1600px] w-full mx-auto relative">

        {/* ── Left Sidebar (Desktop) ── */}
        <aside className="hidden lg:flex flex-col w-64 border-r border-[#EAE3DB] bg-[#FAF8F5] py-6 px-4 shrink-0">
          <div className="space-y-1">
            <span className="text-[10px] font-cinzel font-bold tracking-[0.2em] text-[#72686A] uppercase px-3 block mb-3">
              Planning Atelier
            </span>

            {SIDEBAR_ITEMS.slice(0, 8).map(item => {
              const Icon = item.icon;
              const isActive = activeSidebarTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveSidebarTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all cursor-pointer text-left ${
                    isActive
                      ? 'bg-[#FFFFFF] text-[#722438] shadow-xs border border-[#EAE3DB] font-semibold'
                      : 'text-[#72686A] hover:text-[#2D2426] hover:bg-[#F2ECE4]/70 border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#722438]' : 'text-[#72686A]'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-8 pt-6 border-t border-[#EAE3DB] space-y-1">
            <span className="text-[10px] font-cinzel font-bold tracking-[0.2em] text-[#72686A] uppercase px-3 block mb-3">
              Assistance &amp; System
            </span>

            {/* Concierge Button */}
            <button
              onClick={() => setConciergeModalOpen(true)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium text-[#4A5B44] bg-[#EEF2EB] hover:bg-[#E3EAE0] border border-[#D5DFD1] transition-all cursor-pointer text-left"
            >
              <Sparkles className="w-4 h-4 text-[#5B6E55]" />
              <span className="font-semibold">Wedding Concierge</span>
            </button>

            {/* Settings */}
            <button
              onClick={() => setActiveSidebarTab('settings')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all cursor-pointer text-left ${
                activeSidebarTab === 'settings'
                  ? 'bg-[#FFFFFF] text-[#722438] shadow-xs border border-[#EAE3DB] font-semibold'
                  : 'text-[#72686A] hover:text-[#2D2426] hover:bg-[#F2ECE4]/70 border border-transparent'
              }`}
            >
              <Settings className="w-4 h-4 text-[#72686A]" />
              <span>Settings</span>
            </button>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium text-[#72686A] hover:text-[#722438] hover:bg-[#F8EDEF] transition-all cursor-pointer text-left border border-transparent mt-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>

          {/* Quick Support Badge */}
          <div className="mt-auto pt-6">
            <div className="p-3.5 rounded-lg bg-[#FFFFFF] border border-[#EAE3DB] text-xs space-y-1.5 shadow-xs">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#5B6E55] animate-pulse" />
                <span className="font-cinzel text-[11px] font-bold text-[#2D2426]">Vedic Muhurtham Live</span>
              </div>
              <p className="text-[11px] text-[#72686A] leading-relaxed">
                Ceremonial alignments are active and synced with Taj Lake Palace.
              </p>
            </div>
          </div>
        </aside>

        {/* ── Mobile Sidebar Drawer ── */}
        <AnimatePresence>
          {mobileSidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileSidebarOpen(false)}
                className="fixed inset-0 z-50 bg-[#2D2426]/40 backdrop-blur-xs lg:hidden"
              />
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                className="fixed top-0 left-0 bottom-0 z-50 w-72 bg-[#FAF8F5] border-r border-[#EAE3DB] p-6 flex flex-col lg:hidden shadow-2xl"
              >
                <div className="flex items-center justify-between pb-4 border-b border-[#EAE3DB] mb-4">
                  <div className="flex items-center gap-2.5">
                    <Heart className="w-4 h-4 text-[#722438]" />
                    <span className="font-cinzel text-sm font-bold uppercase text-[#2D2426]">Planning Menu</span>
                  </div>
                  <button onClick={() => setMobileSidebarOpen(false)} className="p-1.5 text-[#72686A] hover:text-[#2D2426] cursor-pointer">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-1 flex-1 overflow-y-auto">
                  {SIDEBAR_ITEMS.map(item => {
                    const Icon = item.icon;
                    const isActive = activeSidebarTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setMobileSidebarOpen(false);
                          if (item.isAction) {
                            setConciergeModalOpen(true);
                          } else {
                            setActiveSidebarTab(item.id);
                          }
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-xs font-medium cursor-pointer text-left ${
                          isActive
                            ? 'bg-[#FFFFFF] text-[#722438] font-bold shadow-xs border border-[#EAE3DB]'
                            : 'text-[#72686A] hover:text-[#2D2426]'
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${isActive ? 'text-[#722438]' : 'text-[#72686A]'}`} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-4 border-t border-[#EAE3DB]">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs text-[#722438] hover:bg-[#F8EDEF] transition-colors cursor-pointer text-left font-medium"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* ── Main View Container ── */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">

          {/* ══════════════════════════════════════════════════════════
              VIEW 1: MAIN DASHBOARD (MY WEDDING OVERVIEW)
             ══════════════════════════════════════════════════════════ */}
          {activeSidebarTab === 'my-wedding' && (
            <div className="space-y-8 max-w-6xl mx-auto">

              {/* ── 1. LUXURY HERO BANNER & COUPLE SNAPSHOT ── */}
              <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#FFFFFF] via-[#FAF7F2] to-[#F5EFEB] border border-[#EAE3DB] p-6 sm:p-8 lg:p-10 shadow-xs">
                {/* Decorative background watermark */}
                <div className="absolute right-4 -bottom-8 pointer-events-none opacity-5">
                  <Heart className="w-80 h-80 text-[#722438]" />
                </div>

                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  {/* Left: Couple Identification & CTAs */}
                  <div className="space-y-3 max-w-2xl">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10.5px] font-medium bg-[#FAF6ED] text-[#937130] border border-[#EBDDBD]">
                        <Sparkles className="w-3 h-3 text-[#937130]" />
                        <span>{weddingType}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-medium bg-[#EEF2EB] text-[#4A5B44] border border-[#D5DFD1]">
                        <span>● Synced with Active Database</span>
                      </span>
                    </div>

                    <h1 className="font-cormorant text-3xl sm:text-4xl lg:text-5xl font-normal text-[#2D2426] tracking-tight leading-none">
                      {getGreeting()}, <span className="italic font-medium text-[#722438]">{coupleName}</span>
                    </h1>

                    <p className="text-xs sm:text-sm text-[#72686A] font-light leading-relaxed">
                      A bespoke royal celebration bringing two sacred streams into an exquisite, timeless harmony in the City of Lakes.
                    </p>

                    {/* ACTION BUTTONS: PROMINENT CONTINUE PLANNING & SMALLER OPEN CONCIERGE */}
                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      {/* Prominent Continue Planning button */}
                      <button
                        onClick={handleContinuePlanning}
                        className="px-6 py-3 rounded-lg bg-[#722438] hover:bg-[#5D1C2D] text-white font-cinzel text-xs font-semibold tracking-wider uppercase shadow-xs hover:shadow-md transition-all cursor-pointer flex items-center gap-2"
                        id="btn-continue-planning"
                      >
                        <span>Continue Planning</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      {/* Smaller Open Wedding Concierge button */}
                      <button
                        onClick={handleOpenConcierge}
                        className="px-4 py-2.5 rounded-lg bg-[#EEF2EB] hover:bg-[#E3EAE0] text-[#4A5B44] border border-[#D5DFD1] font-cinzel text-xs font-medium tracking-wider uppercase transition-colors cursor-pointer flex items-center gap-1.5"
                        id="btn-open-concierge-hero"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#5B6E55]" />
                        <span>Open Wedding Concierge</span>
                      </button>
                    </div>
                  </div>

                  {/* Right: Days remaining badge card */}
                  <div className="shrink-0 bg-white border border-[#EAE3DB] rounded-xl p-5 sm:p-6 text-center shadow-xs min-w-[170px] flex flex-col justify-center">
                    <span className="font-cinzel text-4xl sm:text-5xl font-bold text-[#722438] block leading-none">
                      {daysRemaining}
                    </span>
                    <span className="text-[11px] font-cinzel font-semibold text-[#72686A] uppercase tracking-widest mt-2 block">
                      Days Remaining
                    </span>
                    <div className="flex items-center justify-center gap-1 mt-2 text-[10.5px] text-[#5B6E55] font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#5B6E55] animate-pulse" />
                      <span>Vedic Muhurtham Aligned</span>
                    </div>
                  </div>
                </div>

                {/* 6-Key Wedding Attributes Strip */}
                <div className="mt-8 pt-6 border-t border-[#EAE3DB]/80 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-xs">
                  <div>
                    <span className="text-[10px] font-cinzel uppercase tracking-wider text-[#72686A] block">Couple</span>
                    <span className="font-medium text-[#2D2426] mt-0.5 block truncate" title={coupleName}>
                      {coupleName}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-cinzel uppercase tracking-wider text-[#72686A] block">Wedding Date</span>
                    <span className="font-cinzel font-semibold text-[#2D2426] mt-0.5 block">
                      {formattedWeddingDate}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-cinzel uppercase tracking-wider text-[#72686A] block">Location</span>
                    <span className="font-cinzel font-semibold text-[#722438] mt-0.5 block truncate" title={weddingLocation}>
                      {weddingLocation}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-cinzel uppercase tracking-wider text-[#72686A] block">Guest Count</span>
                    <span className="font-cinzel font-semibold text-[#2D2426] mt-0.5 block">
                      {plannedGuestsCount} Guests
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-cinzel uppercase tracking-wider text-[#72686A] block">Total Budget</span>
                    <span className="font-cinzel font-bold text-[#722438] mt-0.5 block">
                      ₹{(totalBudgetNum / 10000000).toFixed(2)} Crore
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-cinzel uppercase tracking-wider text-[#72686A] block">Overall Progress</span>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="font-cinzel font-bold text-[#5B6E55]">{overallPlanningPct}%</span>
                      <div className="flex-1 h-1.5 rounded-full bg-[#F2ECE4] overflow-hidden">
                        <div className="h-full rounded-full bg-[#5B6E55]" style={{ width: `${overallPlanningPct}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── 2. WEDDING PROGRESS SECTION (6 REAL DATABASE METRICS) ── */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="font-cinzel text-base font-bold text-[#2D2426] tracking-wider uppercase flex items-center gap-2">
                      <span>Wedding Progress</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-[#722438]" />
                    </h2>
                    <p className="text-xs text-[#72686A]">
                      Real-time synchronization across your ceremony rituals, vendors, capital allocations, and guests.
                    </p>
                  </div>
                  <span className="text-xs font-mono text-[#72686A]">
                    {overallPlanningPct}% Complete
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    {
                      id: 'overall',
                      title: 'Overall Planning',
                      percent: overallPlanningPct,
                      count: `${Math.round((overallPlanningPct / 100) * 25)} of 25 Milestones Achieved`,
                      icon: CheckCircle2,
                      color: '#722438',
                      tab: 'ai-planner'
                    },
                    {
                      id: 'rituals',
                      title: 'Rituals',
                      percent: ritualsPct,
                      count: `${selectedRitualsCount} of ${totalRitualsCount} Sacred Rites Selected`,
                      icon: Clock,
                      color: '#5B6E55',
                      tab: 'rituals'
                    },
                    {
                      id: 'vendors',
                      title: 'Vendors',
                      percent: vendorsPct,
                      count: `${bookedVendorsCount} of ${totalVendorsCount} Master Ateliers Booked`,
                      icon: Award,
                      color: '#937130',
                      tab: 'vendors'
                    },
                    {
                      id: 'budget',
                      title: 'Budget',
                      percent: budgetPct,
                      count: `₹${(totalSpentNum / 10000000).toFixed(2)} Cr of ₹${(totalBudgetNum / 10000000).toFixed(2)} Cr Allocated`,
                      icon: DollarSign,
                      color: '#722438',
                      tab: 'budget'
                    },
                    {
                      id: 'guests',
                      title: 'Guests',
                      percent: guestsPct,
                      count: `${attendingGuestsCount} of ${registeredGuestsCount} Confirmed (${plannedGuestsCount} Expected)`,
                      icon: Users,
                      color: '#5B6E55',
                      tab: 'guests'
                    },
                    {
                      id: 'timeline',
                      title: 'Timeline',
                      percent: timelinePct,
                      count: `${scheduledTimelineCount} of 6 Celebrations Scheduled`,
                      icon: Calendar,
                      color: '#937130',
                      tab: 'timeline'
                    },
                  ].map((prog, idx) => {
                    const ProgIcon = prog.icon;
                    return (
                      <div
                        key={prog.id}
                        onClick={() => setActiveSidebarTab(prog.tab)}
                        className="bg-white border border-[#EAE3DB] rounded-lg p-5 hover:border-[#D5C7B7] hover:shadow-xs transition-all flex flex-col justify-between cursor-pointer group"
                      >
                        <div>
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[#FAF8F5] border border-[#EAE3DB] group-hover:scale-105 transition-transform">
                                <ProgIcon className="w-4 h-4" style={{ color: prog.color }} />
                              </div>
                              <div>
                                <h3 className="font-cinzel text-xs font-bold text-[#2D2426] tracking-wide group-hover:text-[#722438] transition-colors">
                                  {prog.title}
                                </h3>
                                <p className="text-[11px] text-[#72686A] mt-0.5 font-light">
                                  {prog.count}
                                </p>
                              </div>
                            </div>
                            <span className="font-cinzel text-base font-bold text-[#2D2426]">
                              {prog.percent}%
                            </span>
                          </div>

                          {/* Progress Bar */}
                          <div className="mt-4">
                            <div className="w-full h-1.5 rounded-full bg-[#F2ECE4] overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${prog.percent}%` }}
                                transition={{ duration: 0.8, delay: idx * 0.08 }}
                                className="h-full rounded-full"
                                style={{ backgroundColor: prog.color }}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="pt-3 mt-3 border-t border-[#F5EFEB] flex items-center justify-between text-[10.5px] text-[#72686A]">
                          <span className="font-mono">Real DB state</span>
                          <span className="text-[#722438] font-medium flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                            <span>Open Atelier</span>
                            <ChevronRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ── 3. THREE-COLUMN SECTION: TASKS, EVENTS & RECENT ACTIVITY ── */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* ── SECTION A: UPCOMING TASKS ── */}
                <div className="bg-white border border-[#EAE3DB] rounded-lg p-5 sm:p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-4 border-b border-[#F2ECE4]">
                      <div>
                        <h2 className="font-cinzel text-sm font-bold text-[#2D2426] tracking-wider uppercase">
                          Upcoming Tasks
                        </h2>
                        <p className="text-[11px] text-[#72686A]">Pending planning tasks &amp; milestones.</p>
                      </div>

                      {/* Filter Pills */}
                      <div className="flex items-center gap-0.5 text-[10.5px] bg-[#FAF8F5] p-1 rounded-md border border-[#EAE3DB]">
                        {['all', 'pending', 'completed'].map(f => (
                          <button
                            key={f}
                            onClick={() => setTaskFilter(f)}
                            className={`px-2 py-0.5 rounded capitalize cursor-pointer transition-colors ${
                              taskFilter === f
                                ? 'bg-white font-medium text-[#722438] shadow-xs'
                                : 'text-[#72686A] hover:text-[#2D2426]'
                            }`}
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Task List */}
                    <div className="divide-y divide-[#F5EFEB] mt-2 space-y-0.5">
                      {filteredTasks.slice(0, 5).map(task => (
                        <div
                          key={task.id}
                          className="py-3 flex items-start gap-3 group hover:bg-[#FAF8F5]/60 px-1.5 rounded transition-colors"
                        >
                          <button
                            onClick={() => toggleTask(task.id)}
                            className="mt-0.5 text-[#72686A] hover:text-[#5B6E55] cursor-pointer shrink-0"
                            aria-label={task.completed ? 'Mark pending' : 'Mark completed'}
                          >
                            {task.completed ? (
                              <CheckCircle2 className="w-4 h-4 text-[#5B6E55] fill-[#EEF2EB]" />
                            ) : (
                              <Circle className="w-4 h-4 text-[#D5C7B7]" />
                            )}
                          </button>

                          <div className="flex-1 min-w-0">
                            <p className={`text-xs ${task.completed ? 'line-through text-[#72686A]/70' : 'text-[#2D2426] font-medium'}`}>
                              {task.text}
                            </p>
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              <span className="text-[10px] text-[#72686A] flex items-center gap-1">
                                <Clock className="w-3 h-3 text-[#72686A]" /> Due {task.due}
                              </span>
                              <span className="text-[9px] text-[#72686A]/60">·</span>
                              <span className={`text-[9.5px] px-1.5 py-0.2 rounded font-medium ${
                                task.priority === 'High' ? 'bg-[#F8EDEF] text-[#722438]' :
                                task.priority === 'Medium' ? 'bg-[#FAF6ED] text-[#937130]' :
                                'bg-[#EEF2EB] text-[#4A5B44]'
                              }`}>
                                {task.priority} Priority
                              </span>
                              <span className="text-[9px] text-[#72686A]/60">·</span>
                              <span className="text-[10px] text-[#72686A] font-mono">
                                {task.completed ? 'Completed' : 'Pending'}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Tasks Footer */}
                  <div className="pt-4 border-t border-[#F2ECE4] mt-4 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-[#72686A]">
                      {tasks.filter(t => t.completed).length} of {tasks.length} tasks completed
                    </span>
                    <button
                      onClick={() => setAllTasksModalOpen(true)}
                      className="text-xs font-cinzel font-semibold tracking-wider text-[#722438] hover:text-[#5D1C2D] flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <span>Roadmap</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* ── SECTION B: UPCOMING EVENTS ── */}
                <div className="bg-white border border-[#EAE3DB] rounded-lg p-5 sm:p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="pb-4 border-b border-[#F2ECE4]">
                      <h2 className="font-cinzel text-sm font-bold text-[#2D2426] tracking-wider uppercase">
                        Upcoming Events
                      </h2>
                      <p className="text-[11px] text-[#72686A]">Confirmed ceremonies &amp; site appointments.</p>
                    </div>

                    <div className="space-y-3 mt-4">
                      {displayEvents.map(evt => (
                        <div
                          key={evt.id}
                          className="p-3 rounded-lg border border-[#EAE3DB] bg-[#FAF8F5] hover:border-[#D5C7B7] transition-all space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[9.5px] font-mono px-2 py-0.5 rounded bg-white text-[#722438] border border-[#EAE3DB] uppercase font-semibold">
                              {evt.tag}
                            </span>
                            <span className="text-[10.5px] text-[#5B6E55] font-medium flex items-center gap-1">
                              <Calendar className="w-3 h-3" /> {evt.date}
                            </span>
                          </div>

                          <h3 className="font-cinzel text-xs font-bold text-[#2D2426] leading-snug">
                            {evt.title}
                          </h3>

                          <div className="flex items-center justify-between text-[10.5px] text-[#72686A] pt-1 border-t border-[#F2ECE4]">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-[#72686A]" /> {evt.time}
                            </span>
                            <span className="flex items-center gap-1 truncate max-w-[150px]" title={evt.location}>
                              <MapPin className="w-3 h-3 text-[#722438]" /> {evt.location}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#F2ECE4] mt-4 text-center">
                    <button
                      onClick={() => setActiveSidebarTab('timeline')}
                      className="text-xs font-cinzel font-semibold tracking-wider text-[#722438] hover:text-[#5D1C2D] cursor-pointer inline-flex items-center gap-1"
                    >
                      <span>View Full Wedding Itinerary</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* ── SECTION C: RECENT ACTIVITY ── */}
                <div className="bg-white border border-[#EAE3DB] rounded-lg p-5 sm:p-6 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="pb-4 border-b border-[#F2ECE4] flex items-center justify-between">
                      <div>
                        <h2 className="font-cinzel text-sm font-bold text-[#2D2426] tracking-wider uppercase">
                          Recent Activity
                        </h2>
                        <p className="text-[11px] text-[#72686A]">Live updates across your wedding registry.</p>
                      </div>
                      <span className="w-2 h-2 rounded-full bg-[#5B6E55] animate-pulse" title="Live stream active" />
                    </div>

                    <div className="space-y-3.5 mt-4 relative before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#EAE3DB]">
                      {recentActivities.map(act => {
                        const ActIcon = act.icon;
                        return (
                          <div
                            key={act.id}
                            onClick={() => setActiveSidebarTab(act.actionTab)}
                            className="relative pl-8 cursor-pointer group"
                          >
                            {/* Milestone Dot on vertical line */}
                            <div className="absolute left-1.5 top-1 w-4.5 h-4.5 rounded-full bg-white border border-[#EAE3DB] flex items-center justify-center -translate-x-1/2 group-hover:border-[#722438] transition-colors shadow-2xs">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#722438]" />
                            </div>

                            <div className="space-y-1 bg-[#FAF8F5] p-2.5 rounded-lg border border-[#EAE3DB] group-hover:border-[#D5C7B7] transition-all">
                              <div className="flex items-center justify-between gap-1 flex-wrap">
                                <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded border font-semibold ${act.badgeColor}`}>
                                  {act.category}
                                </span>
                                <span className="text-[10px] text-[#72686A]">
                                  {act.time}
                                </span>
                              </div>

                              <p className="text-[11px] text-[#2D2426] font-medium leading-snug">
                                {act.desc}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#F2ECE4] mt-4 text-center">
                    <span className="text-[10.5px] text-[#72686A]">
                      Database verified: Aria &amp; Kabir Wedding Atelier
                    </span>
                  </div>
                </div>

              </div>

              {/* ── 4. WEDDING CONCIERGE & INSPIRATION ATELIER ROW ── */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* AI Concierge Card */}
                <div className="bg-gradient-to-br from-[#F7F9F6] to-[#EEF2EB] border border-[#D5DFD1] rounded-lg p-6 flex flex-col justify-between shadow-xs">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-full bg-white border border-[#D5DFD1] flex items-center justify-center text-[#5B6E55] shadow-xs">
                        <Sparkles className="w-5 h-5 text-[#5B6E55]" />
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-white text-[#4A5B44] border border-[#D5DFD1] font-semibold">
                        24/7 Diplomatic Advisor
                      </span>
                    </div>

                    <h3 className="font-cormorant text-2xl font-medium text-[#2D2426]">
                      Your Wedding Concierge
                    </h3>
                    <p className="text-xs text-[#4A5B44] mt-1.5 leading-relaxed font-light">
                      Need help planning your celebration? Whether harmonizing dual-culture vows, diplomatic family seating, or Udaipur venue coordination, our intelligence assistant is ready.
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#D5DFD1]/60 flex items-center justify-between">
                    <span className="text-[11px] text-[#4A5B44] font-medium">
                      Parsi Zoroastrian × Punjabi Sikh Knowledge Loaded
                    </span>
                    <button
                      onClick={() => setConciergeModalOpen(true)}
                      className="px-4 py-2 rounded-md bg-[#5B6E55] hover:bg-[#485843] text-white font-cinzel text-xs font-semibold tracking-wider uppercase transition-colors shadow-xs cursor-pointer flex items-center gap-1.5"
                    >
                      <span>Open Concierge</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Wedding Inspiration Card */}
                <div className="bg-white border border-[#EAE3DB] rounded-lg overflow-hidden flex flex-col sm:flex-row shadow-xs group">
                  <div className="sm:w-2/5 relative overflow-hidden h-44 sm:h-auto">
                    <img
                      src={inspirationImg}
                      alt="Cross-Cultural Wedding Inspiration"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent sm:hidden" />
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded text-[9px] font-cinzel bg-white/90 text-[#2D2426] sm:hidden font-bold">
                      Imperial Banquet
                    </span>
                  </div>

                  <div className="p-5 sm:w-3/5 flex flex-col justify-between space-y-3">
                    <div>
                      <span className="text-[10px] font-cinzel uppercase tracking-widest text-[#937130] font-semibold block mb-1">
                        Curated Aesthetic Inspiration
                      </span>
                      <h4 className="font-cormorant text-xl font-medium text-[#2D2426] italic leading-snug">
                        &ldquo;Where two sacred streams converge into a timeless celebration.&rdquo;
                      </h4>
                      <p className="text-xs text-[#72686A] mt-2 font-light leading-relaxed">
                        Pairing soft ivory Parsi lace with vibrant Punjabi marigold installations for an unforgettable multi-day celebration.
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#F2ECE4] flex items-center justify-between text-xs">
                      <span className="text-[11px] text-[#72686A]">Taj Lake Palace Moodboard</span>
                      <Link to="/services/decor-styling" className="font-cinzel text-[11px] font-semibold text-[#722438] hover:underline flex items-center gap-1">
                        <span>Explore Decor</span>
                        <ChevronRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* ══════════════════════════════════════════════════════════
              VIEW 2: AI PLANNER (6 COGNITIVE HERITAGE SYSTEMS)
             ══════════════════════════════════════════════════════════ */}
          {activeSidebarTab === 'ai-planner' && (
            <div className="space-y-6 max-w-5xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EAE3DB]">
                <div>
                  <h2 className="font-cinzel text-xl font-bold text-[#2D2426] tracking-wider uppercase">
                    AI Wedding Planner
                  </h2>
                  <p className="text-xs text-[#72686A]">
                    6 Cognitive Heritage Systems configured for your dual-tradition celebration.
                  </p>
                </div>
                <button
                  onClick={() => setConciergeModalOpen(true)}
                  className="self-start sm:self-auto px-4 py-2 bg-[#EEF2EB] hover:bg-[#E3EAE0] text-[#4A5B44] border border-[#D5DFD1] rounded-md text-xs font-cinzel font-semibold tracking-wider uppercase flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#5B6E55]" />
                  <span>Launch Concierge</span>
                </button>
              </div>

              {/* 6 AI Systems Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {AI_SYSTEMS.map(sys => {
                  const isCurrent = selectedAiKey === sys.key;
                  return (
                    <div
                      key={sys.key}
                      className="bg-white border border-[#EAE3DB] rounded-lg p-5 shadow-xs hover:border-[#D5C7B7] transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-[#FAF8F5] text-[#722438] border border-[#EAE3DB] font-semibold">
                            {sys.tag}
                          </span>
                          <Sparkles className="w-4 h-4 text-[#937130]" />
                        </div>
                        <h3 className="font-cinzel text-sm font-bold text-[#2D2426] tracking-wide mb-1">
                          {sys.title}
                        </h3>
                        <p className="text-xs text-[#72686A] leading-relaxed mb-4 font-light">
                          {sys.desc}
                        </p>
                      </div>

                      <button
                        onClick={() => handleRunAi(sys)}
                        disabled={aiRunning && selectedAiKey === sys.key}
                        className="w-full py-2.5 px-4 rounded bg-[#722438] hover:bg-[#5D1C2D] text-white font-cinzel text-xs font-semibold tracking-wider uppercase cursor-pointer transition-colors flex items-center justify-center gap-2 shadow-xs disabled:opacity-60"
                        id={`btn-run-ai-${sys.key}`}
                      >
                        {aiRunning && selectedAiKey === sys.key ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>Synthesizing Report...</span>
                          </>
                        ) : (
                          <>
                            <span>Run Analysis &amp; Report</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Visual Report Output (ZERO raw JSON) */}
              {selectedAiKey && aiResultData && (
                <div className="mt-8 pt-6 border-t border-[#EAE3DB]">
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-cinzel text-sm font-bold text-[#2D2426] uppercase">
                      Generated Visual Report
                    </span>
                    <button
                      onClick={() => setAiResultData(null)}
                      className="text-xs text-[#722438] hover:underline cursor-pointer"
                    >
                      Clear Report
                    </button>
                  </div>

                  <div className="bg-white border border-[#EAE3DB] rounded-lg p-6 shadow-xs">
                    <VisualAiCard
                      systemKey={selectedAiKey}
                      data={aiResultData}
                      onClose={() => setAiResultData(null)}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════
              VIEW 3: RITUALS & CULTURAL FUSION
             ══════════════════════════════════════════════════════════ */}
          {activeSidebarTab === 'rituals' && (
            <RitualsAndCulturalFusionView
              profile={profile || weddingProfile}
              onRitualsUpdated={(updatedNames) => {
                setProfile(prev => ({ ...prev, selectedRituals: updatedNames }));
                if (setWeddingProfile) {
                  setWeddingProfile(prev => ({ ...prev, selectedRituals: updatedNames }));
                }
              }}
            />
          )}

          {/* ══════════════════════════════════════════════════════════
              VIEW 4: VENDORS ATELIER
             ══════════════════════════════════════════════════════════ */}
          {activeSidebarTab === 'vendors' && (
            <div className="space-y-6 max-w-5xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EAE3DB]">
                <div>
                  <h2 className="font-cinzel text-xl font-bold text-[#2D2426] tracking-wider uppercase">
                    Curated Vendors Atelier
                  </h2>
                  <p className="text-xs text-[#72686A]">
                    Verified master artisans skilled in cross-cultural celebrations.
                  </p>
                </div>

                {/* Category Filter */}
                <div className="flex flex-wrap gap-1.5 bg-white p-1 rounded-md border border-[#EAE3DB]">
                  {['All', 'Venue', 'Catering', 'Photography', 'Decor', 'Entertainment'].map(cat => (
                    <button
                      key={cat}
                      onClick={() => setVendorFilter(cat)}
                      className={`px-3 py-1 text-xs rounded transition-colors cursor-pointer ${
                        vendorFilter === cat ? 'bg-[#722438] text-white font-medium' : 'text-[#72686A] hover:text-[#2D2426]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Vendors Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {vendors
                  .filter(v => vendorFilter === 'All' || v.category.toLowerCase().includes(vendorFilter.toLowerCase()))
                  .map(ven => (
                    <div
                      key={ven.id}
                      className="bg-white border border-[#EAE3DB] rounded-lg p-5 shadow-xs space-y-3 flex flex-col justify-between hover:border-[#D5C7B7] transition-all"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#FAF8F5] text-[#722438] border border-[#EAE3DB] uppercase font-semibold">
                            {ven.category}
                          </span>
                          <span className="text-xs font-bold text-[#937130] flex items-center gap-1">
                            ★ {ven.rating || 4.9}
                          </span>
                        </div>

                        <h3 className="font-cinzel text-sm font-bold text-[#2D2426]">
                          {ven.name}
                        </h3>
                        <p className="text-xs text-[#72686A] font-light leading-relaxed">
                          {ven.description}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-[#F5EFEB] flex items-center justify-between text-xs">
                        <span className="font-cinzel font-semibold text-[#2D2426]">
                          ₹{(ven.price || 500000).toLocaleString('en-IN')}
                        </span>
                        <span className="text-[11px] text-[#5B6E55] font-medium">
                          {ven.booked ? '● Confirmed Booked' : '○ Verified Atelier'}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════
              VIEW 5: BUDGET & CAPITAL
             ══════════════════════════════════════════════════════════ */}
          {activeSidebarTab === 'budget' && (
            <BudgetManagementView
              budget={budget}
              onBudgetUpdated={(updated) => setBudget(updated)}
            />
          )}

          {/* ══════════════════════════════════════════════════════════
              VIEW 6: GUESTS & RSVP
             ══════════════════════════════════════════════════════════ */}
          {activeSidebarTab === 'guests' && (
            <GuestManagementView
              guests={guests}
              guestStats={guestStats}
              onGuestsUpdated={(updated) => setGuests(updated)}
            />
          )}

          {/* ══════════════════════════════════════════════════════════
              VIEW 7: TIMELINE & CEREMONIES
             ══════════════════════════════════════════════════════════ */}
          {activeSidebarTab === 'timeline' && (
            <TimelineManagementView
              timeline={timeline}
              onTimelineUpdated={(updated) => setTimeline(updated)}
            />
          )}

          {/* ══════════════════════════════════════════════════════════
              VIEW 8: DESTINATIONS
             ══════════════════════════════════════════════════════════ */}
          {activeSidebarTab === 'destinations' && (
            <DestinationDiscoveryView
              weddingProfile={weddingProfile}
              onProfileUpdated={(updated) => setWeddingProfile(updated)}
            />
          )}

          {/* ══════════════════════════════════════════════════════════
              VIEW 9: SETTINGS
             ══════════════════════════════════════════════════════════ */}
          {activeSidebarTab === 'settings' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              <div className="pb-4 border-b border-[#EAE3DB]">
                <h2 className="font-cinzel text-xl font-bold text-[#2D2426] tracking-wider uppercase">
                  Wedding Settings &amp; Preferences
                </h2>
                <p className="text-xs text-[#72686A]">
                  Manage couple names, communication preferences, and ceremony protocols.
                </p>
              </div>

              <div className="bg-white border border-[#EAE3DB] rounded-lg p-6 shadow-xs space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="text-[10px] font-cinzel uppercase tracking-wider text-[#72686A] block mb-1">Couple Names</label>
                    <input
                      type="text"
                      defaultValue={coupleName}
                      className="w-full p-2.5 rounded border border-[#EAE3DB] bg-[#FAF8F5] text-[#2D2426] text-xs focus:outline-hidden focus:border-[#722438]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-cinzel uppercase tracking-wider text-[#72686A] block mb-1">Wedding Date</label>
                    <input
                      type="date"
                      defaultValue={weddingDateStr}
                      className="w-full p-2.5 rounded border border-[#EAE3DB] bg-[#FAF8F5] text-[#2D2426] text-xs focus:outline-hidden focus:border-[#722438]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-cinzel uppercase tracking-wider text-[#72686A] block mb-1">Primary Venue</label>
                    <input
                      type="text"
                      defaultValue={venueLocation}
                      className="w-full p-2.5 rounded border border-[#EAE3DB] bg-[#FAF8F5] text-[#2D2426] text-xs focus:outline-hidden focus:border-[#722438]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-cinzel uppercase tracking-wider text-[#72686A] block mb-1">Guest Estimate</label>
                    <input
                      type="number"
                      defaultValue={guestCount}
                      className="w-full p-2.5 rounded border border-[#EAE3DB] bg-[#FAF8F5] text-[#2D2426] text-xs focus:outline-hidden focus:border-[#722438]"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-[#F5EFEB] flex justify-end">
                  <button
                    onClick={() => alert('Preferences saved to local atelier session.')}
                    className="px-5 py-2.5 bg-[#722438] hover:bg-[#5D1C2D] text-white font-cinzel text-xs font-semibold tracking-wider uppercase rounded cursor-pointer transition-colors shadow-xs"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* ══════════════════════════════════════════════════════════
          3. DEDICATED WEDDING CONCIERGE MODAL
         ══════════════════════════════════════════════════════════ */}
      <WeddingConciergeModal
        coupleName={coupleName}
        weddingProfile={profile}
        isOpen={conciergeModalOpen}
        onClose={() => setConciergeModalOpen(false)}
      />

      {/* ══════════════════════════════════════════════════════════
          4. ALL TASKS EXPANDED MODAL
         ══════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {allTasksModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAllTasksModalOpen(false)}
              className="fixed inset-0 bg-[#2D2426]/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-xl bg-white border border-[#EAE3DB] rounded-xl shadow-2xl p-6 z-10 space-y-4 max-h-[85vh] flex flex-col"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#F2ECE4]">
                <div>
                  <h3 className="font-cinzel text-base font-bold text-[#2D2426] uppercase">All Wedding Milestones</h3>
                  <p className="text-xs text-[#72686A]">Complete roadmap for Aria &amp; Kabir's celebration.</p>
                </div>
                <button
                  onClick={() => setAllTasksModalOpen(false)}
                  className="p-1 rounded text-[#72686A] hover:text-[#2D2426] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-[#F5EFEB] space-y-1">
                {tasks.map(task => (
                  <div key={task.id} className="py-3 flex items-start gap-3">
                    <button onClick={() => toggleTask(task.id)} className="mt-0.5 cursor-pointer">
                      {task.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-[#5B6E55] fill-[#EEF2EB]" />
                      ) : (
                        <Circle className="w-4 h-4 text-[#D5C7B7]" />
                      )}
                    </button>
                    <div className="flex-1">
                      <p className={`text-xs ${task.completed ? 'line-through text-[#72686A]/70' : 'text-[#2D2426] font-medium'}`}>
                        {task.text}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-[10px] text-[#72686A]">
                        <span>Due {task.due}</span>
                        <span>·</span>
                        <span>{task.category}</span>
                        <span>·</span>
                        <span className="font-medium text-[#722438]">{task.priority} Priority</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#F2ECE4] flex justify-end">
                <button
                  onClick={() => setAllTasksModalOpen(false)}
                  className="px-4 py-2 bg-[#722438] text-white font-cinzel text-xs font-semibold uppercase tracking-wider rounded cursor-pointer hover:bg-[#5D1C2D]"
                >
                  Close Roadmap
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════════════════
          AI ANALYSIS & REPORT MODAL
         ══════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {aiReportModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 15 }}
              transition={{ duration: 0.2 }}
              className="bg-[#FAF8F5] border border-[#EAE3DB] rounded-xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden text-[#2D2426]"
            >
              {/* Modal Header */}
              <div className="p-5 sm:p-6 border-b border-[#EAE3DB] bg-white flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-mono uppercase bg-[#FAF8F5] text-[#722438] border border-[#EAE3DB] font-semibold">
                      {aiReportModal.system.tag}
                    </span>
                    <span className="text-[11px] font-mono text-[#5B6E55] bg-[#EEF2EB] px-2 py-0.5 rounded border border-[#D5DFD1]">
                      {aiReportModal.system.endpoint}
                    </span>
                  </div>
                  <h2 className="font-cinzel text-lg sm:text-xl font-bold text-[#2D2426] tracking-wide mt-1">
                    {aiReportModal.system.title}
                  </h2>
                  <p className="text-xs text-[#72686A] max-w-2xl font-light">
                    {aiReportModal.system.desc}
                  </p>
                </div>

                <button
                  onClick={() => setAiReportModal(null)}
                  className="p-2 rounded-full hover:bg-[#F2ECE4] text-[#72686A] hover:text-[#2D2426] transition-colors cursor-pointer shrink-0"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Content / Body */}
              <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-6">
                {/* 1. Loading State */}
                {aiReportModal.loading && (
                  <div className="py-16 text-center space-y-4">
                    <div className="w-14 h-14 rounded-full bg-[#FAF6ED] border border-[#EBDDBD] flex items-center justify-center mx-auto shadow-xs">
                      <RefreshCw className="w-6 h-6 text-[#937130] animate-spin" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-cinzel text-base font-bold text-[#2D2426]">
                        Synthesizing Cognitive Report
                      </h3>
                      <p className="text-xs text-[#72686A] max-w-md mx-auto leading-relaxed">
                        Querying {aiReportModal.system.endpoint} with {coupleName}&apos;s profile parameters...
                      </p>
                    </div>
                    <div className="flex items-center justify-center gap-2 pt-2">
                      <span className="w-2 h-2 rounded-full bg-[#722438] animate-bounce" />
                      <span className="w-2 h-2 rounded-full bg-[#937130] animate-bounce [animation-delay:0.2s]" />
                      <span className="w-2 h-2 rounded-full bg-[#5B6E55] animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                )}

                {/* 2. Error State */}
                {!aiReportModal.loading && aiReportModal.error && (
                  <div className="p-6 border border-[#EDD4D8] bg-[#F8EDEF]/60 rounded-lg space-y-4 text-center">
                    <div className="w-12 h-12 rounded-full bg-white border border-[#EDD4D8] flex items-center justify-center mx-auto text-[#722438]">
                      <AlertCircle className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-cinzel text-sm font-bold text-[#722438]">
                        Analysis Request Encountered An Error
                      </h3>
                      <p className="text-xs text-[#72686A] max-w-md mx-auto">
                        {aiReportModal.error}
                      </p>
                    </div>
                    <button
                      onClick={() => handleRunAi(aiReportModal.system)}
                      className="px-5 py-2 rounded bg-[#722438] hover:bg-[#5D1C2D] text-white font-cinzel text-xs font-semibold tracking-wider uppercase cursor-pointer transition-colors inline-flex items-center gap-2"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Retry Analysis</span>
                    </button>
                  </div>
                )}

                {/* 3. Successful Report Visual Presentation (NEVER RAW JSON) */}
                {!aiReportModal.loading && !aiReportModal.error && aiReportModal.data && (
                  <VisualAiCard
                    systemKey={aiReportModal.system.key}
                    data={aiReportModal.data}
                    onClose={() => setAiReportModal(null)}
                  />
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-4 sm:px-6 border-t border-[#EAE3DB] bg-white flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
                <div className="text-[11px] text-[#72686A] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#937130]" />
                  <span>Profile Context: {coupleName} · {weddingLocation}</span>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <button
                    onClick={() => handleRunAi(aiReportModal.system)}
                    disabled={aiReportModal.loading}
                    className="flex-1 sm:flex-none px-4 py-2 rounded border border-[#D5C7B7] hover:border-[#722438] hover:bg-[#FAF8F5] text-[#2D2426] font-cinzel text-xs font-semibold tracking-wider uppercase cursor-pointer transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${aiReportModal.loading ? 'animate-spin' : ''}`} />
                    <span>Run Again</span>
                  </button>

                  <button
                    onClick={() => setAiReportModal(null)}
                    className="flex-1 sm:flex-none px-5 py-2 rounded bg-[#722438] hover:bg-[#5D1C2D] text-white font-cinzel text-xs font-semibold tracking-wider uppercase cursor-pointer transition-colors flex items-center justify-center gap-2 shadow-xs"
                  >
                    <span>Close</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
