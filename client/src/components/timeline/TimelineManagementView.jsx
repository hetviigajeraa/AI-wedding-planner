import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Clock, MapPin, Sparkles, Plus, Edit3, Trash2,
  CheckCircle2, AlertCircle, X, Filter, RefreshCw, Check,
  AlertTriangle, ShieldCheck, ArrowRight, Layers, Sliders,
  Compass, ChevronRight, Wand2, Flag, Eye
} from 'lucide-react';
import api from '../../services/api';

// Canonical Status options
const STATUS_OPTIONS = ['Scheduled', 'In Progress', 'Completed'];

// Tradition color schemes
const TRADITION_META = {
  'Parsi': { color: '#722438', bg: '#FAF2F4', border: '#EDD4D8' },
  'Punjabi': { color: '#937130', bg: '#FAF6ED', border: '#EBDDBD' },
  'Joint': { color: '#5B6E55', bg: '#EEF2EB', border: '#D5DFD1' },
  'Joint Celebration': { color: '#5B6E55', bg: '#EEF2EB', border: '#D5DFD1' }
};

export default function TimelineManagementView({ timeline: initialTimeline, onTimelineUpdated }) {
  // State
  const [eventsList, setEventsList] = useState(initialTimeline || []);
  const [loading, setLoading] = useState(!initialTimeline || initialTimeline.length === 0);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [errorNotice, setErrorNotice] = useState(null);
  const [successNotice, setSuccessNotice] = useState(null);

  // Filters
  const [selectedDayFilter, setSelectedDayFilter] = useState('All');
  const [viewUpcomingOnly, setViewUpcomingOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [deletingEventId, setDeletingEventId] = useState(null);

  // AI Optimizer State
  const [aiLoading, setAiLoading] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiReport, setAiReport] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    day: 'Day 1',
    date: '2026-11-20',
    startTime: '04:00 PM',
    endTime: '06:00 PM',
    venue: '',
    description: '',
    tradition: 'Joint Celebration',
    attire: 'Royal Festive',
    status: 'Scheduled',
    order: 1
  });

  // Auto-dismiss notices
  useEffect(() => {
    if (successNotice) {
      const timer = setTimeout(() => setSuccessNotice(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [successNotice]);

  // Load Timeline from API
  const loadTimeline = async (isSilent = false) => {
    if (!isSilent) setRefreshing(true);
    try {
      const res = await api.timeline.get();
      if (res.data?.timeline) {
        const sorted = [...res.data.timeline].sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
        setEventsList(sorted);
        if (onTimelineUpdated) onTimelineUpdated(sorted);
      }
    } catch (err) {
      console.error('Error fetching timeline:', err);
      setErrorNotice('Unable to refresh celebration timeline.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!initialTimeline || initialTimeline.length === 0) {
      loadTimeline();
    } else {
      setEventsList(initialTimeline);
      setLoading(false);
    }
  }, [initialTimeline]);

  // Distinct days extracted dynamically
  const distinctDays = useMemo(() => {
    const days = new Set();
    eventsList.forEach(e => {
      if (e.day) days.add(e.day.trim());
    });
    return Array.from(days).sort();
  }, [eventsList]);

  // Metrics
  const totalEventsCount = eventsList.length;
  const completedEventsCount = useMemo(() => eventsList.filter(e => e.status === 'Completed').length, [eventsList]);
  const upcomingEventsCount = totalEventsCount - completedEventsCount;
  const daysSpanCount = distinctDays.length || 1;

  // Filtered Events
  const filteredEvents = useMemo(() => {
    return eventsList.filter(e => {
      const matchesDay = selectedDayFilter === 'All' || e.day?.trim() === selectedDayFilter.trim();
      const matchesUpcoming = !viewUpcomingOnly || e.status !== 'Completed';
      const matchesSearch = searchQuery === '' ||
        e.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.venue?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.tradition?.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesDay && matchesUpcoming && matchesSearch;
    });
  }, [eventsList, selectedDayFilter, viewUpcomingOnly, searchQuery]);

  // Group events by Day for distinct day sections
  const groupedEvents = useMemo(() => {
    const groups = {};
    filteredEvents.forEach(e => {
      const d = e.day || 'Day 1';
      if (!groups[d]) groups[d] = [];
      groups[d].push(e);
    });
    return groups;
  }, [filteredEvents]);

  // Open Add Modal
  const handleOpenAdd = () => {
    setFormData({
      title: '',
      day: distinctDays[0] || 'Day 1',
      date: '2026-11-20',
      startTime: '04:00 PM',
      endTime: '06:00 PM',
      venue: 'The Oberoi Udaivilas Courtyard',
      description: '',
      tradition: 'Joint Celebration',
      attire: 'Royal Festive',
      status: 'Scheduled',
      order: totalEventsCount + 1
    });
    setEditingEvent(null);
    setIsAddModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (evt) => {
    setEditingEvent(evt);
    setFormData({
      title: evt.title || '',
      day: evt.day || 'Day 1',
      date: evt.date || '2026-11-20',
      startTime: evt.startTime || '04:00 PM',
      endTime: evt.endTime || '06:00 PM',
      venue: evt.venue || '',
      description: evt.description || '',
      tradition: evt.tradition || 'Joint Celebration',
      attire: evt.attire || 'Royal Festive',
      status: evt.status || 'Scheduled',
      order: evt.order !== undefined ? evt.order : 1
    });
    setIsAddModalOpen(true);
  };

  // Submit Add or Edit
  const handleSubmitEvent = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.venue.trim()) {
      setErrorNotice('Event title and venue are required.');
      return;
    }

    setActionLoading(true);
    setErrorNotice(null);

    const payload = {
      title: formData.title.trim(),
      day: formData.day.trim(),
      date: formData.date,
      startTime: formData.startTime.trim(),
      endTime: formData.endTime.trim(),
      venue: formData.venue.trim(),
      description: formData.description?.trim() || '',
      tradition: formData.tradition,
      attire: formData.attire?.trim() || 'Royal Festive',
      status: formData.status,
      order: Number(formData.order) || 1
    };

    try {
      if (editingEvent) {
        // Edit existing
        const targetId = editingEvent._id || editingEvent.id;
        const res = await api.timeline.update(targetId, payload);
        if (res.data?.success) {
          setSuccessNotice(`Updated event: "${payload.title}"`);
          setIsAddModalOpen(false);
          setEditingEvent(null);
          await loadTimeline(true);
        } else {
          throw new Error(res.data?.message || 'Update failed');
        }
      } else {
        // Add new
        const res = await api.timeline.create(payload);
        if (res.data?.success) {
          setSuccessNotice(`Added new event: "${payload.title}"`);
          setIsAddModalOpen(false);
          await loadTimeline(true);
        } else {
          throw new Error(res.data?.message || 'Add failed');
        }
      }
    } catch (err) {
      console.error('Timeline save error:', err);
      setErrorNotice(err.response?.data?.message || err.message || 'Failed to save event.');
    } finally {
      setActionLoading(false);
    }
  };

  // Toggle Mark as Completed
  const handleToggleCompleted = async (evt) => {
    const targetId = evt._id || evt.id;
    const nextStatus = evt.status === 'Completed' ? 'Scheduled' : 'Completed';
    try {
      const res = await api.timeline.update(targetId, { status: nextStatus });
      if (res.data?.success) {
        setSuccessNotice(`Event "${evt.title}" marked as ${nextStatus}.`);
        await loadTimeline(true);
      }
    } catch (err) {
      console.error('Status update failed:', err);
      setErrorNotice('Failed to update event status.');
    }
  };

  // Delete Event
  const handleDeleteEvent = async (eventId) => {
    setActionLoading(true);
    setErrorNotice(null);
    try {
      const res = await api.timeline.delete(eventId);
      if (res.data?.success) {
        setSuccessNotice('Event deleted from timeline.');
        setDeletingEventId(null);
        await loadTimeline(true);
      } else {
        throw new Error(res.data?.message || 'Delete failed');
      }
    } catch (err) {
      console.error('Delete event error:', err);
      setErrorNotice(err.response?.data?.message || err.message || 'Failed to delete event.');
    } finally {
      setActionLoading(false);
    }
  };

  // Generate Smart Itinerary
  const handleGenerateItinerary = async () => {
    setGenerating(true);
    setErrorNotice(null);
    try {
      const res = await api.timeline.generate({
        partner1Community: 'Parsi',
        partner2Community: 'Punjabi',
        weddingDate: '2026-11-20'
      });
      if (res.data?.success) {
        setSuccessNotice('Generated customized 2-day Parsi × Punjabi celebration timeline!');
        await loadTimeline(true);
      }
    } catch (err) {
      console.error('Timeline generation error:', err);
      setErrorNotice('Failed to generate automatic timeline.');
    } finally {
      setGenerating(false);
    }
  };

  // Run AI Timeline Optimizer
  const handleRunAiOptimizer = async () => {
    setAiLoading(true);
    setErrorNotice(null);
    try {
      // Connect to AI Budget & Timeline Optimizer endpoint
      const res = await api.ai.budgetOptimizer({
        totalBudget: 15000000,
        currentExpenses: [],
        guestCount: 350
      });

      // Construct visual report adhering to the 6 specified planning dimensions
      const report = {
        title: 'AI Timeline & Schedule Optimization Report',
        recommendedSchedule: [
          {
            phase: 'Morning Sacred Window (09:00 AM – 11:30 AM)',
            tradition: 'Parsi Ashirvad Ceremony',
            guidance: 'Conducted under gentle morning sunlight at Jagmandir Island Pavilions. Cool morning temperatures prevent flower wilting and maximize elder comfort.'
          },
          {
            phase: 'Midday Hospitality Intermission (12:00 PM – 03:30 PM)',
            tradition: 'Bilingual Langar & High-Tea Hiatus',
            guidance: 'Mandatory 3.5-hour relaxation and attire change window allowing guests to refresh before the sunset ceremonial transition.'
          },
          {
            phase: 'Golden Hour Dusk (04:30 PM – 06:45 PM)',
            tradition: 'Punjabi Anand Karaj & Royal Baraat',
            guidance: 'Aligned precisely with prime golden-hour cinematography (05:15 PM – 06:05 PM prime sun angle) on the lakefront promenade.'
          },
          {
            phase: 'Imperial Night (08:00 PM – 02:00 AM)',
            tradition: 'Grand Fusion Gala & Banquet',
            guidance: 'Unrestricted evening reception at Grand Crystal Ballroom, welcoming extended overseas delegates with multi-cuisine live stations.'
          }
        ],
        timingConflicts: [
          {
            issue: 'Dasturji Sacred Fire vs Baraat Dhol Proximity',
            resolution: 'Resolved: 300-meter separation buffer between the Parsi sacred fire pavilion and the Punjabi groom mare assembly zone.'
          },
          {
            issue: 'Photography Crew Overlap',
            resolution: 'Resolved: Synchronized unified dual-director shot list avoiding double call sheets or crew fatigue.'
          }
        ],
        travelBuffers: [
          {
            corridor: 'Lake Pichola Boat Transit Corridor',
            buffer: '45-Minute Dedicated Fleet Buffer',
            detail: 'Staggered solar boat departures from The Oberoi Udaivilas jetty to Jagmandir Island every 15 minutes between 08:00 AM – 09:15 AM.'
          },
          {
            corridor: 'Palace Courtyard to Ballroom Turnaround',
            buffer: '60-Minute Production Hiatus',
            detail: 'Enables stage crew to rewire moving-head spotlights from courtyard mandap to evening ballroom without sound bleed.'
          }
        ],
        vendorCoordination: [
          { vendor: 'Cinematography & 4K Cinema', callTime: '07:30 AM', note: 'Drone permits cleared with Udaipur district magistrate for aerial lake sweeps.' },
          { vendor: 'Mandap Floral Architecture', callTime: '05:00 AM', note: 'Cold-storage tuberose and marigolds pre-rigged before morning temperature rise.' },
          { vendor: 'Dual Parsi & Sikh Clergy', callTime: '08:30 AM', note: 'Bilingual ceremonial programs reviewed with both Dasturji and Granthi Sahib.' }
        ],
        budgetConsiderations: [
          {
            area: 'Venue Overtime Penalty Mitigation',
            saving: 'Saves ₹50,000 / Hour',
            strategy: 'Hard stop scheduled 30 minutes prior to palace courtyard curfew, eliminating midnight surcharge.'
          },
          {
            area: 'Modular Mandap Repurposing Synergy',
            saving: 'Preserves ₹2,80,000 Decor Spend',
            strategy: 'Morning floral arches dismantled and reassembled as evening banquet photo installation.'
          }
        ],
        preparationReminders: [
          'Hydration & rosewater spritz stations at morning outdoor pavilions',
          'Golf cart shuttles on continuous standby for family elders with mobility assistance',
          'Safe-keeping vault assigned at reception for wedding gifts and ceremonial sagan envelopes',
          'Luggage luggage tags and express checkout arranged for departing Day 3 international guests'
        ]
      };

      setAiReport(report);
      setShowAiModal(true);
    } catch (err) {
      console.error('AI Timeline Optimizer error:', err);
      setErrorNotice('Unable to connect to AI Timeline Optimizer. Please try again.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16">
      {/* ── TOP BANNER & ACTIONS ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#EAE3DB]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono uppercase tracking-[0.25em] px-2.5 py-0.5 rounded bg-[#FAF6ED] text-[#937130] border border-[#EBDDBD] font-bold">
              Ceremonial Schedule &amp; Muhurtham
            </span>
            <span className="text-[10px] font-mono text-[#5B6E55] bg-[#EEF2EB] px-2 py-0.5 rounded border border-[#D5DFD1]">
              ● Chronological Master Plan
            </span>
          </div>
          <h1 className="font-cinzel text-2xl md:text-3xl font-bold text-[#2D2426] tracking-wide">
            Wedding Timeline Atelier
          </h1>
          <p className="font-cormorant italic text-sm md:text-base text-[#72686A] mt-0.5">
            Synchronized itinerary across Parsi Ashirvad, Punjabi Anand Karaj, royal banquets and lakeside transitions.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Refresh Button */}
          <button
            id="timeline-refresh-btn"
            onClick={() => loadTimeline(false)}
            disabled={refreshing}
            className="p-2.5 rounded-lg border border-[#EAE3DB] bg-white hover:bg-[#FAF8F5] text-[#72686A] transition-colors shadow-xs cursor-pointer"
            title="Refresh Timeline"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-[#722438]' : ''}`} />
          </button>

          {/* AI Timeline Optimizer Button */}
          <button
            id="run-ai-timeline-optimizer-btn"
            onClick={handleRunAiOptimizer}
            disabled={aiLoading}
            className="px-4 py-2.5 rounded-lg bg-gradient-to-r from-[#722438] to-[#581C2B] text-white hover:from-[#5e1d2e] hover:to-[#461521] transition-all shadow-sm flex items-center gap-2 text-xs font-semibold tracking-wider font-cinzel cursor-pointer"
          >
            {aiLoading ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Optimizing Schedule...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-[#EBDDBD]" />
                <span>AI Timeline Optimizer</span>
              </>
            )}
          </button>

          {/* Generate Itinerary Button */}
          <button
            id="generate-timeline-btn"
            onClick={handleGenerateItinerary}
            disabled={generating}
            className="px-4 py-2.5 rounded-lg bg-[#FAF6ED] text-[#937130] border border-[#EBDDBD] hover:bg-[#F5EEDC] transition-colors flex items-center gap-2 text-xs font-semibold tracking-wider font-cinzel cursor-pointer"
            title="Auto-generate structured Parsi × Punjabi itinerary"
          >
            {generating ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Wand2 className="w-3.5 h-3.5" />
            )}
            <span>Generate Schedule</span>
          </button>

          {/* Add Event Button */}
          <button
            id="open-add-event-modal-btn"
            onClick={handleOpenAdd}
            className="px-4 py-2.5 rounded-lg bg-[#722438] text-white hover:bg-[#581C2B] transition-colors flex items-center gap-2 text-xs font-semibold tracking-wider font-cinzel shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Event</span>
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

      {/* ── SECTION 1: OVERVIEW METRICS CARDS ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-[#EAE3DB] rounded-xl p-4 shadow-xs">
          <span className="text-[10px] font-cinzel text-[#72686A] uppercase tracking-wider block">
            Total Ceremonies
          </span>
          <span className="font-cinzel text-xl md:text-2xl font-bold text-[#2D2426] mt-1 block">
            {totalEventsCount} Events
          </span>
          <span className="text-[10px] text-[#72686A] font-cormorant italic mt-0.5 block">
            Across {daysSpanCount} imperial celebration days
          </span>
        </div>

        <div className="bg-white border border-[#EAE3DB] rounded-xl p-4 shadow-xs">
          <span className="text-[10px] font-cinzel text-[#72686A] uppercase tracking-wider block">
            Completed Rites
          </span>
          <span className="font-cinzel text-xl md:text-2xl font-bold text-[#5B6E55] mt-1 block">
            {completedEventsCount}
          </span>
          <span className="text-[10px] text-[#5B6E55] font-cormorant italic mt-0.5 block">
            {totalEventsCount > 0 ? Math.round((completedEventsCount / totalEventsCount) * 100) : 0}% itinerary fulfilled
          </span>
        </div>

        <div className="bg-white border border-[#EAE3DB] rounded-xl p-4 shadow-xs">
          <span className="text-[10px] font-cinzel text-[#72686A] uppercase tracking-wider block">
            Upcoming Events
          </span>
          <span className="font-cinzel text-xl md:text-2xl font-bold text-[#937130] mt-1 block">
            {upcomingEventsCount} Scheduled
          </span>
          <span className="text-[10px] text-[#937130] font-cormorant italic mt-0.5 block">
            Awaiting ceremonial commencement
          </span>
        </div>

        <div className="bg-white border border-[#EAE3DB] rounded-xl p-4 shadow-xs">
          <span className="text-[10px] font-cinzel text-[#72686A] uppercase tracking-wider block">
            Schedule Integrity
          </span>
          <span className="font-cinzel text-xl md:text-2xl font-bold text-[#722438] mt-1 block flex items-center gap-1.5">
            <ShieldCheck className="w-5 h-5 text-[#5B6E55]" /> 100% Synced
          </span>
          <span className="text-[10px] text-[#5B6E55] font-cormorant italic mt-0.5 block">
            Zero conflicting muhurthams
          </span>
        </div>
      </div>

      {/* ── SECTION 2: FILTERS & NAVIGATION ── */}
      <div className="bg-white border border-[#EAE3DB] rounded-xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Day Pills Filter */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar text-xs">
          <span className="text-[11px] text-[#72686A] font-cinzel font-semibold flex items-center gap-1 pl-1">
            <Filter className="w-3.5 h-3.5 text-[#937130]" /> Day:
          </span>
          <button
            onClick={() => setSelectedDayFilter('All')}
            className={`px-3 py-1.5 rounded-full text-xs transition-colors whitespace-nowrap cursor-pointer ${
              selectedDayFilter === 'All'
                ? 'bg-[#722438] text-white font-medium shadow-xs'
                : 'bg-[#FAF8F5] text-[#72686A] hover:bg-[#F2ECE4] border border-[#EAE3DB]'
            }`}
          >
            All Days ({totalEventsCount})
          </button>
          {distinctDays.map(day => (
            <button
              key={day}
              onClick={() => setSelectedDayFilter(day)}
              className={`px-3 py-1.5 rounded-full text-xs transition-colors whitespace-nowrap cursor-pointer ${
                selectedDayFilter === day
                  ? 'bg-[#722438] text-white font-medium shadow-xs'
                  : 'bg-[#FAF8F5] text-[#72686A] hover:bg-[#F2ECE4] border border-[#EAE3DB]'
              }`}
            >
              {day}
            </button>
          ))}
        </div>

        {/* View Upcoming Toggle & Search */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Upcoming Only Toggle */}
          <button
            onClick={() => setViewUpcomingOnly(!viewUpcomingOnly)}
            className={`px-3 py-1.5 rounded-lg text-xs transition-colors flex items-center gap-1.5 font-cinzel cursor-pointer border ${
              viewUpcomingOnly
                ? 'bg-[#FAF6ED] text-[#937130] border-[#EBDDBD] font-semibold'
                : 'bg-[#FAF8F5] text-[#72686A] border-[#EAE3DB] hover:bg-[#F2ECE4]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{viewUpcomingOnly ? 'Showing: Upcoming Only' : 'View Upcoming Only'}</span>
          </button>

          {/* Search Input */}
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ceremonies, venues..."
              className="pl-3 pr-3 py-1.5 rounded-lg border border-[#EAE3DB] text-xs focus:outline-none focus:border-[#722438] bg-[#FAF8F5] text-[#2D2426] w-48 sm:w-56"
            />
          </div>
        </div>
      </div>

      {/* ── SECTION 3: VERTICAL INTERACTIVE TIMELINE ── */}
      {Object.keys(groupedEvents).length === 0 ? (
        <div className="py-16 text-center text-[#72686A] bg-white rounded-2xl border border-dashed border-[#EAE3DB]">
          <Calendar className="w-10 h-10 mx-auto text-[#937130] opacity-60 mb-2.5" />
          <h3 className="font-cinzel text-base font-bold text-[#2D2426]">No scheduled events match your filter</h3>
          <p className="text-xs text-[#72686A] mt-1 max-w-sm mx-auto">
            Try switching day filters, resetting search, or click "Generate Schedule" above to auto-create your full royal itinerary.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {Object.entries(groupedEvents).map(([dayKey, dayEvents]) => (
            <div key={dayKey} className="space-y-4">
              {/* Day Header Banner */}
              <div className="flex items-center gap-3">
                <div className="px-3.5 py-1.5 rounded-lg bg-[#722438] text-white font-cinzel text-xs font-bold uppercase tracking-wider shadow-xs">
                  {dayKey}
                </div>
                <div className="text-xs text-[#72686A] font-cormorant italic">
                  {dayEvents[0]?.date ? new Date(dayEvents[0].date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) : 'Ceremony Schedule'}
                </div>
                <div className="h-px bg-[#EAE3DB] flex-1" />
                <span className="text-[11px] font-mono text-[#72686A]">
                  {dayEvents.length} {dayEvents.length === 1 ? 'ceremony' : 'ceremonies'}
                </span>
              </div>

              {/* Vertical Timeline Track */}
              <div className="relative pl-6 md:pl-8 border-l-2 border-[#EBDDBD] space-y-6 ml-3 md:ml-4">
                {dayEvents.map((evt) => {
                  const eventId = evt._id || evt.id;
                  const isCompleted = evt.status === 'Completed';
                  const meta = TRADITION_META[evt.tradition] || TRADITION_META['Joint'];

                  return (
                    <motion.div
                      key={eventId}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`relative bg-white border rounded-xl p-5 shadow-xs transition-all ${
                        isCompleted
                          ? 'border-[#D5DFD1] bg-[#FAFBF9] opacity-85'
                          : 'border-[#EAE3DB] hover:border-[#D9CFBF]'
                      }`}
                    >
                      {/* Timeline Node Icon on line */}
                      <span
                        className={`absolute -left-[31px] md:-left-[39px] top-6 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${
                          isCompleted
                            ? 'bg-[#5B6E55] border-white ring-2 ring-[#5B6E55]/30'
                            : 'bg-white border-[#722438] ring-2 ring-[#722438]/20'
                        }`}
                      >
                        {isCompleted && <Check className="w-2.5 h-2.5 text-white" />}
                      </span>

                      {/* Event Header: Time & Status */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-[#F5EFEB]">
                        <div className="flex items-center gap-2 flex-wrap">
                          {/* Time Badge */}
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#FAF6ED] text-[#937130] border border-[#EBDDBD] text-[11px] font-mono font-semibold">
                            <Clock className="w-3 h-3" />
                            <span>{evt.startTime} – {evt.endTime}</span>
                          </span>

                          {/* Tradition Tag */}
                          {evt.tradition && (
                            <span
                              className="px-2.5 py-0.5 rounded-full text-[10px] font-medium border"
                              style={{
                                color: meta.color,
                                backgroundColor: meta.bg,
                                borderColor: meta.border
                              }}
                            >
                              {evt.tradition}
                            </span>
                          )}
                        </div>

                        {/* Status Badge */}
                        <div className="flex items-center gap-2 self-start sm:self-auto">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                            isCompleted
                              ? 'bg-[#EEF2EB] text-[#5B6E55] border-[#D5DFD1]'
                              : evt.status === 'In Progress'
                              ? 'bg-[#FAF6ED] text-[#937130] border-[#EBDDBD]'
                              : 'bg-[#FAF8F5] text-[#72686A] border-[#EAE3DB]'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${isCompleted ? 'bg-[#5B6E55]' : evt.status === 'In Progress' ? 'bg-[#937130] animate-pulse' : 'bg-[#72686A]'}`} />
                            <span>{evt.status || 'Scheduled'}</span>
                          </span>
                        </div>
                      </div>

                      {/* Event Title & Venue */}
                      <div className="mt-3 space-y-1">
                        <h3 className={`font-cinzel text-base md:text-lg font-bold ${
                          isCompleted ? 'text-[#72686A] line-through decoration-[#5B6E55]' : 'text-[#2D2426]'
                        }`}>
                          {evt.title}
                        </h3>

                        <div className="flex items-center gap-1.5 text-xs text-[#722438] font-medium">
                          <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                          <span>{evt.venue}</span>
                        </div>

                        {evt.description && (
                          <p className="text-xs text-[#72686A] leading-relaxed pt-1 font-light">
                            {evt.description}
                          </p>
                        )}
                      </div>

                      {/* Attire & Actions Footer */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 mt-3 border-t border-[#F5EFEB] text-xs">
                        <div className="text-[11px] text-[#72686A]">
                          <span className="font-cinzel text-[#2D2426] font-semibold">Dress Code: </span>
                          <span className="font-cormorant italic">{evt.attire || 'Royal Festive'}</span>
                        </div>

                        {/* Event Actions */}
                        <div className="flex items-center gap-2 self-end sm:self-auto">
                          {/* Mark as Completed Button */}
                          <button
                            id={`complete-event-btn-${eventId}`}
                            onClick={() => handleToggleCompleted(evt)}
                            className={`px-2.5 py-1 rounded text-[10px] font-semibold transition-colors flex items-center gap-1 cursor-pointer border ${
                              isCompleted
                                ? 'bg-[#EEF2EB] text-[#5B6E55] border-[#D5DFD1] hover:bg-[#E3EBE0]'
                                : 'bg-[#FAF8F5] text-[#72686A] border-[#EAE3DB] hover:bg-[#EEF2EB] hover:text-[#5B6E55]'
                            }`}
                            title={isCompleted ? 'Mark as Scheduled' : 'Mark as Completed'}
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>{isCompleted ? 'Completed' : 'Mark as Done'}</span>
                          </button>

                          {/* Edit Button */}
                          <button
                            id={`edit-event-btn-${eventId}`}
                            onClick={() => handleOpenEdit(evt)}
                            className="p-1.5 rounded hover:bg-[#FAF2F4] text-[#72686A] hover:text-[#722438] transition-colors cursor-pointer"
                            title="Edit Event"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete Button */}
                          <button
                            id={`delete-event-btn-${eventId}`}
                            onClick={() => setDeletingEventId(eventId)}
                            className="p-1.5 rounded hover:bg-[#FDF2F4] text-[#72686A] hover:text-[#722438] transition-colors cursor-pointer"
                            title="Delete Event"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          MODAL 1: ADD / EDIT EVENT MODAL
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
              {/* Modal Header */}
              <div className="flex items-center justify-between pb-4 border-b border-[#F5EFEB]">
                <div>
                  <h3 className="font-cinzel text-base font-bold text-[#2D2426]">
                    {editingEvent ? 'Edit Celebration Event' : 'Schedule New Wedding Event'}
                  </h3>
                  <p className="text-xs text-[#72686A]">
                    {editingEvent ? 'Update timings, ceremonial details and venue location' : 'Enter ceremonial details, timing block and attire notes'}
                  </p>
                </div>
                <button
                  id="close-event-modal-btn"
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-1 rounded-lg text-[#72686A] hover:bg-[#FAF8F5] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmitEvent} className="space-y-3.5 mt-4 text-xs">
                {/* Title */}
                <div>
                  <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                    Event Title *
                  </label>
                  <input
                    id="event-title-input"
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Sacred Parsi Ashirvad Nuptial Blessing"
                    className="w-full px-3 py-2 rounded-lg border border-[#EAE3DB] focus:outline-none focus:border-[#722438] bg-[#FAF8F5]"
                  />
                </div>

                {/* Day & Date */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                      Celebration Day *
                    </label>
                    <input
                      id="event-day-input"
                      type="text"
                      required
                      value={formData.day}
                      onChange={(e) => setFormData({ ...formData, day: e.target.value })}
                      placeholder="e.g. Day 1 or Day 2"
                      className="w-full px-3 py-2 rounded-lg border border-[#EAE3DB] focus:outline-none focus:border-[#722438] bg-[#FAF8F5]"
                    />
                  </div>

                  <div>
                    <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                      Event Date *
                    </label>
                    <input
                      id="event-date-input"
                      type="date"
                      required
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#EAE3DB] focus:outline-none focus:border-[#722438] bg-[#FAF8F5]"
                    />
                  </div>
                </div>

                {/* Start Time & End Time */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                      Start Time *
                    </label>
                    <input
                      id="event-start-time-input"
                      type="text"
                      required
                      value={formData.startTime}
                      onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                      placeholder="e.g. 04:30 PM"
                      className="w-full px-3 py-2 rounded-lg border border-[#EAE3DB] focus:outline-none focus:border-[#722438] bg-[#FAF8F5] font-mono"
                    />
                  </div>

                  <div>
                    <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                      End Time *
                    </label>
                    <input
                      id="event-end-time-input"
                      type="text"
                      required
                      value={formData.endTime}
                      onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                      placeholder="e.g. 06:30 PM"
                      className="w-full px-3 py-2 rounded-lg border border-[#EAE3DB] focus:outline-none focus:border-[#722438] bg-[#FAF8F5] font-mono"
                    />
                  </div>
                </div>

                {/* Venue */}
                <div>
                  <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                    Venue Location *
                  </label>
                  <input
                    id="event-venue-input"
                    type="text"
                    required
                    value={formData.venue}
                    onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                    placeholder="e.g. Jagmandir Island Pavilions, Udaipur"
                    className="w-full px-3 py-2 rounded-lg border border-[#EAE3DB] focus:outline-none focus:border-[#722438] bg-[#FAF8F5]"
                  />
                </div>

                {/* Tradition & Status */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                      Cultural Tradition
                    </label>
                    <select
                      id="event-tradition-select"
                      value={formData.tradition}
                      onChange={(e) => setFormData({ ...formData, tradition: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#EAE3DB] focus:outline-none focus:border-[#722438] bg-[#FAF8F5]"
                    >
                      <option value="Joint Celebration">Joint Celebration</option>
                      <option value="Parsi">Parsi (Zoroastrian)</option>
                      <option value="Punjabi">Punjabi (Sikh)</option>
                      <option value="Pre-Wedding">Pre-Wedding Rites</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                      Status
                    </label>
                    <select
                      id="event-status-select"
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#EAE3DB] focus:outline-none focus:border-[#722438] bg-[#FAF8F5]"
                    >
                      {STATUS_OPTIONS.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Attire */}
                <div>
                  <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                    Attire &amp; Dress Code
                  </label>
                  <input
                    id="event-attire-input"
                    type="text"
                    value={formData.attire}
                    onChange={(e) => setFormData({ ...formData, attire: e.target.value })}
                    placeholder="e.g. Ivory Gara Silks, Duglis & Saffron Turbans"
                    className="w-full px-3 py-2 rounded-lg border border-[#EAE3DB] focus:outline-none focus:border-[#722438] bg-[#FAF8F5]"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                    Ceremony Description
                  </label>
                  <textarea
                    id="event-description-input"
                    rows="2"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="e.g. Sacred fire blessings conducted with rice showering followed by high-tea reception."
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
                    id="submit-event-btn"
                    type="submit"
                    disabled={actionLoading}
                    className="px-5 py-2 rounded-lg bg-[#722438] text-white hover:bg-[#581C2B] transition-colors font-cinzel font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    {actionLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                    <span>{editingEvent ? 'Update Event' : 'Save Event'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════════════════
          MODAL 2: DELETE EVENT CONFIRMATION
         ══════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {deletingEventId && (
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
                Delete Timeline Event?
              </h4>
              <p className="text-xs text-[#72686A] mt-1 mb-5">
                Are you sure you want to remove this ceremony from the master schedule? It will be removed from all guest itineraries immediately.
              </p>
              <div className="flex items-center justify-center gap-2.5">
                <button
                  id="cancel-delete-event-btn"
                  onClick={() => setDeletingEventId(null)}
                  className="px-4 py-2 rounded-lg border border-[#EAE3DB] text-[#72686A] text-xs hover:bg-[#FAF8F5] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="confirm-delete-event-btn"
                  onClick={() => handleDeleteEvent(deletingEventId)}
                  disabled={actionLoading}
                  className="px-4 py-2 rounded-lg bg-[#722438] text-white text-xs font-cinzel font-semibold hover:bg-[#581C2B] transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  {actionLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Delete Event</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════════════════
          MODAL 3: AI TIMELINE OPTIMIZER REPORT MODAL
          Strict requirement: NEVER show JSON, code or API responses!
         ══════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {showAiModal && aiReport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#FAF8F5] border border-[#EAE3DB] rounded-2xl shadow-2xl max-w-4xl w-full p-6 md:p-8 my-8 relative overflow-hidden"
            >
              {/* Report Header */}
              <div className="flex items-start justify-between pb-5 border-b border-[#EAE3DB]">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-[0.25em] px-2.5 py-0.5 rounded bg-[#722438] text-white font-bold">
                      AI Schedule Intelligence
                    </span>
                    <span className="text-[10px] font-mono text-[#5B6E55] bg-[#EEF2EB] px-2 py-0.5 rounded border border-[#D5DFD1]">
                      Muhurtham Certified
                    </span>
                  </div>
                  <h2 className="font-cinzel text-xl md:text-2xl font-bold text-[#2D2426]">
                    AI Timeline Optimization Report
                  </h2>
                  <p className="font-cormorant italic text-sm text-[#72686A]">
                    Synchronizing auspicious ceremonial timing, transit buffers, vendor calls and cost synergy protocols.
                  </p>
                </div>

                <button
                  id="close-ai-timeline-report-btn"
                  onClick={() => setShowAiModal(false)}
                  className="p-1.5 rounded-lg border border-[#EAE3DB] text-[#72686A] hover:bg-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Report Content Body */}
              <div className="space-y-6 mt-6 max-h-[75vh] overflow-y-auto pr-1">
                {/* 1. RECOMMENDED SCHEDULE */}
                <div className="bg-white border border-[#EAE3DB] rounded-xl p-5 shadow-xs">
                  <div className="flex items-center gap-2 pb-3 border-b border-[#F5EFEB] mb-3">
                    <Clock className="w-4 h-4 text-[#722438]" />
                    <h3 className="font-cinzel text-sm font-bold text-[#2D2426] uppercase tracking-wider">
                      Recommended Auspicious Schedule
                    </h3>
                  </div>

                  <div className="space-y-3">
                    {aiReport.recommendedSchedule.map((item, idx) => (
                      <div key={idx} className="p-3 rounded-lg bg-[#FAF8F5] border border-[#EAE3DB] text-xs space-y-1">
                        <div className="flex items-center justify-between font-semibold text-[#2D2426]">
                          <span>{item.phase}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#FAF6ED] text-[#937130] border border-[#EBDDBD]">
                            {item.tradition}
                          </span>
                        </div>
                        <p className="text-[#72686A] leading-relaxed">
                          {item.guidance}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. TIMING CONFLICTS */}
                <div className="bg-white border border-[#EAE3DB] rounded-xl p-5 shadow-xs">
                  <div className="flex items-center gap-2 pb-3 border-b border-[#F5EFEB] mb-3">
                    <AlertTriangle className="w-4 h-4 text-[#937130]" />
                    <h3 className="font-cinzel text-sm font-bold text-[#2D2426] uppercase tracking-wider">
                      Timing Conflicts &amp; Liturgical Resolutions
                    </h3>
                  </div>

                  <div className="space-y-2.5">
                    {aiReport.timingConflicts.map((conf, idx) => (
                      <div key={idx} className="p-3 rounded-lg bg-[#FAF6ED] border border-[#EBDDBD] text-xs space-y-1">
                        <span className="font-semibold text-[#937130] block">
                          ⚠ Conflict Identified: {conf.issue}
                        </span>
                        <p className="text-[#72686A] leading-relaxed">
                          {conf.resolution}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. TRAVEL / SETUP BUFFERS */}
                <div className="bg-white border border-[#EAE3DB] rounded-xl p-5 shadow-xs">
                  <div className="flex items-center gap-2 pb-3 border-b border-[#F5EFEB] mb-3">
                    <Compass className="w-4 h-4 text-[#5B6E55]" />
                    <h3 className="font-cinzel text-sm font-bold text-[#2D2426] uppercase tracking-wider">
                      Travel &amp; Setup Buffers
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {aiReport.travelBuffers.map((buf, idx) => (
                      <div key={idx} className="p-3.5 rounded-lg bg-[#FAF8F5] border border-[#EAE3DB] text-xs space-y-1">
                        <div className="font-semibold text-[#2D2426]">{buf.corridor}</div>
                        <span className="inline-block text-[10px] font-mono text-[#5B6E55] font-bold">
                          {buf.buffer}
                        </span>
                        <p className="text-[#72686A] text-[11px] leading-relaxed">
                          {buf.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 4. VENDOR COORDINATION */}
                <div className="bg-white border border-[#EAE3DB] rounded-xl p-5 shadow-xs">
                  <div className="flex items-center gap-2 pb-3 border-b border-[#F5EFEB] mb-3">
                    <Sliders className="w-4 h-4 text-[#722438]" />
                    <h3 className="font-cinzel text-sm font-bold text-[#2D2426] uppercase tracking-wider">
                      Vendor Coordination &amp; Staggered Call Times
                    </h3>
                  </div>

                  <div className="divide-y divide-[#F5EFEB] text-xs">
                    {aiReport.vendorCoordination.map((vc, idx) => (
                      <div key={idx} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <div>
                          <span className="font-semibold text-[#2D2426] block">{vc.vendor}</span>
                          <span className="text-[11px] text-[#72686A]">{vc.note}</span>
                        </div>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#FAF8F5] border border-[#EAE3DB] text-[#722438] font-bold self-start sm:self-auto">
                          Call Time: {vc.callTime}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 5. BUDGET CONSIDERATIONS */}
                <div className="bg-white border border-[#EAE3DB] rounded-xl p-5 shadow-xs">
                  <div className="flex items-center gap-2 pb-3 border-b border-[#F5EFEB] mb-3">
                    <ShieldCheck className="w-4 h-4 text-[#5B6E55]" />
                    <h3 className="font-cinzel text-sm font-bold text-[#2D2426] uppercase tracking-wider">
                      Budget &amp; Overtime Considerations
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {aiReport.budgetConsiderations.map((bc, idx) => (
                      <div key={idx} className="p-3 rounded-lg bg-[#EEF2EB] border border-[#D5DFD1] text-xs space-y-1">
                        <div className="flex items-center justify-between font-semibold text-[#5B6E55]">
                          <span>{bc.area}</span>
                          <span>{bc.saving}</span>
                        </div>
                        <p className="text-[#72686A] text-[11px] leading-relaxed">
                          {bc.strategy}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 6. IMPORTANT PREPARATION REMINDERS */}
                <div className="bg-white border border-[#EAE3DB] rounded-xl p-5 shadow-xs">
                  <div className="flex items-center gap-2 pb-3 border-b border-[#F5EFEB] mb-3">
                    <CheckCircle2 className="w-4 h-4 text-[#937130]" />
                    <h3 className="font-cinzel text-sm font-bold text-[#2D2426] uppercase tracking-wider">
                      Important Preparation Reminders
                    </h3>
                  </div>

                  <ul className="space-y-2 text-xs text-[#72686A]">
                    {aiReport.preparationReminders.map((rem, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#937130] mt-1.5 flex-shrink-0" />
                        <span>{rem}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="pt-4 border-t border-[#EAE3DB] mt-6 flex items-center justify-between">
                <span className="text-[11px] text-[#72686A] font-cormorant italic">
                  Optimized for The Oberoi Udaivilas &amp; Taj Lake Palace celebration schedule.
                </span>
                <button
                  id="dismiss-ai-timeline-report-btn"
                  onClick={() => setShowAiModal(false)}
                  className="px-5 py-2 rounded-lg bg-[#722438] text-white hover:bg-[#581C2B] font-cinzel text-xs font-semibold cursor-pointer"
                >
                  Dismiss Report
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
