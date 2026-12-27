import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Shield, Crown, Sparkles, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthEntryModal from './auth/AuthEntryModal';
import AdminDashboard from './portal/AdminDashboard';

export default function DemoControlCenter() {
  const {
    currentUser,
    isPortalOpen,
    setIsPortalOpen,
    openAuthModal,
    logout
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isAdmin = currentUser?.role === 'admin';
  const isCouple = currentUser && !isAdmin;
  const isGuest = !currentUser;

  // Do not render floating launcher if already on the full-page dashboard or admin portal
  if (location.pathname === '/dashboard' || location.pathname.startsWith('/admin')) {
    return null;
  }

  const handleLauncherClick = () => {
    if (isGuest) {
      openAuthModal();
    } else if (isAdmin) {
      navigate('/admin');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <>
      {/* ── 1. Authentication Entry Modal (Opens when guest or requested) ── */}
      <AuthEntryModal />

      {/* ── 4. Floating Luxury Atelier Launcher Button ── */}
      <div className="fixed bottom-6 right-6 z-[9990] flex items-center gap-2">
        {/* If logged in, optional quick sign-out button */}
        {currentUser && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={logout}
            title="End Session / Return to Guest"
            className="w-10 h-10 rounded-full border border-gold/30 hover:border-red-400 bg-maroon-black/90 backdrop-blur-md text-champagne/60 hover:text-red-400 flex items-center justify-center shadow-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </motion.button>
        )}

        <motion.button
          whileHover={{ scale: 1.04, y: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleLauncherClick}
          className={`group relative flex items-center gap-3 px-5 py-3 rounded-full border backdrop-blur-md cursor-pointer transition-all duration-300 shadow-[0_8px_30px_rgba(0,0,0,0.7)] ${
            isAdmin
              ? 'bg-gradient-to-r from-amber-950 via-maroon-black to-amber-950 border-amber-400/60 hover:border-amber-400'
              : isCouple
              ? 'bg-gradient-to-r from-maroon-black via-maroon to-maroon-black border-gold/60 hover:border-gold'
              : 'bg-gradient-to-r from-maroon-black via-[#1f0308] to-maroon-black border-gold/40 hover:border-gold'
          }`}
        >
          {/* Light sweep animation */}
          <span className="absolute inset-0 rounded-full bg-gradient-to-r from-transparent via-gold/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

          {/* Status Indicator */}
          <span className="relative flex h-2.5 w-2.5">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
              isAdmin ? 'bg-amber-400' : isCouple ? 'bg-emerald-400' : 'bg-gold'
            }`} />
            <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
              isAdmin ? 'bg-amber-400' : isCouple ? 'bg-emerald-400' : 'bg-gold'
            }`} />
          </span>

          {/* Dynamic Label */}
          <div className="flex flex-col text-left">
            <span className={`font-cinzel text-[10px] font-bold tracking-[0.22em] uppercase transition-colors ${
              isAdmin
                ? 'text-amber-300 group-hover:text-amber-200'
                : isCouple
                ? 'text-gold group-hover:text-gold-light'
                : 'text-champagne/90 group-hover:text-gold'
            }`}>
              {isAdmin
                ? '✦ ATELIER EXECUTIVE SUITE'
                : isCouple
                ? `✦ MY WEDDING ATELIER (${currentUser.name?.split(' ')[0] || 'Aria'})`
                : '✦ ENTER WEDDING ATELIER'}
            </span>
            <span className="text-[8px] font-mono tracking-widest text-champagne/50 uppercase">
              {isAdmin
                ? 'Telemetry & Management'
                : isCouple
                ? 'Aria & Kabir · Planning Suite'
                : 'Sign In / Register / Demo'}
            </span>
          </div>

          {/* Role Icon */}
          {isAdmin ? (
            <Shield className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
          ) : isCouple ? (
            <Heart className="w-4 h-4 text-gold fill-gold/20 group-hover:scale-110 transition-transform" />
          ) : (
            <Sparkles className="w-4 h-4 text-gold/70 group-hover:text-gold group-hover:rotate-12 transition-all" />
          )}
        </motion.button>
      </div>
    </>
  );
}
