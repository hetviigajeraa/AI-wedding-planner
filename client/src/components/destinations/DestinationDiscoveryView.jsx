import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, Users, Coins, Sparkles, Check, ChevronRight, X, 
  Search, SlidersHorizontal, RefreshCw, Compass, Building, 
  Calendar, Plane, ShieldCheck, Heart, AlertCircle, ExternalLink
} from 'lucide-react';
import { api } from '../../services/api';

// Static assets bundled for reliable production & offline rendering
import destUdaipurImg from '../../assets/dest_udaipur.jpg';
import destJaipurImg from '../../assets/dest_jaipur.jpg';
import destGoaImg from '../../assets/dest_goa.jpg';
import destKeralaImg from '../../assets/dest_kerala.jpg';
import palaceImg from '../../assets/palace_destination.png';

export default function DestinationDiscoveryView({ weddingProfile: initialProfile, onProfileUpdated }) {
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(initialProfile || null);
  const [selectedDestId, setSelectedDestId] = useState(null);
  const [activeModalDest, setActiveModalDest] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [selectedBudgetTier, setSelectedBudgetTier] = useState('all');
  const [selectedCapacity, setSelectedCapacity] = useState('all');
  const [selectedStyle, setSelectedStyle] = useState('all');

  // Load initial destinations and profile
  useEffect(() => {
    fetchInitialData();
  }, []);

  // Synchronize with parent profile updates
  useEffect(() => {
    if (initialProfile) {
      setProfile(initialProfile);
      if (initialProfile.selectedDestinationId) {
        setSelectedDestId(initialProfile.selectedDestinationId);
      } else if (initialProfile.city) {
        // Fallback match by city name
        const match = destinations.find(d => 
          d.city?.toLowerCase() === initialProfile.city?.toLowerCase() ||
          d.name?.toLowerCase().includes(initialProfile.city?.toLowerCase())
        );
        if (match) setSelectedDestId(match._id);
      }
    }
  }, [initialProfile, destinations]);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [destRes, profRes] = await Promise.all([
        api.destinations.getAll().catch(() => ({ data: { destinations: [] } })),
        api.wedding.getProfile().catch(() => ({ data: { profile: null } }))
      ]);

      const fetchedDestinations = destRes.data?.destinations || [];
      setDestinations(fetchedDestinations);

      const fetchedProfile = profRes.data?.profile || initialProfile || null;
      if (fetchedProfile) {
        setProfile(fetchedProfile);
        const storedDestId = fetchedProfile.selectedDestinationId || 
          fetchedProfile.preferences?.selectedDestinationId;
        
        if (storedDestId) {
          setSelectedDestId(storedDestId);
        } else if (fetchedProfile.city) {
          const match = fetchedDestinations.find(d => 
            d.city?.toLowerCase() === fetchedProfile.city?.toLowerCase() ||
            d.name?.toLowerCase().includes(fetchedProfile.city?.toLowerCase())
          );
          if (match) setSelectedDestId(match._id);
        }
      }
    } catch (err) {
      console.error('Error loading destination discovery:', err);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Resolve best image source for each destination
  const getDestinationImage = (dest) => {
    if (!dest) return palaceImg;
    const name = (dest.name || '').toLowerCase();
    const city = (dest.city || '').toLowerCase();
    const state = (dest.state || '').toLowerCase();

    if (city.includes('udaipur') || name.includes('udaipur') || name.includes('udaivilas')) return destUdaipurImg;
    if (city.includes('jaipur') || name.includes('jaipur') || name.includes('samode')) return destJaipurImg;
    if (city.includes('goa') || name.includes('goa') || name.includes('aguada')) return destGoaImg;
    if (city.includes('kerala') || city.includes('kumarakom') || state.includes('kerala')) return destKeralaImg;
    return dest.image || palaceImg;
  };

  // Derive venue architectural style
  const getDestinationStyle = (dest) => {
    const text = `${dest.name} ${dest.description} ${dest.city}`.toLowerCase();
    if (text.includes('palace') || text.includes('udaivilas')) return 'Royal Palace Heritage';
    if (text.includes('citadel') || text.includes('haveli') || text.includes('fortress')) return 'Fortress Citadel';
    if (text.includes('clifftop') || text.includes('goa') || text.includes('beach')) return 'Coastal Oceanfront';
    if (text.includes('backwater') || text.includes('kerala') || text.includes('lagoon')) return 'Backwater Lagoon';
    return 'Royal Heritage';
  };

  // Numerical cost estimation for filtering
  const getEstimatedNumericCost = (dest) => {
    if (dest.costNumeric) return dest.costNumeric;
    const costStr = dest.cost || '';
    if (costStr.includes('Cr')) {
      const match = costStr.match(/(\d+(\.\d+)?)\s*Cr/);
      if (match) return parseFloat(match[1]) * 10000000;
    }
    if (costStr.includes('L')) {
      const match = costStr.match(/(\d+)\s*L/);
      if (match) return parseFloat(match[1]) * 100000;
    }
    return 15000000;
  };

  // Numerical capacity for filtering
  const getMaxCapacity = (dest) => {
    const capStr = dest.capacity || '';
    const match = capStr.match(/(\d+)\s*Guests/i) || capStr.match(/-(\d+)/);
    if (match) return parseInt(match[1], 10);
    return 400;
  };

  // "Find Your Perfect Destination" recommendation algorithm
  const recommendedDestination = useMemo(() => {
    if (!destinations.length) return null;

    const preferredCity = (profile?.city || 'Udaipur').toLowerCase();
    const guestCount = parseInt(profile?.guestCount || '350', 10);
    
    // Score each destination
    const scored = destinations.map(d => {
      let score = 80;
      const dCity = (d.city || '').toLowerCase();
      const dName = (d.name || '').toLowerCase();

      // Location match
      if (dCity.includes(preferredCity) || dName.includes(preferredCity)) score += 15;
      
      // Capacity match
      const maxCap = getMaxCapacity(d);
      if (maxCap >= guestCount && maxCap <= guestCount + 300) score += 10;
      
      // Cultural fusion friendliness
      if (dCity.includes('udaipur')) score += 8; // dual-ceremony ghats
      if (dCity.includes('jaipur')) score += 5;
      
      return { destination: d, score: Math.min(score, 99) };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored[0];
  }, [destinations, profile]);

  // Filter destinations
  const filteredDestinations = useMemo(() => {
    return destinations.filter(dest => {
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesQuery = 
          (dest.name || '').toLowerCase().includes(q) ||
          (dest.city || '').toLowerCase().includes(q) ||
          (dest.state || '').toLowerCase().includes(q) ||
          (dest.description || '').toLowerCase().includes(q) ||
          (dest.highlights || []).some(h => h.toLowerCase().includes(q));
        if (!matchesQuery) return false;
      }

      // Location
      if (selectedLocation !== 'all') {
        if ((dest.city || '').toLowerCase() !== selectedLocation.toLowerCase()) {
          return false;
        }
      }

      // Budget tier
      if (selectedBudgetTier !== 'all') {
        const costNum = getEstimatedNumericCost(dest);
        if (selectedBudgetTier === 'tier1' && costNum > 15000000) return false; // < 1.5 Cr
        if (selectedBudgetTier === 'tier2' && (costNum < 15000000 || costNum > 25000000)) return false; // 1.5 - 2.5 Cr
        if (selectedBudgetTier === 'tier3' && costNum < 25000000) return false; // > 2.5 Cr
      }

      // Capacity
      if (selectedCapacity !== 'all') {
        const cap = getMaxCapacity(dest);
        if (selectedCapacity === 'intimate' && cap > 250) return false;
        if (selectedCapacity === 'grand' && (cap < 250 || cap > 550)) return false;
        if (selectedCapacity === 'imperial' && cap < 550) return false;
      }

      // Wedding Style
      if (selectedStyle !== 'all') {
        const style = getDestinationStyle(dest);
        if (style !== selectedStyle) return false;
      }

      return true;
    });
  }, [destinations, searchQuery, selectedLocation, selectedBudgetTier, selectedCapacity, selectedStyle]);

  // Handle "Select Destination"
  const handleSelectDestination = async (dest) => {
    try {
      setActionLoading(true);
      const updatedProfileData = {
        ...profile,
        city: dest.city,
        state: dest.state,
        venueType: getDestinationStyle(dest),
        selectedDestinationId: dest._id,
        selectedDestinationName: dest.name,
        preferences: {
          ...(profile?.preferences || {}),
          selectedDestinationId: dest._id,
          selectedDestinationName: dest.name,
          destinationLocation: `${dest.city}, ${dest.state}`
        }
      };

      const res = await api.wedding.updateProfile(updatedProfileData);
      if (res.data?.success) {
        setSelectedDestId(dest._id);
        const updated = res.data.profile || updatedProfileData;
        setProfile(updated);
        if (onProfileUpdated) onProfileUpdated(updated);
        showToast(`✦ "${dest.name}" has been officially selected as your wedding destination!`);
      }
    } catch (err) {
      console.error('Error selecting destination:', err);
      showToast('Error saving destination selection. Please try again.');
    } finally {
      setActionLoading(false);
      if (activeModalDest && activeModalDest._id === dest._id) {
        // Keep modal open or let user explore further
      }
    }
  };

  const selectedDestObj = destinations.find(d => d._id === selectedDestId);

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 bg-[#722438] text-[#FAF8F5] border border-[#937130]/50 px-5 py-3.5 rounded-lg shadow-xl flex items-center gap-3 text-xs tracking-wide"
          >
            <Sparkles className="w-4 h-4 text-[#EBDDBD] shrink-0 animate-pulse" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Section Header ── */}
      <div className="bg-[#FAF8F5] border border-[#EAE3DB] rounded-2xl p-6 md:p-8 shadow-xs relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-[#722438]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <span className="text-[10px] font-cinzel tracking-[0.25em] text-[#937130] uppercase font-bold flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5" />
              Heritage &amp; Harmony · Destination Discovery
            </span>
            <h1 className="font-cinzel text-2xl md:text-3xl font-bold text-[#2D2426] tracking-wide">
              Royal Destination Wedding Discovery
            </h1>
            <p className="font-cormorant text-base md:text-lg text-[#72686A] italic leading-relaxed">
              Explore royal palaces, cliff-top fortresses, and tranquil backwater havelis handpicked to honor both families' cultural protocols in majestic splendor.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={fetchInitialData}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#EAE3DB] bg-white text-[#722438] hover:bg-[#FAF6ED] text-xs font-medium tracking-wide transition-all shadow-2xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#937130]' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Selected Destination Banner */}
        {selectedDestObj && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 pt-5 border-t border-[#EAE3DB] flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#5B6E55]/10 p-4 rounded-xl border-dashed border-[#5B6E55]/30"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#5B6E55] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Check className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-mono tracking-widest uppercase bg-[#5B6E55] text-white px-2 py-0.5 rounded font-semibold">
                    Current Selection
                  </span>
                  <span className="text-xs text-[#5B6E55] font-semibold tracking-wide">
                    {selectedDestObj.city}, {selectedDestObj.state}
                  </span>
                </div>
                <h4 className="font-cinzel text-base font-bold text-[#2D2426] mt-0.5">
                  {selectedDestObj.name}
                </h4>
              </div>
            </div>

            <button
              onClick={() => setActiveModalDest(selectedDestObj)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-[#2D2426] text-[#FAF8F5] hover:bg-[#722438] text-xs font-medium tracking-wider transition-colors shrink-0"
            >
              View Venue Details <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </div>

      {/* ── Featured Section: "Find Your Perfect Destination" ── */}
      {recommendedDestination && (
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-gradient-to-br from-[#722438] to-[#451320] text-[#FAF8F5] rounded-2xl p-6 md:p-8 shadow-md relative overflow-hidden border border-[#937130]/30"
        >
          {/* Subtle gold ornamentation */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#937130]/20 via-transparent to-transparent pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-[#937130]/10 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 bg-[#FAF8F5]/10 backdrop-blur-xs px-3 py-1 rounded-full border border-[#FAF8F5]/20 text-[10px] font-mono tracking-widest text-[#EBDDBD] uppercase">
                <Sparkles className="w-3 h-3 text-[#EBDDBD]" />
                Curated Recommendation · {recommendedDestination.score}% Compatibility
              </div>

              <div>
                <span className="text-xs font-cinzel uppercase tracking-[0.2em] text-[#EBDDBD]/80 block">
                  Find Your Perfect Destination
                </span>
                <h2 className="font-cinzel text-2xl md:text-3xl font-bold text-[#FAF8F5] mt-1">
                  {recommendedDestination.destination.name}
                </h2>
                <div className="flex items-center gap-2 text-xs text-[#EBDDBD] mt-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{recommendedDestination.destination.location}</span>
                  <span className="opacity-40">•</span>
                  <span>{recommendedDestination.destination.capacity}</span>
                </div>
              </div>

              <p className="text-xs md:text-sm font-light text-[#FAF8F5]/90 leading-relaxed font-cormorant text-justify">
                {recommendedDestination.destination.description}
              </p>

              {/* Match Criteria Chips */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="bg-[#FAF8F5]/5 border border-[#FAF8F5]/10 rounded-lg p-2.5">
                  <span className="text-[9px] uppercase tracking-wider text-[#EBDDBD]/70 block font-mono">Your Budget</span>
                  <span className="text-xs font-cinzel font-bold text-white mt-0.5 block">{profile?.budget || '₹1.5 Cr Tier'}</span>
                </div>
                <div className="bg-[#FAF8F5]/5 border border-[#FAF8F5]/10 rounded-lg p-2.5">
                  <span className="text-[9px] uppercase tracking-wider text-[#EBDDBD]/70 block font-mono">Guest Count</span>
                  <span className="text-xs font-cinzel font-bold text-white mt-0.5 block">{profile?.guestCount || '350'} Guests</span>
                </div>
                <div className="bg-[#FAF8F5]/5 border border-[#FAF8F5]/10 rounded-lg p-2.5">
                  <span className="text-[9px] uppercase tracking-wider text-[#EBDDBD]/70 block font-mono">Wedding Style</span>
                  <span className="text-xs font-cinzel font-bold text-white mt-0.5 block">{profile?.venueType || 'Heritage Palace'}</span>
                </div>
                <div className="bg-[#FAF8F5]/5 border border-[#FAF8F5]/10 rounded-lg p-2.5">
                  <span className="text-[9px] uppercase tracking-wider text-[#EBDDBD]/70 block font-mono">Dual Harmony</span>
                  <span className="text-xs font-cinzel font-bold text-white mt-0.5 block">100% Protocol Match</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-3">
                <button
                  onClick={() => handleSelectDestination(recommendedDestination.destination)}
                  disabled={actionLoading || selectedDestId === recommendedDestination.destination._id}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-xs font-cinzel font-bold tracking-wider uppercase transition-all shadow-md ${
                    selectedDestId === recommendedDestination.destination._id
                      ? 'bg-[#5B6E55] text-white cursor-default'
                      : 'bg-[#937130] hover:bg-[#805f24] text-white hover:shadow-lg'
                  }`}
                >
                  {selectedDestId === recommendedDestination.destination._id ? (
                    <>
                      <Check className="w-4 h-4" /> Selected Destination
                    </>
                  ) : (
                    <>
                      <Heart className="w-4 h-4 text-[#FAF8F5]" /> Select This Destination
                    </>
                  )}
                </button>

                <button
                  onClick={() => setActiveModalDest(recommendedDestination.destination)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md border border-[#FAF8F5]/30 hover:border-white text-xs font-medium text-[#FAF8F5] hover:bg-white/10 transition-colors"
                >
                  Explore Venue Details <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Featured Image */}
            <div className="lg:col-span-5 relative group overflow-hidden rounded-xl border border-[#937130]/40 shadow-xl">
              <div className="aspect-4/3 w-full overflow-hidden bg-black/40">
                <img
                  src={getDestinationImage(recommendedDestination.destination)}
                  alt={recommendedDestination.destination.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  loading="lazy"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-white">
                <span className="font-mono bg-black/60 px-2.5 py-1 rounded backdrop-blur-xs border border-white/20">
                  {recommendedDestination.destination.cost}
                </span>
                <span className="font-cinzel tracking-wider text-[#EBDDBD]">
                  {recommendedDestination.destination.city}
                </span>
              </div>
            </div>

          </div>
        </motion.div>
      )}

      {/* ── Multi-Factor Filter Suite ── */}
      <div className="bg-[#FAF8F5] border border-[#EAE3DB] rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search Bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#72686A] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by palace, city, architectural highlights..."
              className="w-full pl-9 pr-4 py-2 bg-white border border-[#EAE3DB] rounded-lg text-xs text-[#2D2426] placeholder-[#72686A]/60 focus:outline-hidden focus:border-[#722438] transition-colors"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#72686A] hover:text-[#2D2426]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick reset if any filter active */}
          {(selectedLocation !== 'all' || selectedBudgetTier !== 'all' || selectedCapacity !== 'all' || selectedStyle !== 'all' || searchQuery) && (
            <button
              onClick={() => {
                setSelectedLocation('all');
                setSelectedBudgetTier('all');
                setSelectedCapacity('all');
                setSelectedStyle('all');
                setSearchQuery('');
              }}
              className="text-xs text-[#722438] hover:text-[#451320] font-medium underline underline-offset-2 flex items-center gap-1 shrink-0 self-end md:self-auto"
            >
              <X className="w-3.5 h-3.5" /> Reset Filters
            </button>
          )}
        </div>

        {/* Filter Selectors Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-[#EAE3DB]/80 text-xs">
          
          {/* 1. Location */}
          <div className="space-y-1">
            <label className="text-[10px] font-cinzel uppercase tracking-wider text-[#72686A] block">
              Location
            </label>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full bg-white border border-[#EAE3DB] rounded-md px-3 py-1.5 text-xs text-[#2D2426] focus:outline-hidden focus:border-[#722438]"
            >
              <option value="all">All Locations</option>
              <option value="Udaipur">Udaipur, Rajasthan</option>
              <option value="Jaipur">Jaipur, Rajasthan</option>
              <option value="Goa">Goa Coastal Coast</option>
              <option value="Kumarakom">Kumarakom, Kerala</option>
            </select>
          </div>

          {/* 2. Budget Tier */}
          <div className="space-y-1">
            <label className="text-[10px] font-cinzel uppercase tracking-wider text-[#72686A] block">
              Estimated Budget
            </label>
            <select
              value={selectedBudgetTier}
              onChange={(e) => setSelectedBudgetTier(e.target.value)}
              className="w-full bg-white border border-[#EAE3DB] rounded-md px-3 py-1.5 text-xs text-[#2D2426] focus:outline-hidden focus:border-[#722438]"
            >
              <option value="all">All Budget Tiers</option>
              <option value="tier1">Under ₹1.5 Cr (Boutique &amp; Waterside)</option>
              <option value="tier2">₹1.5 Cr – ₹2.5 Cr (Grand Royal)</option>
              <option value="tier3">Above ₹2.5 Cr (Imperial Palace)</option>
            </select>
          </div>

          {/* 3. Guest Capacity */}
          <div className="space-y-1">
            <label className="text-[10px] font-cinzel uppercase tracking-wider text-[#72686A] block">
              Guest Capacity
            </label>
            <select
              value={selectedCapacity}
              onChange={(e) => setSelectedCapacity(e.target.value)}
              className="w-full bg-white border border-[#EAE3DB] rounded-md px-3 py-1.5 text-xs text-[#2D2426] focus:outline-hidden focus:border-[#722438]"
            >
              <option value="all">Any Capacity</option>
              <option value="intimate">Intimate (&lt; 250 Guests)</option>
              <option value="grand">Grand (250 – 550 Guests)</option>
              <option value="imperial">Imperial (&gt; 550 Guests)</option>
            </select>
          </div>

          {/* 4. Wedding Style */}
          <div className="space-y-1">
            <label className="text-[10px] font-cinzel uppercase tracking-wider text-[#72686A] block">
              Architectural Style
            </label>
            <select
              value={selectedStyle}
              onChange={(e) => setSelectedStyle(e.target.value)}
              className="w-full bg-white border border-[#EAE3DB] rounded-md px-3 py-1.5 text-xs text-[#2D2426] focus:outline-hidden focus:border-[#722438]"
            >
              <option value="all">All Styles</option>
              <option value="Royal Palace Heritage">Royal Palace Heritage</option>
              <option value="Fortress Citadel">Fortress Citadel</option>
              <option value="Coastal Oceanfront">Coastal Oceanfront</option>
              <option value="Backwater Lagoon">Backwater Lagoon</option>
            </select>
          </div>

        </div>

        <div className="flex items-center justify-between text-[11px] text-[#72686A] pt-1">
          <span>Showing <strong>{filteredDestinations.length}</strong> of <strong>{destinations.length}</strong> destination venues</span>
          <span className="text-[10px] font-mono text-[#5B6E55]">All venues verified for dual cross-cultural ceremony permits</span>
        </div>
      </div>

      {/* ── Loading Skeleton ── */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="bg-white border border-[#EAE3DB] rounded-xl p-5 space-y-4 animate-pulse">
              <div className="aspect-16/9 bg-[#FAF8F5] rounded-lg" />
              <div className="h-5 bg-[#FAF8F5] rounded w-3/4" />
              <div className="h-3 bg-[#FAF8F5] rounded w-1/2" />
              <div className="h-10 bg-[#FAF8F5] rounded" />
            </div>
          ))}
        </div>
      )}

      {/* ── Empty State ── */}
      {!loading && filteredDestinations.length === 0 && (
        <div className="bg-white border border-[#EAE3DB] rounded-2xl p-12 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#FAF8F5] border border-[#EAE3DB] flex items-center justify-center text-[#722438]">
            <Compass className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-cinzel text-lg font-bold text-[#2D2426]">No Destinations Match Your Filter</h3>
            <p className="text-xs text-[#72686A] max-w-md mx-auto">
              We could not find any venues matching your active criteria. Try broadening your budget or capacity selections.
            </p>
          </div>
          <button
            onClick={() => {
              setSelectedLocation('all');
              setSelectedBudgetTier('all');
              setSelectedCapacity('all');
              setSelectedStyle('all');
              setSearchQuery('');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#722438] text-white text-xs font-medium hover:bg-[#5a1b2c] transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      )}

      {/* ── Destination Cards Grid ── */}
      {!loading && filteredDestinations.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredDestinations.map((dest, idx) => {
            const isSelected = selectedDestId === dest._id;
            const style = getDestinationStyle(dest);
            const imageSrc = getDestinationImage(dest);

            return (
              <motion.div
                key={dest._id || idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className={`bg-white rounded-2xl border transition-all duration-300 flex flex-col overflow-hidden shadow-xs hover:shadow-md group ${
                  isSelected ? 'border-[#5B6E55] ring-2 ring-[#5B6E55]/30' : 'border-[#EAE3DB] hover:border-[#D5C7B7]'
                }`}
              >
                {/* Image Container with Hover Zoom & Badges */}
                <div className="relative aspect-16/10 w-full overflow-hidden bg-stone-100">
                  <img
                    src={imageSrc}
                    alt={dest.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    loading="lazy"
                  />
                  
                  {/* Subtle Dark Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                  {/* Top Badges */}
                  <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono tracking-wider uppercase px-2.5 py-1 rounded bg-black/60 text-[#EBDDBD] border border-white/20 backdrop-blur-xs font-semibold">
                      {dest.city}, {dest.state}
                    </span>

                    {isSelected ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono tracking-wider uppercase px-2.5 py-1 rounded bg-[#5B6E55] text-white shadow-xs font-semibold">
                        <Check className="w-3 h-3" /> Selected
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono tracking-wider uppercase px-2.5 py-1 rounded bg-white/90 text-[#2D2426] backdrop-blur-xs font-semibold">
                        {style}
                      </span>
                    )}
                  </div>

                  {/* Bottom Image Stats */}
                  <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-xs text-white">
                    <div className="flex items-center gap-1.5 font-cinzel text-sm font-bold text-[#EBDDBD]">
                      <Coins className="w-4 h-4 text-[#EBDDBD]" />
                      <span>{dest.cost}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-white/90">
                      <Users className="w-3.5 h-3.5 text-[#EBDDBD]" />
                      <span>{dest.capacity}</span>
                    </div>
                  </div>
                </div>

                {/* Content Section */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-[11px] text-[#72686A]">
                        <MapPin className="w-3.5 h-3.5 text-[#937130]" />
                        <span>{dest.location}</span>
                      </div>
                      <h3 className="font-cinzel text-xl font-bold text-[#2D2426] group-hover:text-[#722438] transition-colors">
                        {dest.name}
                      </h3>
                    </div>

                    <p className="text-xs text-[#72686A] font-light leading-relaxed font-cormorant line-clamp-3">
                      {dest.description}
                    </p>

                    {/* Suitability Banner */}
                    <div className="bg-[#FAF8F5] border border-[#EAE3DB] rounded-lg p-3 space-y-1">
                      <div className="flex items-center gap-1.5 text-[10px] font-cinzel uppercase tracking-wider text-[#722438] font-bold">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#5B6E55]" />
                        Wedding Suitability
                      </div>
                      <p className="text-[11px] text-[#2D2426] font-medium leading-snug">
                        {dest.culturalSuitability || 'Suitable for Dual Tradition Ceremonies, Grand Baraat & Sacred Fire Mandap'}
                      </p>
                    </div>

                    {/* Highlights Pills */}
                    {dest.highlights && dest.highlights.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {dest.highlights.map((hl, hIdx) => (
                          <span
                            key={hIdx}
                            className="text-[10px] px-2 py-0.5 rounded bg-[#FAF6ED] text-[#72686A] border border-[#EAE3DB]"
                          >
                            ✦ {hl}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Card Actions */}
                  <div className="pt-4 border-t border-[#EAE3DB] flex items-center justify-between gap-3">
                    <button
                      onClick={() => setActiveModalDest(dest)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#EAE3DB] hover:border-[#722438] text-[#2D2426] hover:text-[#722438] text-xs font-medium tracking-wide transition-colors"
                    >
                      Explore Destination <ChevronRight className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleSelectDestination(dest)}
                      disabled={actionLoading || isSelected}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-cinzel font-bold tracking-wider uppercase transition-all shadow-xs ${
                        isSelected
                          ? 'bg-[#5B6E55] text-white cursor-default'
                          : 'bg-[#722438] hover:bg-[#5a1b2c] text-white hover:shadow-sm'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Selected
                        </>
                      ) : (
                        <>Select Destination</>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          EXPLORE DESTINATION DEEP-DIVE MODAL
         ═══════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {activeModalDest && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="bg-[#FAF8F5] border border-[#937130]/30 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative my-8"
            >
              {/* Close Button */}
              <button
                onClick={() => setActiveModalDest(null)}
                className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center transition-colors shadow-md"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Hero Image Banner */}
              <div className="relative aspect-16/9 w-full overflow-hidden bg-black">
                <img
                  src={getDestinationImage(activeModalDest)}
                  alt={activeModalDest.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2D2426] via-black/40 to-transparent" />

                <div className="absolute bottom-5 left-6 right-6 text-white space-y-1">
                  <span className="text-[10px] font-mono tracking-widest uppercase bg-[#937130] text-white px-2.5 py-0.5 rounded font-semibold">
                    {activeModalDest.city}, {activeModalDest.state}
                  </span>
                  <h2 className="font-cinzel text-2xl md:text-3xl font-bold text-white tracking-wide">
                    {activeModalDest.name}
                  </h2>
                  <p className="text-xs text-[#EBDDBD] font-light flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#937130]" />
                    <span>{activeModalDest.location}</span>
                    <span>•</span>
                    <span>{getDestinationStyle(activeModalDest)}</span>
                  </p>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-6 md:p-8 space-y-6 text-[#2D2426]">
                
                {/* Metrics Banner */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white border border-[#EAE3DB] rounded-xl p-4 text-center">
                  <div>
                    <span className="text-[10px] font-cinzel uppercase text-[#72686A] block">Estimated Investment</span>
                    <span className="text-sm font-bold text-[#722438] block mt-0.5">{activeModalDest.cost}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-cinzel uppercase text-[#72686A] block">Guest Capacity</span>
                    <span className="text-sm font-bold text-[#2D2426] block mt-0.5">{activeModalDest.capacity}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-cinzel uppercase text-[#72686A] block">Best Season</span>
                    <span className="text-sm font-bold text-[#5B6E55] block mt-0.5">{activeModalDest.bestSeason || 'Oct – Mar'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-cinzel uppercase text-[#72686A] block">Dual Rites Permit</span>
                    <span className="text-sm font-bold text-[#937130] block mt-0.5">Fully Certified</span>
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <h4 className="text-xs font-cinzel uppercase tracking-wider text-[#72686A] font-bold">
                    Architectural Splendor &amp; Setting
                  </h4>
                  <p className="text-sm text-[#2D2426] leading-relaxed font-cormorant font-light text-justify">
                    {activeModalDest.description}
                  </p>
                </div>

                {/* Highlights */}
                {activeModalDest.highlights && activeModalDest.highlights.length > 0 && (
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-cinzel uppercase tracking-wider text-[#72686A] font-bold">
                      Signature Ceremony Highlights
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {activeModalDest.highlights.map((hl, idx) => (
                        <div key={idx} className="bg-white border border-[#EAE3DB] p-3 rounded-lg text-xs flex items-center gap-2">
                          <Sparkles className="w-3.5 h-3.5 text-[#937130] shrink-0" />
                          <span className="text-[#2D2426] font-medium">{hl}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Cross-Cultural Ceremony Logistics */}
                <div className="bg-[#FAF6ED] border border-[#EAE3DB] rounded-xl p-5 space-y-3">
                  <h4 className="text-xs font-cinzel uppercase tracking-wider text-[#722438] font-bold flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#5B6E55]" />
                    Cross-Cultural Ceremony Protocols
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#72686A]">
                    <div className="space-y-1">
                      <strong className="text-[#2D2426] block font-medium">Baraat &amp; Procession Permissions:</strong>
                      <span>Sound and horse/vintage car permits authorized until 10:30 PM with private lakeside access pathways.</span>
                    </div>
                    <div className="space-y-1">
                      <strong className="text-[#2D2426] block font-medium">Sacred Fire &amp; Havankund Protocol:</strong>
                      <span>Dedicated open-air marble courtyards compliant with sacred smoke ventilation regulations.</span>
                    </div>
                    <div className="space-y-1">
                      <strong className="text-[#2D2426] block font-medium">Catering Separation:</strong>
                      <span>Dual-kitchen capabilities for pure-vegetarian, Jain, and cross-cultural multi-course banquet lines.</span>
                    </div>
                    <div className="space-y-1">
                      <strong className="text-[#2D2426] block font-medium">Guest Transit Logistics:</strong>
                      <span>40 minutes from primary international airport with private boat/fleet shuttle coordination.</span>
                    </div>
                  </div>
                </div>

                {/* Modal Footer Actions */}
                <div className="pt-4 border-t border-[#EAE3DB] flex flex-col sm:flex-row items-center justify-between gap-3">
                  <button
                    onClick={() => setActiveModalDest(null)}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-md border border-[#EAE3DB] text-xs font-medium text-[#72686A] hover:bg-white transition-colors"
                  >
                    Close Atelier
                  </button>

                  <button
                    onClick={() => handleSelectDestination(activeModalDest)}
                    disabled={actionLoading || selectedDestId === activeModalDest._id}
                    className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-md text-xs font-cinzel font-bold tracking-wider uppercase transition-all shadow-md ${
                      selectedDestId === activeModalDest._id
                        ? 'bg-[#5B6E55] text-white cursor-default'
                        : 'bg-[#722438] hover:bg-[#5a1b2c] text-white'
                    }`}
                  >
                    {selectedDestId === activeModalDest._id ? (
                      <>
                        <Check className="w-4 h-4" /> Selected as Wedding Destination
                      </>
                    ) : (
                      <>
                        <Heart className="w-4 h-4 text-white" /> Select This Destination
                      </>
                    )}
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
