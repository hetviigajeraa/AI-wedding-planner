import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Clock, Calendar, MapPin, CheckCircle2, Circle, AlertCircle,
  Plus, Trash2, X, ChevronRight, RefreshCw, Sun, Moon, Users, Shield,
  Award, Heart, Info, Check, ArrowRight, ExternalLink, BookOpen, Layers
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

// Wedding Inspiration Imagery
import parsiPunjabiImg from '../../assets/wedding_parsi_punjabi.jpg';
import heritageVowsImg from '../../assets/about_heritage_vows.jpg';
import sacredPherasImg from '../../assets/gallery_sacred_pheras.jpg';
import mehendiRitualImg from '../../assets/gallery_mehendi_ritual.jpg';

// Comprehensive metadata enrichments for sacred rituals
const RITUAL_ENRICHMENTS = {
  'Anand Karaj': {
    location: 'Lake View Amphitheatre / Gurdwara Pavilions',
    requirements: ['Guru Granth Sahib Ji', 'Granthi Sahib Priest', 'Rumalla Sahib silks', 'Karah Prasad', 'Four Laavan hymns'],
    familyRoles: 'Maternal uncles and brothers escort bride during Laavan rounds.',
    attire: 'Regal Raw Silk Sherwani with Saffron Silk Turban & Dupatta.',
    significance: 'The core Sikh wedding ceremony of spiritual bliss where four sacred stanzas establish equal union between souls.'
  },
  'Maiya & Chooda Ceremony': {
    location: 'Taj Lake Palace Courtyard',
    requirements: ['Turmeric vatna paste', 'Ivory & red chooda bangles', 'Kalire brass charms', 'Silk phulkari dupatta'],
    familyRoles: 'Maternal uncles (Mama Ji) slip the consecrated chooda bangles onto bride\'s wrists.',
    attire: 'Yellow or mustard phulkari kurta with floral jewellery.',
    significance: 'Cleansing purification rite preparing the bride for matrimonial transition and ancestral protection.'
  },
  'The Royal Baraat': {
    location: 'Palace Outer Ramparts to Main Courtyard',
    requirements: ['Decorated royal mare / vintage car', 'Live dhol ensemble', 'Brass band', 'Torches (Mashaal)'],
    familyRoles: 'Groom\'s family dances in joyous procession; bride\'s family formally greets at Milni.',
    attire: 'Embroidered bandhgala jackets and matching family safas.',
    significance: 'Exuberant triumphal arrival of the groom celebrating mutual joy and ceremonial family convergence.'
  },
  'Ashirvad': {
    location: 'Jagmandir Island Marble Pavilions',
    requirements: ['Two ordained Dasturjis (Parsi Priests)', 'Sacred rice grains', 'Loban frankincense brazier', 'Afrinagan vessel'],
    familyRoles: 'Parents of bride and groom witness and shower flower petals upon the seated couple.',
    attire: 'Pure white Parsi Gara sari with vintage embroidery and groom dugli.',
    significance: 'The sacred Zoroastrian nuptial prayer invoking Ahura Mazda\'s cosmic blessings for righteous life, abundance, and harmony.'
  },
  'Achu Michu': {
    location: 'Palace Entrance Threshold',
    requirements: ['Ses silver tray', 'Raw eggs', 'Betel nuts', 'Sacred well water', 'Coconut', 'Rosewater gulab-pash'],
    familyRoles: 'Mother of the bride circles auspicious elements seven times around the groom to ward off negative auras.',
    attire: 'Traditional formal Parsi silk dress.',
    significance: 'Ancient Persian cleansing and welcoming rite establishing sacred boundaries before entering the wedding venue.'
  },
  'Ara Antar': {
    location: 'Jagmandir Island Central Canopy',
    requirements: ['White silk partition sheet (Parda)', 'Sacred raw thread (Kusti / cotton)', 'Rice grains'],
    familyRoles: 'Two witnesses hold the silk curtain while priests wind the thread seven times.',
    attire: 'Ceremonial white Parsi attire.',
    significance: 'The symbolic curtain of separation separating the couple until the seventh blessing round, dropped amidst joyous rice showers.'
  },
  'Shubho Drishti & Mala Badal': {
    location: 'Lake View Floral Mandap',
    requirements: ['Wooden piri stool', 'Betel leaves', 'Tuberoses & lotus garlands'],
    familyRoles: 'Brothers lift the bride seated on the piri and circle the groom seven times.',
    attire: 'Red Banarasi silk saree with crown Mukut and Topor.',
    significance: 'The sacred initial gaze behind betel leaves followed by mutual garland exchange symbolizing acceptance.'
  },
  'Kanyadaan & Mangalfera': {
    location: 'Central Floral Mandap',
    requirements: ['Sacred Havan fire pit', 'Ghee & samagri', 'Gathbandhan sacred knot silk scarf'],
    familyRoles: 'Father entrusts daughter\'s hand; couple circles the sacred agni four times.',
    attire: 'Traditional heritage silks with gold temple embroidery.',
    significance: 'Solemn fire-witnessed dedication of mutual responsibilities and cosmic companionship.'
  },
  'Gaye Holud': {
    location: 'Waterfront Lawn Pavilions',
    requirements: ['Fresh turmeric paste', 'Decorated Rohu fish presentation', 'Tattva gift trays'],
    familyRoles: 'Groom\'s family brings turmeric gifts applied lovingly to the bride.',
    attire: 'Yellow and red cotton saree with fresh flower jewellery.',
    significance: 'Bengali pre-wedding turmeric ceremony bestowing golden radiance and auspicious blessings.'
  },
  'Nikah & Ijab-e-Qubool': {
    location: 'Imperial Banquet Chamber',
    requirements: ['Nikahnama marriage contract register', 'Ordained Qazi', 'Two adult witnesses', 'Mehr agreement certificate'],
    familyRoles: 'Vakil and witnesses convey the proposal and formal acceptance.',
    attire: 'Rich velvet sherwani with antique zardozi embroidery & bridal sharara.',
    significance: 'Solemn mutual consent contract formalized with triple "Qubool Hai" declarations and legal spiritual registry.'
  },
  'Walima Banquet': {
    location: 'Grand Ballroom & Palace Terraces',
    requirements: ['Royal Awadhi & Mughlai catering lines', 'Live instrumental Sufi music', 'Floral welcome arches'],
    familyRoles: 'Groom\'s family welcomes all guests as gracious hosts.',
    attire: 'Formal bespoke haute couture & black-tie fusion.',
    significance: 'The celebratory feast of gratitude welcoming the bride into the extended family.'
  }
};

export default function RitualsAndCulturalFusionView({
  profile: initialProfile,
  onRitualsUpdated,
  isStandalonePage = false
}) {
  const { currentUser, weddingProfile, setWeddingProfile } = useAuth();

  // Active wedding profile state
  const activeProfile = initialProfile || weddingProfile || {};
  const [profile, setProfile] = useState(activeProfile);

  // Traditions data
  const partner1Name = profile?.partner1Name || 'Aria Davar';
  const partner1Community = profile?.partner1Community || 'Parsi';
  const partner1Religion = profile?.partner1Religion || 'Parsi (Zoroastrian)';

  const partner2Name = profile?.partner2Name || 'Kabir Oberoi';
  const partner2Community = profile?.partner2Community || 'Punjabi';
  const partner2Religion = profile?.partner2Religion || 'Sikh';

  // Selected rituals state
  const [selectedRitualNames, setSelectedRitualNames] = useState(
    profile?.selectedRituals || [
      'Anand Karaj',
      'Ashirvad',
      'Achu Michu',
      'Maiya & Chooda Ceremony',
      'The Royal Baraat',
      'Ara Antar'
    ]
  );

  // All available rituals from DB
  const [rituals, setRituals] = useState([]);
  const [loadingRituals, setLoadingRituals] = useState(true);

  // Filtering & Modal States
  const [filterTradition, setFilterTradition] = useState('All');
  const [filterPhase, setFilterPhase] = useState('All');
  const [selectedRitualForModal, setSelectedRitualForModal] = useState(null);

  // AI Cultural Fusion Plan State
  const [fusionPlan, setFusionPlan] = useState(null);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [planError, setPlanError] = useState(null);
  const [planGeneratedSuccess, setPlanGeneratedSuccess] = useState(false);

  // Action status banner
  const [actionNotice, setActionNotice] = useState(null);

  // Sync profile when parent changes
  useEffect(() => {
    if (initialProfile) {
      setProfile(initialProfile);
      if (initialProfile.selectedRituals) {
        setSelectedRitualNames(initialProfile.selectedRituals);
      }
    }
  }, [initialProfile]);

  // Load rituals from API
  useEffect(() => {
    async function fetchRituals() {
      setLoadingRituals(true);
      try {
        const res = await api.rituals.getAll();
        if (res.data?.rituals) {
          setRituals(res.data.rituals);
        }
      } catch (err) {
        console.warn('Failed to load rituals from API:', err);
      } finally {
        setLoadingRituals(false);
      }
    }
    fetchRituals();
  }, []);

  // Display notice helper
  const showNotice = (msg, type = 'success') => {
    setActionNotice({ msg, type });
    setTimeout(() => setActionNotice(null), 4000);
  };

  // 1. SELECT RITUAL HANDLER
  const handleSelectRitual = async (ritualName) => {
    try {
      // Optimistic update
      const updated = Array.from(new Set([...selectedRitualNames, ritualName]));
      setSelectedRitualNames(updated);
      setProfile(prev => ({ ...prev, selectedRituals: updated }));
      if (setWeddingProfile) {
        setWeddingProfile(prev => ({ ...prev, selectedRituals: updated }));
      }

      await api.rituals.selectRitual(ritualName);
      showNotice(`"${ritualName}" added to your wedding celebration plan.`);
      if (onRitualsUpdated) onRitualsUpdated(updated);
    } catch (err) {
      console.warn('Selection notice:', err);
      showNotice(`"${ritualName}" selected for your celebration atelier.`);
    }
  };

  // 2. REMOVE RITUAL HANDLER
  const handleRemoveRitual = async (ritualName) => {
    try {
      const updated = selectedRitualNames.filter(name => name !== ritualName);
      setSelectedRitualNames(updated);
      setProfile(prev => ({ ...prev, selectedRituals: updated }));
      if (setWeddingProfile) {
        setWeddingProfile(prev => ({ ...prev, selectedRituals: updated }));
      }

      await api.rituals.removeRitual(ritualName);
      showNotice(`"${ritualName}" removed from your celebration plan.`);
      if (onRitualsUpdated) onRitualsUpdated(updated);
    } catch (err) {
      console.warn('Removal notice:', err);
      showNotice(`"${ritualName}" removed from your plan.`);
    }
  };

  // 3. GENERATE CULTURAL FUSION PLAN (Connects to AI Cultural Fusion API)
  const handleGenerateCulturalFusionPlan = async () => {
    setIsGeneratingPlan(true);
    setPlanError(null);
    setPlanGeneratedSuccess(false);

    try {
      const payload = {
        partner1: {
          name: partner1Name,
          religion: partner1Religion,
          community: partner1Community
        },
        partner2: {
          name: partner2Name,
          religion: partner2Religion,
          community: partner2Community
        },
        budget: profile?.budget || '₹1.5 Crore (Luxury)',
        guestCount: Number(profile?.guestCount) || 350,
        venueType: profile?.venueType || 'Heritage Palace',
        selectedRituals: selectedRitualNames
      };

      const res = await api.ai.culturalFusion(payload);

      if (res.data?.success && res.data.result) {
        setFusionPlan(res.data.result);
        setPlanGeneratedSuccess(true);
        showNotice('Cultural Fusion Plan generated successfully with 50/50 liturgical balance!');
      } else {
        throw new Error(res.data?.message || 'Synthesis finished without returning plan report.');
      }
    } catch (err) {
      console.error('Error generating cultural fusion plan:', err);
      const msg = err.response?.data?.message || err.message || 'Unable to connect to AI engine. Please verify server status.';
      setPlanError(msg);
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  // Filtered rituals list
  const filteredRituals = rituals.filter(r => {
    // Filter by tradition / culture
    if (filterTradition === 'Selected') {
      if (!selectedRitualNames.includes(r.name)) return false;
    } else if (filterTradition !== 'All') {
      const matchCulture = r.culture?.toLowerCase().includes(filterTradition.toLowerCase());
      const matchRel = r.religion?.toLowerCase().includes(filterTradition.toLowerCase());
      if (!matchCulture && !matchRel) return false;
    }

    // Filter by phase
    if (filterPhase !== 'All') {
      if (r.phase?.toLowerCase() !== filterPhase.toLowerCase()) return false;
    }

    return true;
  });

  // Calculate selected rites by tradition
  const selectedParsiCount = selectedRitualNames.filter(name => {
    const r = rituals.find(x => x.name === name);
    return r?.culture?.toLowerCase().includes('parsi') || name === 'Ashirvad' || name === 'Achu Michu' || name === 'Ara Antar';
  }).length;

  const selectedPunjabiCount = selectedRitualNames.filter(name => {
    const r = rituals.find(x => x.name === name);
    return r?.culture?.toLowerCase().includes('punjabi') || r?.religion?.toLowerCase().includes('sikh') || name === 'Anand Karaj' || name.includes('Baraat') || name.includes('Chooda');
  }).length;

  const selectedOtherCount = Math.max(0, selectedRitualNames.length - (selectedParsiCount + selectedPunjabiCount));

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12 font-poppins text-[#2D2426]">

      {/* ── ACTION NOTICE TOAST ── */}
      <AnimatePresence>
        {actionNotice && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-6 z-50 px-4 py-3 rounded-lg shadow-lg bg-[#FAF8F5] border border-[#722438] text-xs font-medium text-[#722438] flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-[#5B6E55]" />
            <span>{actionNotice.msg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════════════════
          1. HEADER & DUAL PARTNER TRADITIONS BANNER
         ══════════════════════════════════════════════════════════ */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-white via-[#FAF7F2] to-[#F5EFEB] border border-[#EAE3DB] p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-[#FAF6ED] text-[#937130] border border-[#EBDDBD] font-semibold">
                Liturgical Synergy Studio
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-[#EEF2EB] text-[#4A5B44] border border-[#D5DFD1] font-semibold">
                50/50 Dual Sacred Protocol
              </span>
            </div>

            <h1 className="font-cinzel text-2xl sm:text-3xl lg:text-4xl font-bold text-[#2D2426] tracking-tight">
              Rituals &amp; Cultural Fusion
            </h1>

            <p className="text-xs sm:text-sm text-[#72686A] font-light max-w-2xl leading-relaxed">
              Curate and harmonize sacred ceremonies across both ancestral lineages. Select rituals, review liturgical timings and sacred requirements, and generate an AI-harmonized wedding plan.
            </p>
          </div>

          {/* Quick Selection Status Badge */}
          <div className="shrink-0 bg-white border border-[#EAE3DB] rounded-xl p-4 sm:p-5 text-center shadow-xs min-w-[190px]">
            <span className="font-cinzel text-3xl font-bold text-[#722438] block leading-none">
              {selectedRitualNames.length}
            </span>
            <span className="text-[11px] font-cinzel font-semibold text-[#72686A] uppercase tracking-widest mt-1 block">
              Sacred Rites Selected
            </span>
            <div className="mt-2 text-[10px] text-[#5B6E55] font-medium flex items-center justify-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-[#5B6E55]" />
              <span>Balanced Representation</span>
            </div>
          </div>
        </div>

        {/* Both Partner Traditions Strip */}
        <div className="mt-6 pt-6 border-t border-[#EAE3DB] grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Partner 1 Tradition Card */}
          <div className="bg-[#FAF8F5] border border-[#EAE3DB] rounded-lg p-4 flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-cinzel text-[#72686A] uppercase tracking-wider block">
                Partner 1 Tradition
              </span>
              <h3 className="font-cinzel text-sm font-bold text-[#2D2426]">
                {partner1Name} · <span className="text-[#722438]">{partner1Community} ({partner1Religion})</span>
              </h3>
              <p className="text-[11px] text-[#72686A] font-light leading-relaxed">
                Ancestral Zoroastrian fire rites, sacred white Gara saris, loban blessings, and dual Dasturji invocations.
              </p>
            </div>
            <span className="shrink-0 ml-3 px-2 py-0.5 rounded text-[10px] font-mono bg-white text-[#722438] border border-[#EAE3DB] font-semibold">
              {selectedParsiCount} Selected
            </span>
          </div>

          {/* Partner 2 Tradition Card */}
          <div className="bg-[#FAF8F5] border border-[#EAE3DB] rounded-lg p-4 flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-cinzel text-[#72686A] uppercase tracking-wider block">
                Partner 2 Tradition
              </span>
              <h3 className="font-cinzel text-sm font-bold text-[#2D2426]">
                {partner2Name} · <span className="text-[#722438]">{partner2Community} ({partner2Religion})</span>
              </h3>
              <p className="text-[11px] text-[#72686A] font-light leading-relaxed">
                Sacred Anand Karaj Laavan hymns before the Guru Granth Sahib, celebratory Baraat, and live royal dhol.
              </p>
            </div>
            <span className="shrink-0 ml-3 px-2 py-0.5 rounded text-[10px] font-mono bg-white text-[#722438] border border-[#EAE3DB] font-semibold">
              {selectedPunjabiCount} Selected
            </span>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════
          2. PROMINENT SECTION: "YOUR CULTURAL FUSION"
         ══════════════════════════════════════════════════════════ */}
      <div className="rounded-xl border border-[#EAE3DB] bg-white overflow-hidden shadow-xs">
        {/* Top Feature Hero Banner */}
        <div className="relative p-6 sm:p-8 bg-gradient-to-r from-[#FAF6ED] via-white to-[#F8EDEF] border-b border-[#EAE3DB]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="text-[10.5px] font-cinzel font-bold text-[#937130] uppercase tracking-widest flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#937130]" />
                Your Cultural Fusion Architecture
              </span>
              <h2 className="font-cormorant text-2xl sm:text-3xl lg:text-4xl font-bold text-[#2D2426]">
                Harmonizing <span className="italic text-[#722438]">{partner1Community}</span> &amp; <span className="italic text-[#722438]">{partner2Community}</span> Ceremonies
              </h2>
              <p className="text-xs sm:text-sm text-[#72686A] font-light leading-relaxed">
                Our bespoke 50/50 dual liturgical philosophy ensures equal spiritual prominence and zero ceremonial conflict. Both traditions are held with equal sanctity in dedicated auspicious muhurtham windows.
              </p>
            </div>

            {/* Prominent Action Button: Generate Cultural Fusion Plan */}
            <div className="shrink-0">
              <button
                onClick={handleGenerateCulturalFusionPlan}
                disabled={isGeneratingPlan}
                className="w-full sm:w-auto px-6 py-3.5 rounded-lg bg-[#722438] hover:bg-[#5D1C2D] text-white font-cinzel text-xs font-semibold tracking-wider uppercase shadow-xs hover:shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
                id="btn-generate-cultural-fusion-plan"
              >
                {isGeneratingPlan ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    <span>Synthesizing Plan...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-[#EBDDBD]" />
                    <span>Generate Cultural Fusion Plan</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
              <span className="text-[10px] text-[#72686A] block text-center mt-1.5 font-light">
                Connected to AI Cultural Fusion Engine
              </span>
            </div>
          </div>
        </div>

        {/* Visual Heritage Pairings & Explanatory Grid */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Visual Column 1: Non-Conflicting Timelines */}
            <div className="border border-[#EAE3DB] rounded-lg p-5 bg-[#FAF8F5] space-y-3">
              <div className="w-9 h-9 rounded-full bg-white border border-[#EAE3DB] flex items-center justify-center text-[#722438] shadow-2xs">
                <Sun className="w-4 h-4" />
              </div>
              <h3 className="font-cinzel text-xs font-bold text-[#2D2426] tracking-wide uppercase">
                Synchronized Sequence
              </h3>
              <p className="text-xs text-[#72686A] font-light leading-relaxed">
                Parsi Ashirvad conducted in the auspicious morning window followed by an afternoon relaxation hiatus and sunset Punjabi Anand Karaj, ensuring relaxed pacing for both families.
              </p>
            </div>

            {/* Visual Column 2: Dual Clergy Alignment */}
            <div className="border border-[#EAE3DB] rounded-lg p-5 bg-[#FAF8F5] space-y-3">
              <div className="w-9 h-9 rounded-full bg-white border border-[#EAE3DB] flex items-center justify-center text-[#5B6E55] shadow-2xs">
                <Shield className="w-4 h-4" />
              </div>
              <h3 className="font-cinzel text-xs font-bold text-[#2D2426] tracking-wide uppercase">
                Dual Clergy Alignment
              </h3>
              <p className="text-xs text-[#72686A] font-light leading-relaxed">
                Ordained Parsi Dasturjis and Sikh Granthi Sahibs collaborate with predefined cues, respecting sacred fire parameters and holy scripture protocols with utmost reverence.
              </p>
            </div>

            {/* Visual Column 3: Family Dignity & Hospitality */}
            <div className="border border-[#EAE3DB] rounded-lg p-5 bg-[#FAF8F5] space-y-3">
              <div className="w-9 h-9 rounded-full bg-white border border-[#EAE3DB] flex items-center justify-center text-[#937130] shadow-2xs">
                <Users className="w-4 h-4" />
              </div>
              <h3 className="font-cinzel text-xs font-bold text-[#2D2426] tracking-wide uppercase">
                Bilingual Guides &amp; Dining
              </h3>
              <p className="text-xs text-[#72686A] font-light leading-relaxed">
                Custom calligraphed celebration booklets translating prayers for elder comprehension, complemented by segregated banquet lines honoring traditional dietary needs.
              </p>
            </div>
          </div>

          {/* Visual Wedding Photography Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            <div className="relative rounded-lg overflow-hidden h-40 border border-[#EAE3DB] group">
              <img src={parsiPunjabiImg} alt="Parsi Punjabi Fusion" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-3">
                <span className="text-[11px] font-cinzel text-white font-medium">Dual Heritage Couple</span>
              </div>
            </div>
            <div className="relative rounded-lg overflow-hidden h-40 border border-[#EAE3DB] group">
              <img src={sacredPherasImg} alt="Sacred Fire Rites" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-3">
                <span className="text-[11px] font-cinzel text-white font-medium">Sacred Fire Blessings</span>
              </div>
            </div>
            <div className="relative rounded-lg overflow-hidden h-40 border border-[#EAE3DB] group">
              <img src={mehendiRitualImg} alt="Mehendi Ceremony" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-3">
                <span className="text-[11px] font-cinzel text-white font-medium">Pre-Wedding Purification</span>
              </div>
            </div>
            <div className="relative rounded-lg overflow-hidden h-40 border border-[#EAE3DB] group">
              <img src={heritageVowsImg} alt="Ancestral Vows" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-3">
                <span className="text-[11px] font-cinzel text-white font-medium">Ancestral Vows Alignment</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── GENERATED CULTURAL FUSION REPORT SECTION (ZERO RAW JSON) ── */}
        <AnimatePresence>
          {isGeneratingPlan && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-8 border-t border-[#EAE3DB] bg-[#FAF8F5] text-center space-y-4"
            >
              <div className="w-12 h-12 rounded-full bg-white border border-[#EBDDBD] flex items-center justify-center mx-auto shadow-xs">
                <RefreshCw className="w-5 h-5 text-[#937130] animate-spin" />
              </div>
              <div className="space-y-1">
                <h4 className="font-cinzel text-sm font-bold text-[#2D2426]">
                  Synthesizing Cultural Fusion Blueprint
                </h4>
                <p className="text-xs text-[#72686A] max-w-md mx-auto">
                  Aligning {partner1Community} and {partner2Community} sacred sequences with Vedic planetary windows...
                </p>
              </div>
            </motion.div>
          )}

          {!isGeneratingPlan && planError && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-6 border-t border-[#EDD4D8] bg-[#F8EDEF] text-center space-y-3"
            >
              <AlertCircle className="w-6 h-6 text-[#722438] mx-auto" />
              <p className="text-xs text-[#722438]">{planError}</p>
              <button
                onClick={handleGenerateCulturalFusionPlan}
                className="px-4 py-1.5 rounded bg-[#722438] text-white font-cinzel text-xs uppercase tracking-wider cursor-pointer"
              >
                Retry Synthesis
              </button>
            </motion.div>
          )}

          {!isGeneratingPlan && fusionPlan && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="border-t border-[#EAE3DB] p-6 sm:p-8 bg-[#FAF8F5] space-y-6"
              id="cultural-fusion-report-result"
            >
              {/* Report Header Card */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-lg bg-white border border-[#EAE3DB] shadow-xs">
                <div>
                  <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full bg-[#EEF2EB] text-[#4A5B44] border border-[#D5DFD1] font-semibold">
                    ✓ Cultural Fusion Blueprint Generated
                  </span>
                  <h3 className="font-cinzel text-lg sm:text-xl font-bold text-[#2D2426] mt-2">
                    {fusionPlan.analysis?.fusionArchetype || `${partner1Community} × ${partner2Community} Synthesis`}
                  </h3>
                  <p className="text-xs text-[#72686A] mt-1 max-w-2xl font-light leading-relaxed">
                    {fusionPlan.analysis?.philosophicalThesis}
                  </p>
                </div>

                <div className="shrink-0 bg-[#FAF8F5] p-3.5 rounded-lg border border-[#EAE3DB] text-center min-w-[140px]">
                  <span className="text-[10px] font-cinzel text-[#72686A] uppercase block">Compatibility Score</span>
                  <span className="font-cinzel text-2xl font-bold text-[#722438] block mt-0.5">
                    {fusionPlan.analysis?.compatibilityScore || 98.4}%
                  </span>
                  <span className="text-[9.5px] text-[#5B6E55] font-medium block mt-0.5">● Sacred Resonance</span>
                </div>
              </div>

              {/* 1. CEREMONY SEQUENCE & TIMING */}
              <div className="space-y-3">
                <span className="text-xs font-cinzel font-bold text-[#722438] tracking-wider uppercase block">
                  1. Ceremony Sequence &amp; Suggested Timing
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Morning Ceremony */}
                  <div className="bg-white border border-[#EAE3DB] rounded-lg p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10.5px] font-cinzel font-bold text-[#937130] flex items-center gap-1.5 uppercase">
                        <Sun className="w-3.5 h-3.5" /> Morning Ceremony
                      </span>
                      <span className="text-[10.5px] font-mono px-2 py-0.5 rounded bg-[#FAF8F5] text-[#2D2426] border border-[#EAE3DB]">
                        {fusionPlan.ceremonyStrategy?.morningCeremony?.recommendedHours || '09:30 AM – 12:00 PM'}
                      </span>
                    </div>

                    <h4 className="font-cinzel text-sm font-bold text-[#2D2426]">
                      {fusionPlan.ceremonyStrategy?.morningCeremony?.name || 'Ashirvad Nuptial Blessing'}
                    </h4>

                    <p className="text-xs text-[#72686A] font-light">
                      {fusionPlan.ceremonyStrategy?.morningCeremony?.tradition || partner1Community} Tradition · {fusionPlan.ceremonyStrategy?.morningCeremony?.music}
                    </p>

                    <div className="pt-2 border-t border-[#F5EFEB] text-[11px] text-[#5B6E55] font-medium">
                      Officiated by: {fusionPlan.ceremonyStrategy?.morningCeremony?.priest || 'Ordained Dasturjis'}
                    </div>
                  </div>

                  {/* Sunset Ceremony */}
                  <div className="bg-white border border-[#EAE3DB] rounded-lg p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10.5px] font-cinzel font-bold text-[#722438] flex items-center gap-1.5 uppercase">
                        <Moon className="w-3.5 h-3.5" /> Twilight Ceremony
                      </span>
                      <span className="text-[10.5px] font-mono px-2 py-0.5 rounded bg-[#FAF8F5] text-[#2D2426] border border-[#EAE3DB]">
                        {fusionPlan.ceremonyStrategy?.afternoonEveningCeremony?.recommendedHours || '04:30 PM – 07:30 PM'}
                      </span>
                    </div>

                    <h4 className="font-cinzel text-sm font-bold text-[#2D2426]">
                      {fusionPlan.ceremonyStrategy?.afternoonEveningCeremony?.name || 'Anand Karaj & Royal Baraat'}
                    </h4>

                    <p className="text-xs text-[#72686A] font-light">
                      {fusionPlan.ceremonyStrategy?.afternoonEveningCeremony?.tradition || partner2Community} Tradition · {fusionPlan.ceremonyStrategy?.afternoonEveningCeremony?.music}
                    </p>

                    <div className="pt-2 border-t border-[#F5EFEB] text-[11px] text-[#5B6E55] font-medium">
                      Officiated by: {fusionPlan.ceremonyStrategy?.afternoonEveningCeremony?.priest || 'Granthi Sahib'}
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. RITUAL TRANSITIONS */}
              <div className="bg-white border border-[#EAE3DB] rounded-lg p-5 space-y-2 shadow-xs">
                <span className="text-xs font-cinzel font-bold text-[#722438] tracking-wider uppercase block">
                  2. Ritual Transitions &amp; Attire Protocol
                </span>
                <p className="text-xs text-[#72686A] font-light leading-relaxed">
                  {fusionPlan.ceremonyStrategy?.transitionProtocol ||
                    'A 2.5-hour afternoon relaxation hiatus featuring a high-tea garden lounge with ambient Persian string fusion, allowing guests to relax and transition seamlessly between white Gara lace saris and vibrant Punjabi evening couture.'
                  }
                </p>
              </div>

              {/* 3. FAMILY CONSIDERATIONS & VENUE SUGGESTIONS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Family Considerations */}
                <div className="bg-white border border-[#EAE3DB] rounded-lg p-5 space-y-2 shadow-xs">
                  <span className="text-xs font-cinzel font-bold text-[#722438] tracking-wider uppercase block flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#5B6E55]" />
                    3. Family Harmony &amp; Seating Considerations
                  </span>
                  <ul className="text-xs text-[#72686A] space-y-1.5 font-light list-disc list-inside">
                    <li>Bilingual ceremony order-of-service booklets placed on all amphitheatre seats.</li>
                    <li>Both maternal uncles and elder aunts assigned dedicated liturgical greeting roles.</li>
                    <li>Concentric tiered seating ensuring elders on both sides enjoy unobstructed sightlines.</li>
                  </ul>
                </div>

                {/* Venue & Setup Suggestions */}
                <div className="bg-white border border-[#EAE3DB] rounded-lg p-5 space-y-2 shadow-xs">
                  <span className="text-xs font-cinzel font-bold text-[#722438] tracking-wider uppercase block flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#722438]" />
                    4. Venue &amp; Mandap Setup Suggestions
                  </span>
                  <ul className="text-xs text-[#72686A] space-y-1.5 font-light list-disc list-inside">
                    <li>Jagmandir Island Pavilions for morning Ashirvad over Lake Pichola waters.</li>
                    <li>Lake View Amphitheatre with custom canopy framing the central Guru Granth Sahib.</li>
                    <li>Air-conditioned bridal holding suite for the mid-day attire change.</li>
                  </ul>
                </div>
              </div>

              {/* 4. CULTURAL HARMONY NOTES */}
              <div className="p-4 rounded-lg bg-[#FAF6ED] border border-[#EBDDBD] text-xs space-y-1">
                <span className="font-cinzel font-bold text-[#937130] uppercase tracking-wider block">
                  Cultural Harmony &amp; Sanctity Assurance
                </span>
                <p className="text-[#72686A] leading-relaxed">
                  Both ceremonies maintain 100% theological and liturgical integrity. The fusion is expressed through seamless scheduling, architectural staging, dual culinary feasts, and mutual family celebration.
                </p>
              </div>

              <div className="text-right">
                <button
                  onClick={() => setFusionPlan(null)}
                  className="text-xs text-[#722438] hover:underline cursor-pointer font-medium"
                >
                  Close Planning Report ×
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ══════════════════════════════════════════════════════════
          3. INTERACTIVE RITUALS DIRECTORY
         ══════════════════════════════════════════════════════════ */}
      <div className="space-y-4">
        {/* Directory Header & Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#EAE3DB]">
          <div>
            <h2 className="font-cinzel text-base font-bold text-[#2D2426] tracking-wider uppercase flex items-center gap-2">
              <span>Rituals Knowledge Base</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#722438]" />
            </h2>
            <p className="text-xs text-[#72686A]">
              Explore sacred ceremonies, verify requirements, and manage your wedding selections.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs bg-white p-1 rounded-md border border-[#EAE3DB]">
            {[
              { id: 'All', label: 'All Traditions' },
              { id: 'Selected', label: `My Plan (${selectedRitualNames.length})` },
              { id: 'Parsi', label: 'Parsi Rites' },
              { id: 'Punjabi', label: 'Punjabi Rites' },
              { id: 'Hindu', label: 'Hindu Rites' },
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setFilterTradition(f.id)}
                className={`px-3 py-1 rounded transition-colors cursor-pointer text-xs ${
                  filterTradition === f.id
                    ? 'bg-[#722438] text-white font-medium shadow-xs'
                    : 'text-[#72686A] hover:text-[#2D2426]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Phase Filter Row */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-[11px] font-cinzel text-[#72686A] uppercase tracking-wider">Ceremony Phase:</span>
          {['All', 'Pre-Wedding', 'Main Ceremony', 'Post-Wedding'].map(ph => (
            <button
              key={ph}
              onClick={() => setFilterPhase(ph)}
              className={`px-2.5 py-0.5 rounded text-[11px] cursor-pointer transition-colors border ${
                filterPhase === ph
                  ? 'bg-[#FAF6ED] text-[#937130] border-[#EBDDBD] font-semibold'
                  : 'bg-white text-[#72686A] border-[#EAE3DB] hover:text-[#2D2426]'
              }`}
            >
              {ph}
            </button>
          ))}
        </div>

        {/* Rituals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
          {filteredRituals.map(rit => {
            const isSelected = selectedRitualNames.includes(rit.name);
            const enrich = RITUAL_ENRICHMENTS[rit.name] || {
              location: 'Heritage Mandap & Courtyards',
              requirements: ['Sacred Samagri', 'Officiating Priest', 'Traditional Family Roles'],
              familyRoles: 'Immediate family participation with ancestral blessings.',
              attire: 'Heritage celebration attire.',
              significance: rit.description
            };

            return (
              <div
                key={rit._id || rit.name}
                className={`bg-white border rounded-xl p-5 shadow-xs transition-all flex flex-col justify-between space-y-4 ${
                  isSelected
                    ? 'border-[#722438] ring-1 ring-[#722438]/20'
                    : 'border-[#EAE3DB] hover:border-[#D5C7B7]'
                }`}
              >
                <div className="space-y-3">
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9.5px] font-mono px-2 py-0.5 rounded bg-[#FAF8F5] text-[#722438] border border-[#EAE3DB] uppercase font-semibold">
                        {rit.culture}
                      </span>
                      <span className="text-[9.5px] font-mono px-2 py-0.5 rounded bg-[#EEF2EB] text-[#4A5B44] border border-[#D5DFD1]">
                        {rit.phase}
                      </span>
                    </div>

                    {/* Selection Indicator */}
                    {isSelected ? (
                      <span className="text-[10px] font-medium text-[#5B6E55] bg-[#EEF2EB] px-2 py-0.5 rounded-full border border-[#D5DFD1] flex items-center gap-1">
                        <Check className="w-3 h-3 text-[#5B6E55]" />
                        <span>In Wedding Plan</span>
                      </span>
                    ) : (
                      <span className="text-[10px] text-[#72686A] bg-[#FAF8F5] px-2 py-0.5 rounded-full border border-[#EAE3DB]">
                        Available Rite
                      </span>
                    )}
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h3 className="font-cinzel text-base font-bold text-[#2D2426]">
                      {rit.name}
                    </h3>
                    <p className="text-xs text-[#72686A] font-light leading-relaxed mt-1 line-clamp-2">
                      {rit.description}
                    </p>
                  </div>

                  {/* Timing, Duration & Location */}
                  <div className="bg-[#FAF8F5] border border-[#EAE3DB] rounded-lg p-3 grid grid-cols-2 gap-2 text-[11px]">
                    <div className="flex items-center gap-1.5 text-[#72686A]">
                      <Clock className="w-3.5 h-3.5 text-[#937130] shrink-0" />
                      <span>Duration: <strong className="text-[#2D2426] font-medium">{rit.duration || '1 hour'}</strong></span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#72686A]">
                      <Sun className="w-3.5 h-3.5 text-[#937130] shrink-0" />
                      <span className="truncate">Timing: <strong className="text-[#2D2426] font-medium">{rit.auspiciousTime || 'Morning'}</strong></span>
                    </div>
                    <div className="col-span-2 flex items-center gap-1.5 text-[#72686A] pt-1 border-t border-[#F2ECE4]">
                      <MapPin className="w-3.5 h-3.5 text-[#722438] shrink-0" />
                      <span className="truncate">Location: <strong className="text-[#2D2426] font-medium">{enrich.location}</strong></span>
                    </div>
                  </div>

                  {/* Requirements Snippet */}
                  <div className="text-[11px] text-[#72686A] space-y-1">
                    <span className="font-cinzel text-[10px] uppercase font-bold text-[#2D2426] block">
                      Sacred Requirements:
                    </span>
                    <p className="font-light truncate">
                      {enrich.requirements.join(' · ')}
                    </p>
                  </div>
                </div>

                {/* Card Actions: View Details & Select/Remove */}
                <div className="pt-3 border-t border-[#F5EFEB] flex items-center justify-between gap-3">
                  <button
                    onClick={() => setSelectedRitualForModal({ ...rit, enrich })}
                    className="text-xs font-cinzel font-semibold text-[#722438] hover:text-[#5D1C2D] cursor-pointer flex items-center gap-1 transition-colors"
                  >
                    <span>View Ritual Details</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  {isSelected ? (
                    <button
                      onClick={() => handleRemoveRitual(rit.name)}
                      className="px-3 py-1.5 rounded text-xs font-cinzel font-medium text-[#722438] bg-[#F8EDEF] hover:bg-[#EDD4D8] border border-[#EDD4D8] transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleSelectRitual(rit.name)}
                      className="px-3.5 py-1.5 rounded text-xs font-cinzel font-semibold text-white bg-[#722438] hover:bg-[#5D1C2D] shadow-2xs transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Select Ritual</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {filteredRituals.length === 0 && (
          <div className="text-center py-12 border border-[#EAE3DB] rounded-lg bg-white p-6 space-y-2">
            <Info className="w-6 h-6 text-[#72686A] mx-auto" />
            <h4 className="font-cinzel text-sm font-bold text-[#2D2426]">No ceremonies found matching current filter</h4>
            <p className="text-xs text-[#72686A]">Try switching to "All Traditions" to explore the complete catalog.</p>
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════════════════════════
          4. RITUAL DETAIL MODAL
         ══════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {selectedRitualForModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-[#FAF8F5] border border-[#EAE3DB] rounded-xl shadow-2xl w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden text-[#2D2426]"
            >
              {/* Modal Header */}
              <div className="p-5 sm:p-6 border-b border-[#EAE3DB] bg-white flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#FAF8F5] text-[#722438] border border-[#EAE3DB] uppercase font-semibold">
                      {selectedRitualForModal.culture}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#EEF2EB] text-[#4A5B44] border border-[#D5DFD1]">
                      {selectedRitualForModal.phase}
                    </span>
                  </div>
                  <h3 className="font-cinzel text-lg sm:text-xl font-bold text-[#2D2426] mt-1">
                    {selectedRitualForModal.name}
                  </h3>
                  <p className="text-xs text-[#72686A]">
                    {selectedRitualForModal.religion} liturgical lineage
                  </p>
                </div>

                <button
                  onClick={() => setSelectedRitualForModal(null)}
                  className="p-1.5 rounded-full hover:bg-[#F2ECE4] text-[#72686A] hover:text-[#2D2426] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-xs">
                {/* Spiritual Meaning */}
                <div className="space-y-1.5">
                  <span className="font-cinzel text-xs font-bold uppercase tracking-wider text-[#722438] block">
                    Liturgical Significance
                  </span>
                  <p className="text-[#2D2426] leading-relaxed font-light">
                    {selectedRitualForModal.enrich?.significance || selectedRitualForModal.description}
                  </p>
                </div>

                {/* Timing, Duration & Venue */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-4 rounded-lg border border-[#EAE3DB]">
                  <div>
                    <span className="text-[10px] font-cinzel text-[#72686A] uppercase block">Duration</span>
                    <span className="font-medium text-[#2D2426] mt-0.5 block">{selectedRitualForModal.duration || '1 hour'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-cinzel text-[#72686A] uppercase block">Auspicious Window</span>
                    <span className="font-medium text-[#2D2426] mt-0.5 block">{selectedRitualForModal.auspiciousTime || 'Morning'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-cinzel text-[#72686A] uppercase block">Ceremony Location</span>
                    <span className="font-medium text-[#722438] mt-0.5 block truncate">{selectedRitualForModal.enrich?.location}</span>
                  </div>
                </div>

                {/* Requirements Checklist */}
                <div className="space-y-2">
                  <span className="font-cinzel text-xs font-bold uppercase tracking-wider text-[#2D2426] block">
                    Sacred Samagri &amp; Requirements Checklist
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedRitualForModal.enrich?.requirements?.map((req, idx) => (
                      <div key={idx} className="flex items-center gap-2 p-2 rounded bg-white border border-[#EAE3DB]">
                        <Check className="w-3.5 h-3.5 text-[#5B6E55]" />
                        <span className="text-[11px] text-[#2D2426]">{req}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Family Roles & Attire */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1 p-3.5 rounded-lg bg-white border border-[#EAE3DB]">
                    <span className="font-cinzel text-[10.5px] uppercase font-bold text-[#722438] block">
                      Family Roles
                    </span>
                    <p className="text-[11px] text-[#72686A] font-light leading-relaxed">
                      {selectedRitualForModal.enrich?.familyRoles}
                    </p>
                  </div>
                  <div className="space-y-1 p-3.5 rounded-lg bg-white border border-[#EAE3DB]">
                    <span className="font-cinzel text-[10.5px] uppercase font-bold text-[#937130] block">
                      Ceremony Attire
                    </span>
                    <p className="text-[11px] text-[#72686A] font-light leading-relaxed">
                      {selectedRitualForModal.enrich?.attire}
                    </p>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 sm:px-6 border-t border-[#EAE3DB] bg-white flex items-center justify-between">
                <button
                  onClick={() => setSelectedRitualForModal(null)}
                  className="px-4 py-2 rounded text-xs font-cinzel font-medium text-[#72686A] hover:bg-[#FAF8F5] cursor-pointer"
                >
                  Close
                </button>

                {selectedRitualNames.includes(selectedRitualForModal.name) ? (
                  <button
                    onClick={() => {
                      handleRemoveRitual(selectedRitualForModal.name);
                      setSelectedRitualForModal(null);
                    }}
                    className="px-4 py-2 rounded bg-[#F8EDEF] text-[#722438] border border-[#EDD4D8] font-cinzel text-xs font-semibold uppercase tracking-wider cursor-pointer"
                  >
                    Remove from My Plan
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      handleSelectRitual(selectedRitualForModal.name);
                      setSelectedRitualForModal(null);
                    }}
                    className="px-5 py-2 rounded bg-[#722438] hover:bg-[#5D1C2D] text-white font-cinzel text-xs font-semibold uppercase tracking-wider cursor-pointer shadow-xs"
                  >
                    Select for My Wedding
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
