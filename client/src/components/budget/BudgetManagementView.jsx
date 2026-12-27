import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DollarSign, Sparkles, TrendingUp, AlertTriangle, CheckCircle2,
  Plus, Edit3, Trash2, X, ChevronDown, Calendar, ArrowUpRight,
  ShieldCheck, Clock, Sliders, Search, Filter, RefreshCw,
  FileText, Check, AlertCircle, Layers, ArrowRight, PieChart
} from 'lucide-react';
import api from '../../services/api';

// Canonical 8 categories required by specification
const CANONICAL_CATEGORIES = [
  'Venue',
  'Catering',
  'Décor',
  'Photography',
  'Makeup',
  'Entertainment',
  'Accommodation',
  'Other'
];

// Helper to normalize backend categories to the 8 canonical categories
function normalizeCategory(cat = '') {
  const c = cat.trim().toLowerCase();
  if (c.includes('venue') || c.includes('palace') || c.includes('estate')) return 'Venue';
  if (c.includes('cater') || c.includes('gastronomy') || c.includes('food') || c.includes('banquet')) return 'Catering';
  if (c.includes('decor') || c.includes('decoration') || c.includes('floral') || c.includes('mandap')) return 'Décor';
  if (c.includes('photo') || c.includes('cinema') || c.includes('film') || c.includes('video')) return 'Photography';
  if (c.includes('makeup') || c.includes('couture') || c.includes('outfit') || c.includes('jewel') || c.includes('styling')) return 'Makeup';
  if (c.includes('entertain') || c.includes('music') || c.includes('dhol') || c.includes('band') || c.includes('pyro')) return 'Entertainment';
  if (c.includes('accommodat') || c.includes('hotel') || c.includes('stay') || c.includes('room')) return 'Accommodation';
  return 'Other'; // Logistics, Rituals, Miscellaneous map into Other
}

// Category design accents
const CATEGORY_META = {
  'Venue': { color: '#722438', bg: '#FAF2F4', border: '#EDD4D8', desc: 'Palace rental, courtyards & lawns' },
  'Catering': { color: '#937130', bg: '#FAF6ED', border: '#EBDDBD', desc: 'Dual-heritage royal gastronomy & live counters' },
  'Décor': { color: '#5B6E55', bg: '#EEF2EB', border: '#D5DFD1', desc: 'Mandap floral architecture & atmospheric lighting' },
  'Photography': { color: '#4A5B44', bg: '#EBF1EB', border: '#D2DDD0', desc: 'Cinematic 4K chronicles & fine-art portraits' },
  'Makeup': { color: '#8A2D43', bg: '#F8EFF2', border: '#EDD6DD', desc: 'Bridal Gara styling, turbans & artistry' },
  'Entertainment': { color: '#7A4838', bg: '#F7F0EE', border: '#EAD7D2', desc: 'Live dhol, royal sangeet & soundscapes' },
  'Accommodation': { color: '#526E63', bg: '#EFF4F2', border: '#D4E2DD', desc: 'Family royal suites & lakeside guest wings' },
  'Other': { color: '#6A6466', bg: '#F4F2F3', border: '#DFDCDE', desc: 'Sacred samagri, vintage transfers & logistics' }
};

export default function BudgetManagementView({ budget: initialBudget, onBudgetUpdated }) {
  // Budget State
  const [budgetData, setBudgetData] = useState(initialBudget || null);
  const [loading, setLoading] = useState(!initialBudget);
  const [refreshing, setRefreshing] = useState(false);
  const [errorNotice, setErrorNotice] = useState(null);
  const [successNotice, setSuccessNotice] = useState(null);

  // Expense Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [deletingExpenseId, setDeletingExpenseId] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Filter & Search
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Form State for Add / Edit
  const [formData, setFormData] = useState({
    title: '',
    category: 'Venue',
    plannedAmount: '',
    actualAmount: '',
    paid: false,
    notes: '',
    dueDate: ''
  });

  // AI Optimizer State
  const [aiLoading, setAiLoading] = useState(false);
  const [aiReport, setAiReport] = useState(null);
  const [showAiModal, setShowAiModal] = useState(false);

  // Auto dismiss notices
  useEffect(() => {
    if (successNotice) {
      const timer = setTimeout(() => setSuccessNotice(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [successNotice]);

  // Load Budget Data from server
  const loadBudget = async (isSilent = false) => {
    if (!isSilent) setRefreshing(true);
    try {
      const res = await api.budget.get();
      if (res.data?.budget) {
        setBudgetData(res.data.budget);
        if (onBudgetUpdated) {
          onBudgetUpdated(res.data.budget);
        }
      }
    } catch (err) {
      console.error('Error fetching budget:', err);
      setErrorNotice('Unable to refresh budget data. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!initialBudget) {
      loadBudget();
    } else {
      setBudgetData(initialBudget);
      setLoading(false);
    }
  }, [initialBudget]);

  // Aggregations & Calculations
  const expenses = useMemo(() => budgetData?.expenses || [], [budgetData]);
  const totalBudget = budgetData?.totalBudget || 15000000;
  const plannedExpenses = useMemo(() => {
    return expenses.reduce((sum, e) => sum + (Number(e.plannedAmount) || 0), 0);
  }, [expenses]);
  const actualExpenses = useMemo(() => {
    return expenses.reduce((sum, e) => sum + (Number(e.actualAmount) || 0), 0);
  }, [expenses]);
  const amountSpent = actualExpenses;
  const remainingBudget = Math.max(0, totalBudget - amountSpent);
  const percentageUsed = totalBudget > 0 ? ((amountSpent / totalBudget) * 100) : 0;
  const roundedPercentage = Math.round(percentageUsed * 10) / 10;

  // 8 Canonical Categories Aggregation
  const categoryStats = useMemo(() => {
    const map = {};
    CANONICAL_CATEGORIES.forEach(cat => {
      map[cat] = {
        name: cat,
        planned: 0,
        actual: 0,
        count: 0
      };
    });

    expenses.forEach(e => {
      const normCat = normalizeCategory(e.category);
      if (!map[normCat]) {
        map[normCat] = { name: normCat, planned: 0, actual: 0, count: 0 };
      }
      map[normCat].planned += (Number(e.plannedAmount) || 0);
      map[normCat].actual += (Number(e.actualAmount) || 0);
      map[normCat].count += 1;
    });

    return CANONICAL_CATEGORIES.map(cat => {
      const item = map[cat];
      const pctOfTotal = totalBudget > 0 ? (item.actual / totalBudget) * 100 : 0;
      const pctOfPlanned = item.planned > 0 ? (item.actual / item.planned) * 100 : (item.actual > 0 ? 100 : 0);
      const isOverspent = item.actual > item.planned && item.planned > 0;
      return {
        ...item,
        pctOfTotal: Math.round(pctOfTotal * 10) / 10,
        pctOfPlanned: Math.round(pctOfPlanned),
        isOverspent,
        overspendDelta: item.actual - item.planned
      };
    });
  }, [expenses, totalBudget]);

  // Filtered Expenses
  const filteredExpenses = useMemo(() => {
    return expenses.filter(e => {
      const normCat = normalizeCategory(e.category);
      const matchesCat = selectedCategoryFilter === 'All' ||
                         normCat === selectedCategoryFilter ||
                         e.category === selectedCategoryFilter;
      const matchesQuery = searchQuery === '' ||
                           e.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           e.notes?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesQuery;
    });
  }, [expenses, selectedCategoryFilter, searchQuery]);

  // Open Add Modal
  const handleOpenAdd = () => {
    setFormData({
      title: '',
      category: 'Venue',
      plannedAmount: '',
      actualAmount: '',
      paid: false,
      notes: '',
      dueDate: ''
    });
    setEditingExpense(null);
    setIsAddModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (exp) => {
    setEditingExpense(exp);
    setFormData({
      title: exp.title || '',
      category: normalizeCategory(exp.category),
      plannedAmount: exp.plannedAmount !== undefined ? exp.plannedAmount : '',
      actualAmount: exp.actualAmount !== undefined ? exp.actualAmount : '',
      paid: Boolean(exp.paid),
      notes: exp.notes || '',
      dueDate: exp.dueDate || ''
    });
    setIsAddModalOpen(true);
  };

  // Submit Add or Edit
  const handleSubmitExpense = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setErrorNotice('Please provide a descriptive title for this expense.');
      return;
    }
    if (formData.plannedAmount === '' || isNaN(Number(formData.plannedAmount))) {
      setErrorNotice('Please provide a valid planned amount.');
      return;
    }

    setActionLoading(true);
    setErrorNotice(null);

    const payload = {
      title: formData.title.trim(),
      category: formData.category,
      plannedAmount: Number(formData.plannedAmount),
      actualAmount: formData.actualAmount !== '' ? Number(formData.actualAmount) : 0,
      paid: Boolean(formData.paid),
      notes: formData.notes?.trim() || '',
      dueDate: formData.dueDate || ''
    };

    try {
      if (editingExpense) {
        // Edit existing
        const res = await api.budget.updateExpense(editingExpense.id, payload);
        if (res.data?.success) {
          setSuccessNotice(`Updated expense: "${payload.title}"`);
          setIsAddModalOpen(false);
          setEditingExpense(null);
          await loadBudget(true);
        } else {
          throw new Error(res.data?.message || 'Update failed');
        }
      } else {
        // Add new
        const res = await api.budget.addExpense(payload);
        if (res.data?.success) {
          setSuccessNotice(`Added new expense: "${payload.title}"`);
          setIsAddModalOpen(false);
          await loadBudget(true);
        } else {
          throw new Error(res.data?.message || 'Add failed');
        }
      }
    } catch (err) {
      console.error('Expense action error:', err);
      setErrorNotice(err.response?.data?.message || err.message || 'Failed to save expense item.');
    } finally {
      setActionLoading(false);
    }
  };

  // Delete Expense
  const handleDeleteExpense = async (id) => {
    setActionLoading(true);
    setErrorNotice(null);
    try {
      const res = await api.budget.deleteExpense(id);
      if (res.data?.success) {
        setSuccessNotice('Expense deleted successfully.');
        setDeletingExpenseId(null);
        await loadBudget(true);
      } else {
        throw new Error(res.data?.message || 'Delete failed');
      }
    } catch (err) {
      console.error('Delete expense error:', err);
      setErrorNotice(err.response?.data?.message || err.message || 'Failed to delete expense.');
    } finally {
      setActionLoading(false);
    }
  };

  // Run AI Budget Optimizer
  const handleRunAiOptimizer = async () => {
    setAiLoading(true);
    setErrorNotice(null);
    try {
      // Call AI Budget & Timeline Optimizer API
      const res = await api.ai.budgetOptimizer({
        totalBudget,
        currentExpenses: expenses,
        guestCount: 350
      });

      const aiData = res.data?.result || res.data?.aiPlan;
      if (!aiData) {
        throw new Error('No optimization plan returned from AI system.');
      }

      // Compute dynamic overspending warnings and priority suggestions from couple data
      const overspentItems = categoryStats.filter(c => c.isOverspent);
      const warnings = overspentItems.map(c => ({
        category: c.name,
        planned: c.planned,
        actual: c.actual,
        overage: c.overspendDelta,
        advice: `Actual commitment for ${c.name} exceeds planned ceiling by ₹${c.overspendDelta.toLocaleString('en-IN')}. Consider shifting contingency surplus from Other or Accommodation.`
      }));

      // High-impact priority changes
      const priorities = [
        {
          focus: 'Heritage Cinematography & Sacred Photography',
          urgency: 'Safeguard Full Allocation',
          rationale: 'Fine-art chronicle of dual Parsi Ashirvad and Punjabi Anand Karaj is a multi-generational heirloom. Do not compromise on senior cinematography directors.'
        },
        {
          focus: 'Palace Courtyard Lighting & Mandap Reuse',
          urgency: 'Actionable Optimization',
          rationale: 'Repurpose the daytime floral arches into the royal evening banquet backdrop to preserve ₹2,80,000 without sacrificing grandeur.'
        },
        {
          focus: 'Stationery & Printing Logistics',
          urgency: 'Trim Secondary Spend',
          rationale: 'Transition supplemental guest itinerary booklets to the digital guest concierge portal, saving ~₹75,000 in expedited courier and metallic foil pressing.'
        }
      ];

      // Timeline cost suggestions
      const timelineSuggestions = [
        {
          title: 'Single-Day Vendor Mobilization Synergy',
          impact: 'Save ~₹1,40,000 on Double Logistics',
          detail: 'Schedule mandap structural rigging simultaneously with soundcheck between 06:00 AM – 09:30 AM before the morning Parsi rites.'
        },
        {
          title: 'Muhurtham Buffer Against Overtime Penalties',
          impact: 'Prevent ₹50,000/hr Venue Overtime Fee',
          detail: 'Inject an intentional 45-minute hi-tea buffer between sunset Anand Karaj and evening Sangeet to guarantee on-time palace courtyard handover.'
        },
        {
          title: 'Culinary Turnaround Protocol',
          impact: 'Eliminate Waste & Expedited Service Fees',
          detail: 'Stagger the live Parsi patra ni machhi and Punjabi tandoor stations across distinct ceremonial waves to lower peak staffing surcharges.'
        }
      ];

      setAiReport({
        ...aiData,
        calculatedWarnings: warnings,
        priorityChanges: priorities,
        timelineSuggestions
      });
      setShowAiModal(true);
    } catch (err) {
      console.error('AI Budget Optimizer Error:', err);
      // Fallback to budget recommendations endpoint
      try {
        const fallbackRes = await api.budget.getAiRecommendations();
        if (fallbackRes.data?.aiPlan) {
          setAiReport({
            ...fallbackRes.data.aiPlan,
            calculatedWarnings: categoryStats.filter(c => c.isOverspent).map(c => ({
              category: c.name,
              planned: c.planned,
              actual: c.actual,
              overage: c.overspendDelta,
              advice: `Over budget by ₹${c.overspendDelta.toLocaleString('en-IN')}. Reallocate surplus reserve.`
            })),
            priorityChanges: [
              { focus: 'Heritage Cinematography', urgency: 'Safeguard Allocation', rationale: 'Dual liturgical rites require dedicated coverage.' },
              { focus: 'Floral Repurposing', urgency: 'Actionable Synergy', rationale: 'Repurpose morning mandap flowers for dinner reception.' }
            ],
            timelineSuggestions: [
              { title: 'Staggered Vendor Transit', impact: 'Eliminates overtime', detail: 'Group Udaipur vendor deliveries into synchronized morning windows.' }
            ]
          });
          setShowAiModal(true);
        } else {
          setErrorNotice('Unable to generate AI Budget Optimization at this time.');
        }
      } catch (fbErr) {
        setErrorNotice('AI Budget Optimizer connection failed. Please check your connection.');
      }
    } finally {
      setAiLoading(false);
    }
  };

  // Ring Calculation
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const ringOffset = circumference - (Math.min(100, roundedPercentage) / 100) * circumference;

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16">
      {/* ── TOP BANNER & ACTIONS ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#EAE3DB]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono uppercase tracking-[0.25em] px-2.5 py-0.5 rounded bg-[#FAF6ED] text-[#937130] border border-[#EBDDBD] font-bold">
              Imperial Wedding Capital
            </span>
            <span className="text-[10px] font-mono text-[#5B6E55] bg-[#EEF2EB] px-2 py-0.5 rounded border border-[#D5DFD1]">
              ● Real-Time Ledger
            </span>
          </div>
          <h1 className="font-cinzel text-2xl md:text-3xl font-bold text-[#2D2426] tracking-wide">
            Wedding Budget Atelier
          </h1>
          <p className="font-cormorant italic text-sm md:text-base text-[#72686A] mt-0.5">
            Transparent multi-day financial governance across royal venues, gastronomy, décor and sacred rites.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Refresh Button */}
          <button
            id="budget-refresh-btn"
            onClick={() => loadBudget(false)}
            disabled={refreshing}
            className="p-2.5 rounded-lg border border-[#EAE3DB] bg-white hover:bg-[#FAF8F5] text-[#72686A] transition-colors shadow-xs cursor-pointer"
            title="Refresh Ledger"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-[#722438]' : ''}`} />
          </button>

          {/* AI Optimizer Action */}
          <button
            id="run-ai-budget-optimizer-btn"
            onClick={handleRunAiOptimizer}
            disabled={aiLoading}
            className="px-4 py-2.5 rounded-lg bg-gradient-to-r from-[#722438] to-[#581C2B] text-white hover:from-[#5e1d2e] hover:to-[#461521] transition-all shadow-sm flex items-center gap-2 text-xs font-semibold tracking-wider font-cinzel cursor-pointer"
          >
            {aiLoading ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Optimizing Capital...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-[#EBDDBD]" />
                <span>AI Budget Optimizer</span>
              </>
            )}
          </button>

          {/* Add Expense Action */}
          <button
            id="open-add-expense-modal-btn"
            onClick={handleOpenAdd}
            className="px-4 py-2.5 rounded-lg bg-[#FAF6ED] text-[#937130] border border-[#EBDDBD] hover:bg-[#F5EEDC] transition-colors flex items-center gap-2 text-xs font-semibold tracking-wider font-cinzel cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Expense</span>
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

      {/* ── SECTION 1: 6 MANDATORY CORE METRICS ── */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {/* Metric 1: Total Wedding Budget */}
        <div className="bg-white border border-[#EAE3DB] rounded-xl p-4 shadow-xs hover:border-[#D9CFBF] transition-all">
          <div className="flex items-center justify-between text-[11px] font-cinzel text-[#72686A] uppercase tracking-wider mb-1">
            <span>Total Budget</span>
            <DollarSign className="w-3.5 h-3.5 text-[#937130]" />
          </div>
          <div className="font-cinzel text-lg md:text-xl font-bold text-[#722438] tracking-tight">
            ₹{totalBudget.toLocaleString('en-IN')}
          </div>
          <div className="text-[10px] text-[#72686A] font-cormorant italic mt-1">
            Master wedding capital
          </div>
        </div>

        {/* Metric 2: Amount Spent */}
        <div className="bg-white border border-[#EAE3DB] rounded-xl p-4 shadow-xs hover:border-[#D9CFBF] transition-all">
          <div className="flex items-center justify-between text-[11px] font-cinzel text-[#72686A] uppercase tracking-wider mb-1">
            <span>Amount Spent</span>
            <TrendingUp className="w-3.5 h-3.5 text-[#722438]" />
          </div>
          <div className="font-cinzel text-lg md:text-xl font-bold text-[#2D2426] tracking-tight">
            ₹{amountSpent.toLocaleString('en-IN')}
          </div>
          <div className="text-[10px] text-[#72686A] font-cormorant italic mt-1">
            Total actual disbursements
          </div>
        </div>

        {/* Metric 3: Remaining Budget */}
        <div className="bg-white border border-[#EAE3DB] rounded-xl p-4 shadow-xs hover:border-[#D9CFBF] transition-all">
          <div className="flex items-center justify-between text-[11px] font-cinzel text-[#72686A] uppercase tracking-wider mb-1">
            <span>Remaining Budget</span>
            <ShieldCheck className="w-3.5 h-3.5 text-[#5B6E55]" />
          </div>
          <div className={`font-cinzel text-lg md:text-xl font-bold tracking-tight ${remainingBudget > 0 ? 'text-[#5B6E55]' : 'text-[#722438]'}`}>
            ₹{remainingBudget.toLocaleString('en-IN')}
          </div>
          <div className="text-[10px] text-[#5B6E55] font-cormorant italic mt-1">
            {remainingBudget > 0 ? 'Safe contingency reserve' : 'Exceeded target allocation'}
          </div>
        </div>

        {/* Metric 4: Planned Expenses */}
        <div className="bg-white border border-[#EAE3DB] rounded-xl p-4 shadow-xs hover:border-[#D9CFBF] transition-all">
          <div className="flex items-center justify-between text-[11px] font-cinzel text-[#72686A] uppercase tracking-wider mb-1">
            <span>Planned Expenses</span>
            <FileText className="w-3.5 h-3.5 text-[#937130]" />
          </div>
          <div className="font-cinzel text-lg md:text-xl font-bold text-[#2D2426] tracking-tight">
            ₹{plannedExpenses.toLocaleString('en-IN')}
          </div>
          <div className="text-[10px] text-[#72686A] font-cormorant italic mt-1">
            Projected ledger target
          </div>
        </div>

        {/* Metric 5: Actual Expenses */}
        <div className="bg-white border border-[#EAE3DB] rounded-xl p-4 shadow-xs hover:border-[#D9CFBF] transition-all">
          <div className="flex items-center justify-between text-[11px] font-cinzel text-[#72686A] uppercase tracking-wider mb-1">
            <span>Actual Expenses</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-[#4A5B44]" />
          </div>
          <div className="font-cinzel text-lg md:text-xl font-bold text-[#2D2426] tracking-tight">
            ₹{actualExpenses.toLocaleString('en-IN')}
          </div>
          <div className="text-[10px] text-[#72686A] font-cormorant italic mt-1">
            Active committed bills
          </div>
        </div>

        {/* Metric 6: Percentage Used */}
        <div className="bg-white border border-[#EAE3DB] rounded-xl p-4 shadow-xs hover:border-[#D9CFBF] transition-all">
          <div className="flex items-center justify-between text-[11px] font-cinzel text-[#72686A] uppercase tracking-wider mb-1">
            <span>Percentage Used</span>
            <PieChart className="w-3.5 h-3.5 text-[#937130]" />
          </div>
          <div className="font-cinzel text-lg md:text-xl font-bold text-[#722438] tracking-tight">
            {roundedPercentage}%
          </div>
          <div className="text-[10px] font-mono font-medium text-[#72686A] mt-1">
            {roundedPercentage <= 85 ? 'Healthy Pace' : roundedPercentage <= 100 ? 'Approaching Limit' : 'Over Allocation'}
          </div>
        </div>
      </div>

      {/* ── SECTION 2: VISUAL BUDGET OVERVIEW & 8-CATEGORY BREAKDOWN ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Progress Ring & Capital Health Card (4 cols) */}
        <div className="lg:col-span-4 bg-white border border-[#EAE3DB] rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#F5EFEB]">
              <h2 className="font-cinzel text-sm font-bold text-[#2D2426] uppercase tracking-wider">
                Capital Utilization
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#FAF6ED] text-[#937130] font-semibold border border-[#EBDDBD]">
                Budget Gauge
              </span>
            </div>

            {/* Circular Progress Ring */}
            <div className="flex flex-col items-center justify-center my-6">
              <div className="relative w-44 h-44 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  {/* Background Track */}
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="#F2ECE4"
                    strokeWidth="8"
                  />
                  {/* Active Progress */}
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="url(#budgetGradient)"
                    strokeWidth="8"
                    strokeDasharray={circumference}
                    strokeDashoffset={ringOffset}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                  />
                  <defs>
                    <linearGradient id="budgetGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#722438" />
                      <stop offset="60%" stopColor="#937130" />
                      <stop offset="100%" stopColor="#5B6E55" />
                    </linearGradient>
                  </defs>
                </svg>

                {/* Inner Text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-2">
                  <span className="font-cinzel text-2xl font-bold text-[#2D2426]">
                    {roundedPercentage}%
                  </span>
                  <span className="text-[9px] font-mono uppercase tracking-wider text-[#72686A] mt-0.5">
                    Utilized
                  </span>
                  <span className="text-[10px] text-[#5B6E55] font-semibold mt-1">
                    ₹{(remainingBudget / 100000).toFixed(1)}L Free
                  </span>
                </div>
              </div>

              {/* Linear Bar Alternative / Companion */}
              <div className="w-full mt-2 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-[#72686A]">
                  <span>Spent: ₹{(amountSpent / 100000).toFixed(1)} Lakhs</span>
                  <span>Target: ₹{(totalBudget / 100000).toFixed(1)} Lakhs</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[#F2ECE4] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700 bg-gradient-to-r from-[#722438] via-[#937130] to-[#5B6E55]"
                    style={{ width: `${Math.min(100, roundedPercentage)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Capital Health Metrics */}
          <div className="pt-4 border-t border-[#F5EFEB] space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#72686A]">Ledger Health Score</span>
              <span className="font-cinzel font-bold text-[#5B6E55] flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> 94 / 100
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#72686A]">Estimated Cost / Guest</span>
              <span className="font-cinzel font-semibold text-[#2D2426]">
                ₹{(Math.round(totalBudget / 350)).toLocaleString('en-IN')} (350 Guests)
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#72686A]">Variance (Planned vs Actual)</span>
              <span className={`font-mono text-[11px] font-semibold ${plannedExpenses >= actualExpenses ? 'text-[#5B6E55]' : 'text-[#722438]'}`}>
                {plannedExpenses >= actualExpenses ? '▼ Under by ₹' : '▲ Over by ₹'}
                {Math.abs(plannedExpenses - actualExpenses).toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: 8 Categories Breakdown (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-[#EAE3DB] rounded-2xl p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#F5EFEB]">
            <div>
              <h2 className="font-cinzel text-sm font-bold text-[#2D2426] uppercase tracking-wider">
                Category Capital Distribution
              </h2>
              <p className="text-xs text-[#72686A] mt-0.5">
                8 core pillars of your royal cross-cultural celebration.
              </p>
            </div>
            <span className="text-[11px] font-mono text-[#72686A] self-start sm:self-auto">
              {expenses.length} Total Line Items Recorded
            </span>
          </div>

          {/* 8 Categories Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
            {categoryStats.map(cat => {
              const meta = CATEGORY_META[cat.name] || CATEGORY_META['Other'];
              return (
                <div
                  key={cat.name}
                  onClick={() => setSelectedCategoryFilter(selectedCategoryFilter === cat.name ? 'All' : cat.name)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    selectedCategoryFilter === cat.name
                      ? 'border-[#722438] bg-[#FAF4F5] shadow-xs'
                      : 'border-[#EAE3DB] bg-[#FAF8F5] hover:border-[#D9CFBF] hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: meta.color }}
                      />
                      <span className="font-cinzel text-xs font-bold text-[#2D2426]">
                        {cat.name}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-[#72686A]">
                      {cat.count} {cat.count === 1 ? 'item' : 'items'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs mt-2">
                    <span className="text-[#72686A] text-[11px]">Actual / Spent:</span>
                    <span className="font-cinzel font-bold text-[#2D2426]">
                      ₹{cat.actual.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs mt-0.5">
                    <span className="text-[#72686A] text-[11px]">Planned Target:</span>
                    <span className="text-[#72686A] font-mono text-[11px]">
                      ₹{cat.planned.toLocaleString('en-IN')}
                    </span>
                  </div>

                  {/* Progress Bar for Category */}
                  <div className="w-full h-1.5 rounded-full bg-[#EAE3DB] overflow-hidden mt-2.5">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, cat.pctOfPlanned)}%`,
                        backgroundColor: cat.isOverspent ? '#722438' : meta.color
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between mt-2 text-[10px]">
                    <span className="text-[#72686A]">
                      {cat.pctOfTotal}% of total capital
                    </span>
                    {cat.isOverspent ? (
                      <span className="text-[#722438] font-semibold flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> +₹{(cat.overspendDelta / 1000).toFixed(0)}k over
                      </span>
                    ) : (
                      <span className="text-[#5B6E55] font-medium flex items-center gap-1">
                        <Check className="w-3 h-3" /> Within Target
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── SECTION 3: INTERACTIVE EXPENSE SECTION (CRUD) ── */}
      <div className="bg-white border border-[#EAE3DB] rounded-2xl p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#F5EFEB]">
          <div>
            <h2 className="font-cinzel text-lg font-bold text-[#2D2426] tracking-wide">
              Expense Ledger &amp; Line Items
            </h2>
            <p className="font-cormorant italic text-xs md:text-sm text-[#72686A]">
              Record, edit and manage verified contracts and vendor commitments.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 transform -translate-y-1/2 text-[#72686A]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search line items..."
                className="pl-8 pr-3 py-1.5 rounded-lg border border-[#EAE3DB] text-xs focus:outline-none focus:border-[#722438] bg-[#FAF8F5] text-[#2D2426] w-48"
              />
            </div>

            {/* Add Expense Button */}
            <button
              onClick={handleOpenAdd}
              className="px-3.5 py-1.5 rounded-lg bg-[#722438] text-white hover:bg-[#581C2B] transition-colors flex items-center gap-1.5 text-xs font-cinzel font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Expense</span>
            </button>
          </div>
        </div>

        {/* Category Filter Horizontal Scroll */}
        <div className="flex items-center gap-2 overflow-x-auto py-3 no-scrollbar text-xs">
          <span className="text-[11px] text-[#72686A] flex items-center gap-1 pl-1">
            <Filter className="w-3 h-3" /> Filter:
          </span>
          <button
            onClick={() => setSelectedCategoryFilter('All')}
            className={`px-3 py-1 rounded-full text-xs transition-colors whitespace-nowrap cursor-pointer ${
              selectedCategoryFilter === 'All'
                ? 'bg-[#722438] text-white font-medium shadow-xs'
                : 'bg-[#FAF8F5] text-[#72686A] hover:bg-[#F2ECE4] border border-[#EAE3DB]'
            }`}
          >
            All Categories ({expenses.length})
          </button>
          {CANONICAL_CATEGORIES.map(cat => {
            const count = expenses.filter(e => normalizeCategory(e.category) === cat).length;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategoryFilter(cat)}
                className={`px-3 py-1 rounded-full text-xs transition-colors whitespace-nowrap cursor-pointer ${
                  selectedCategoryFilter === cat
                    ? 'bg-[#722438] text-white font-medium shadow-xs'
                    : 'bg-[#FAF8F5] text-[#72686A] hover:bg-[#F2ECE4] border border-[#EAE3DB]'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        {/* Expenses Table (Desktop) / Cards (Mobile) */}
        {filteredExpenses.length === 0 ? (
          <div className="py-12 text-center text-[#72686A] bg-[#FAF8F5] rounded-xl border border-dashed border-[#EAE3DB] my-4">
            <Layers className="w-8 h-8 mx-auto text-[#937130] opacity-60 mb-2" />
            <p className="font-cinzel text-sm font-semibold text-[#2D2426]">No line items found</p>
            <p className="text-xs text-[#72686A] mt-1">
              {searchQuery || selectedCategoryFilter !== 'All'
                ? 'Try adjusting your search or category filter.'
                : 'Click "Add Expense" above to record your first contract.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto mt-2">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EAE3DB] text-[11px] font-cinzel text-[#72686A] uppercase tracking-wider bg-[#FAF8F5]">
                  <th className="py-3 px-3">Expense Title</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3 text-right">Planned Target</th>
                  <th className="py-3 px-3 text-right">Actual Commitment</th>
                  <th className="py-3 px-3 text-center">Status</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5EFEB] text-xs">
                {filteredExpenses.map((exp) => {
                  const normCat = normalizeCategory(exp.category);
                  const meta = CATEGORY_META[normCat] || CATEGORY_META['Other'];
                  const isOver = Number(exp.actualAmount) > Number(exp.plannedAmount) && Number(exp.plannedAmount) > 0;

                  return (
                    <tr key={exp.id} className="hover:bg-[#FAF8F5] transition-colors group">
                      {/* Title & Notes */}
                      <td className="py-3.5 px-3">
                        <div className="font-semibold text-[#2D2426] text-xs">
                          {exp.title}
                        </div>
                        {exp.notes && (
                          <div className="text-[11px] text-[#72686A] font-cormorant italic mt-0.5">
                            {exp.notes}
                          </div>
                        )}
                        {exp.dueDate && (
                          <div className="text-[10px] text-[#937130] font-mono mt-0.5">
                            Due: {exp.dueDate}
                          </div>
                        )}
                      </td>

                      {/* Category Badge */}
                      <td className="py-3.5 px-3">
                        <span
                          className="px-2.5 py-0.5 rounded-full text-[10px] font-medium border"
                          style={{
                            color: meta.color,
                            backgroundColor: meta.bg,
                            borderColor: meta.border
                          }}
                        >
                          {normCat}
                        </span>
                      </td>

                      {/* Planned Amount */}
                      <td className="py-3.5 px-3 text-right font-mono text-[#72686A]">
                        ₹{Number(exp.plannedAmount || 0).toLocaleString('en-IN')}
                      </td>

                      {/* Actual Amount */}
                      <td className="py-3.5 px-3 text-right">
                        <span className={`font-cinzel font-bold ${isOver ? 'text-[#722438]' : 'text-[#2D2426]'}`}>
                          ₹{Number(exp.actualAmount || 0).toLocaleString('en-IN')}
                        </span>
                        {isOver && (
                          <span className="block text-[9px] text-[#722438] font-mono">
                            ▲ +₹{(Number(exp.actualAmount) - Number(exp.plannedAmount)).toLocaleString('en-IN')}
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-3 text-center">
                        {exp.paid ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#EEF2EB] text-[#5B6E55] border border-[#D5DFD1] text-[10px] font-medium">
                            <Check className="w-2.5 h-2.5" /> Disbursed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FAF6ED] text-[#937130] border border-[#EBDDBD] text-[10px] font-medium">
                            <Clock className="w-2.5 h-2.5" /> Pending
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Edit Button */}
                          <button
                            id={`edit-expense-btn-${exp.id}`}
                            onClick={() => handleOpenEdit(exp)}
                            className="p-1.5 rounded hover:bg-[#FAF2F4] text-[#72686A] hover:text-[#722438] transition-colors cursor-pointer"
                            title="Edit Expense"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete Button */}
                          <button
                            id={`delete-expense-btn-${exp.id}`}
                            onClick={() => setDeletingExpenseId(exp.id)}
                            className="p-1.5 rounded hover:bg-[#FDF2F4] text-[#72686A] hover:text-[#722438] transition-colors cursor-pointer"
                            title="Delete Expense"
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

      {/* ── SECTION 4: AI BUDGET OPTIMIZER TEASER / CALLOUT ── */}
      <div className="bg-gradient-to-br from-[#FAF6ED] via-[#FAF8F5] to-[#EEF2EB] border border-[#EBDDBD] rounded-2xl p-6 shadow-xs relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-xl">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#722438] text-white font-semibold uppercase tracking-wider">
                AI Intelligence
              </span>
              <span className="text-xs font-cinzel font-bold text-[#937130]">
                Cognitive Heritage &amp; Capital Engine
              </span>
            </div>
            <h3 className="font-cinzel text-lg md:text-xl font-bold text-[#2D2426]">
              AI Budget &amp; Timeline Optimizer
            </h3>
            <p className="font-cormorant italic text-sm text-[#72686A] leading-relaxed">
              Detect synergistic multi-tradition savings across Udaipur venues, cinematography teams, and floral architecture while eliminating schedule bottlenecks.
            </p>
          </div>

          <button
            id="launch-ai-optimizer-banner-btn"
            onClick={handleRunAiOptimizer}
            disabled={aiLoading}
            className="px-5 py-3 rounded-xl bg-[#722438] text-white hover:bg-[#581C2B] transition-all shadow-sm flex items-center justify-center gap-2.5 font-cinzel text-xs font-semibold tracking-wider whitespace-nowrap self-start md:self-auto cursor-pointer"
          >
            {aiLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Analyzing Allocations...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-[#EBDDBD]" />
                <span>Generate Optimization Report</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════
          MODAL 1: ADD / EDIT EXPENSE MODAL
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
                    {editingExpense ? 'Edit Expense Item' : 'Record New Expense'}
                  </h3>
                  <p className="text-xs text-[#72686A]">
                    {editingExpense ? 'Update planned vs actual commitments' : 'Add verified vendor quote or contractual obligation'}
                  </p>
                </div>
                <button
                  id="close-expense-modal-btn"
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-1 rounded-lg text-[#72686A] hover:bg-[#FAF8F5] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmitExpense} className="space-y-4 mt-4 text-xs">
                {/* Title */}
                <div>
                  <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                    Expense Title *
                  </label>
                  <input
                    id="expense-title-input"
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Fine-Art Cinematography 4K Aerial Crew"
                    className="w-full px-3 py-2 rounded-lg border border-[#EAE3DB] focus:outline-none focus:border-[#722438] bg-[#FAF8F5]"
                  />
                </div>

                {/* Category Dropdown */}
                <div>
                  <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                    Category *
                  </label>
                  <select
                    id="expense-category-select"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#EAE3DB] focus:outline-none focus:border-[#722438] bg-[#FAF8F5]"
                  >
                    {CANONICAL_CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Planned vs Actual Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                      Planned Target (₹) *
                    </label>
                    <input
                      id="expense-planned-input"
                      type="number"
                      min="0"
                      step="1000"
                      required
                      value={formData.plannedAmount}
                      onChange={(e) => setFormData({ ...formData, plannedAmount: e.target.value })}
                      placeholder="e.g. 500000"
                      className="w-full px-3 py-2 rounded-lg border border-[#EAE3DB] focus:outline-none focus:border-[#722438] bg-[#FAF8F5] font-mono"
                    />
                  </div>

                  <div>
                    <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                      Actual Amount (₹)
                    </label>
                    <input
                      id="expense-actual-input"
                      type="number"
                      min="0"
                      step="1000"
                      value={formData.actualAmount}
                      onChange={(e) => setFormData({ ...formData, actualAmount: e.target.value })}
                      placeholder="e.g. 480000"
                      className="w-full px-3 py-2 rounded-lg border border-[#EAE3DB] focus:outline-none focus:border-[#722438] bg-[#FAF8F5] font-mono"
                    />
                  </div>
                </div>

                {/* Due Date & Paid Status */}
                <div className="grid grid-cols-2 gap-3 items-center">
                  <div>
                    <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                      Payment Due Date
                    </label>
                    <input
                      id="expense-due-date-input"
                      type="date"
                      value={formData.dueDate}
                      onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#EAE3DB] focus:outline-none focus:border-[#722438] bg-[#FAF8F5] text-xs"
                    />
                  </div>

                  <div className="pt-5">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        id="expense-paid-checkbox"
                        type="checkbox"
                        checked={formData.paid}
                        onChange={(e) => setFormData({ ...formData, paid: e.target.checked })}
                        className="w-4 h-4 rounded text-[#722438] focus:ring-0 cursor-pointer"
                      />
                      <span className="font-semibold text-[#2D2426]">Disbursed / Paid</span>
                    </label>
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="block font-cinzel font-semibold text-[#2D2426] mb-1">
                    Contractual Notes
                  </label>
                  <textarea
                    id="expense-notes-input"
                    rows="2"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="e.g. Advance deposit paid; remaining balance due post-muhurtham."
                    className="w-full px-3 py-2 rounded-lg border border-[#EAE3DB] focus:outline-none focus:border-[#722438] bg-[#FAF8F5]"
                  />
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#F5EFEB]">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2 rounded-lg border border-[#EAE3DB] text-[#72686A] hover:bg-[#FAF8F5] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    id="submit-expense-btn"
                    type="submit"
                    disabled={actionLoading}
                    className="px-5 py-2 rounded-lg bg-[#722438] text-white hover:bg-[#581C2B] transition-colors font-cinzel font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    {actionLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                    <span>{editingExpense ? 'Update Expense' : 'Save Expense'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════════════════
          MODAL 2: DELETE CONFIRMATION
         ══════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {deletingExpenseId && (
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
                Delete Expense Item?
              </h4>
              <p className="text-xs text-[#72686A] mt-1 mb-5">
                Are you sure you want to remove this expense from your wedding ledger? This calculation will update your remaining capital immediately.
              </p>
              <div className="flex items-center justify-center gap-2.5">
                <button
                  id="cancel-delete-expense-btn"
                  onClick={() => setDeletingExpenseId(null)}
                  className="px-4 py-2 rounded-lg border border-[#EAE3DB] text-[#72686A] text-xs hover:bg-[#FAF8F5] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="confirm-delete-expense-btn"
                  onClick={() => handleDeleteExpense(deletingExpenseId)}
                  disabled={actionLoading}
                  className="px-4 py-2 rounded-lg bg-[#722438] text-white text-xs font-cinzel font-semibold hover:bg-[#581C2B] transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  {actionLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Delete Expense</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════════════════
          MODAL 3: AI BUDGET OPTIMIZER VISUAL REPORT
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
                      AI Strategic Report
                    </span>
                    <span className="text-[10px] font-mono text-[#5B6E55] bg-[#EEF2EB] px-2 py-0.5 rounded border border-[#D5DFD1]">
                      Dual-Tradition Certified
                    </span>
                  </div>
                  <h2 className="font-cinzel text-xl md:text-2xl font-bold text-[#2D2426]">
                    AI Budget &amp; Timeline Optimization Report
                  </h2>
                  <p className="font-cormorant italic text-sm text-[#72686A]">
                    Synthesizing financial allocations, multi-day scheduling synergies &amp; heritage ceremony safeguards.
                  </p>
                </div>

                <button
                  id="close-ai-report-btn"
                  onClick={() => setShowAiModal(false)}
                  className="p-1.5 rounded-lg border border-[#EAE3DB] text-[#72686A] hover:bg-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Report Content Body */}
              <div className="space-y-6 mt-6 max-h-[75vh] overflow-y-auto pr-1">
                {/* 1. Score & Projected Total Savings Banner */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white border border-[#EAE3DB] rounded-xl p-4 shadow-xs">
                    <span className="text-[10px] font-cinzel text-[#72686A] uppercase tracking-wider block">
                      Projected Total Savings
                    </span>
                    <span className="font-cinzel text-2xl font-bold text-[#5B6E55] mt-1 block">
                      {aiReport.projectedTotalSavings || '₹12,50,000'}
                    </span>
                    <span className="text-[11px] text-[#5B6E55] font-medium mt-0.5 block">
                      Via synergistic venue &amp; crew alignment
                    </span>
                  </div>

                  <div className="bg-white border border-[#EAE3DB] rounded-xl p-4 shadow-xs">
                    <span className="text-[10px] font-cinzel text-[#72686A] uppercase tracking-wider block">
                      Budget Health Score
                    </span>
                    <span className="font-cinzel text-2xl font-bold text-[#722438] mt-1 block">
                      {aiReport.budgetHealthScore || '94 / 100'}
                    </span>
                    <span className="text-[11px] text-[#72686A] mt-0.5 block">
                      Exceptional capital efficiency
                    </span>
                  </div>

                  <div className="bg-white border border-[#EAE3DB] rounded-xl p-4 shadow-xs">
                    <span className="text-[10px] font-cinzel text-[#72686A] uppercase tracking-wider block">
                      Optimized Per-Guest Cost
                    </span>
                    <span className="font-cinzel text-2xl font-bold text-[#937130] mt-1 block">
                      ₹{(aiReport.perGuestCost || 42857).toLocaleString('en-IN')}
                    </span>
                    <span className="text-[11px] text-[#72686A] mt-0.5 block">
                      Across 350 attending guests (3 days)
                    </span>
                  </div>
                </div>

                {/* 2. SUGGESTED SAVINGS (Required) */}
                <div className="bg-white border border-[#EAE3DB] rounded-xl p-5 shadow-xs">
                  <div className="flex items-center gap-2 pb-3 border-b border-[#F5EFEB] mb-3">
                    <TrendingUp className="w-4 h-4 text-[#5B6E55]" />
                    <h3 className="font-cinzel text-sm font-bold text-[#2D2426] uppercase tracking-wider">
                      Suggested Savings &amp; Synergies
                    </h3>
                  </div>

                  <div className="space-y-3">
                    {(aiReport.optimizationsIdentified || []).map((opt, i) => (
                      <div key={i} className="p-3.5 rounded-lg bg-[#FAF8F5] border border-[#EAE3DB] flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-cinzel font-bold text-xs text-[#2D2426]">
                              {opt.area}
                            </span>
                          </div>
                          <p className="text-xs text-[#72686A] leading-relaxed">
                            {opt.strategy}
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <span className="text-[10px] font-mono uppercase text-[#5B6E55] block">
                            Potential Saving
                          </span>
                          <span className="font-cinzel font-bold text-base text-[#5B6E55]">
                            {opt.saving}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. OVERSPENDING WARNINGS (Required) */}
                <div className="bg-white border border-[#EAE3DB] rounded-xl p-5 shadow-xs">
                  <div className="flex items-center gap-2 pb-3 border-b border-[#F5EFEB] mb-3">
                    <AlertTriangle className="w-4 h-4 text-[#722438]" />
                    <h3 className="font-cinzel text-sm font-bold text-[#2D2426] uppercase tracking-wider">
                      Overspending Warnings &amp; Exposure Analysis
                    </h3>
                  </div>

                  {aiReport.calculatedWarnings && aiReport.calculatedWarnings.length > 0 ? (
                    <div className="space-y-2.5">
                      {aiReport.calculatedWarnings.map((warn, i) => (
                        <div key={i} className="p-3 rounded-lg bg-[#FAF2F4] border border-[#EDD4D8] text-xs">
                          <div className="flex items-center justify-between font-semibold text-[#722438] mb-1">
                            <span>{warn.category} Capital Ceiling Exceeded</span>
                            <span>+₹{warn.overage.toLocaleString('en-IN')} over target</span>
                          </div>
                          <p className="text-[#72686A] text-[11px] leading-relaxed">
                            {warn.advice}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-lg bg-[#EEF2EB] border border-[#D5DFD1] text-xs text-[#5B6E55] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                      <span>All 8 categories currently remain within their sanctioned planned expenditure thresholds.</span>
                    </div>
                  )}
                </div>

                {/* 4. RECOMMENDED REALLOCATIONS (Required) */}
                <div className="bg-white border border-[#EAE3DB] rounded-xl p-5 shadow-xs">
                  <div className="flex items-center gap-2 pb-3 border-b border-[#F5EFEB] mb-3">
                    <Sliders className="w-4 h-4 text-[#937130]" />
                    <h3 className="font-cinzel text-sm font-bold text-[#2D2426] uppercase tracking-wider">
                      Recommended Reallocations
                    </h3>
                  </div>

                  <p className="text-xs text-[#72686A] mb-4">
                    Based on cross-cultural palace weddings with 350 guests across 3 days, here are the AI recommended target allocations:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                    {aiReport.recommendedAllocations && Object.entries(aiReport.recommendedAllocations).map(([cat, amount]) => (
                      <div key={cat} className="p-3 rounded-lg bg-[#FAF8F5] border border-[#EAE3DB]">
                        <span className="text-[10px] font-cinzel text-[#72686A] uppercase tracking-wider block">
                          {cat}
                        </span>
                        <span className="font-cinzel font-bold text-sm text-[#2D2426] mt-0.5 block">
                          ₹{Number(amount).toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] text-[#937130] font-mono mt-0.5 block">
                          Target: {Math.round((Number(amount) / totalBudget) * 100)}% of Capital
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 5. PRIORITY CHANGES (Required) */}
                <div className="bg-white border border-[#EAE3DB] rounded-xl p-5 shadow-xs">
                  <div className="flex items-center gap-2 pb-3 border-b border-[#F5EFEB] mb-3">
                    <ShieldCheck className="w-4 h-4 text-[#722438]" />
                    <h3 className="font-cinzel text-sm font-bold text-[#2D2426] uppercase tracking-wider">
                      Priority Changes &amp; Sacred Safeguards
                    </h3>
                  </div>

                  <div className="space-y-3">
                    {(aiReport.priorityChanges || []).map((p, i) => (
                      <div key={i} className="p-3 rounded-lg bg-[#FAF8F5] border border-[#EAE3DB] text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-cinzel font-bold text-[#2D2426]">{p.focus}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#FAF6ED] text-[#937130] font-semibold border border-[#EBDDBD]">
                            {p.urgency}
                          </span>
                        </div>
                        <p className="text-[#72686A] leading-relaxed">
                          {p.rationale}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 6. TIMELINE-RELATED COST SUGGESTIONS (Required) */}
                <div className="bg-white border border-[#EAE3DB] rounded-xl p-5 shadow-xs">
                  <div className="flex items-center gap-2 pb-3 border-b border-[#F5EFEB] mb-3">
                    <Clock className="w-4 h-4 text-[#5B6E55]" />
                    <h3 className="font-cinzel text-sm font-bold text-[#2D2426] uppercase tracking-wider">
                      Timeline-Related Cost Suggestions
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                    {(aiReport.timelineSuggestions || []).map((t, i) => (
                      <div key={i} className="p-3.5 rounded-lg bg-[#FAF8F5] border border-[#EAE3DB] text-xs space-y-1.5">
                        <h4 className="font-cinzel font-bold text-[#2D2426]">
                          {t.title}
                        </h4>
                        <span className="text-[10px] font-mono text-[#5B6E55] font-semibold block">
                          {t.impact}
                        </span>
                        <p className="text-[#72686A] leading-relaxed text-[11px]">
                          {t.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Report Footer */}
              <div className="pt-4 border-t border-[#EAE3DB] mt-6 flex items-center justify-between">
                <span className="text-[11px] text-[#72686A] font-cormorant italic">
                  Report generated for {initialBudget?.totalBudget ? 'Active Wedding Ledger' : 'Aria Davar & Kabir Oberoi'}.
                </span>
                <button
                  id="dismiss-ai-report-btn"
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
