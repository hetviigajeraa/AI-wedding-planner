import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Heart, Shield, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [activeSection, setActiveSection] = useState('home');

  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';
  const { currentUser, openAuthModal, setIsPortalOpen } = useAuth();

  /* ── Scroll listener for navbar background & active section spy ── */
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setScrolled(scrollY > 40);

      if (!isHome) {
        setActiveSection('');
        return;
      }

      // Section offsets for scroll spy
      const sections = [
        { id: 'contact', el: document.getElementById('contact') },
        { id: 'gallery', el: document.getElementById('gallery') },
        { id: 'destinations', el: document.getElementById('destinations') },
        { id: 'services', el: document.getElementById('services') },
        { id: 'about', el: document.getElementById('about') },
      ];

      const scrollPos = scrollY + 280;
      let current = 'home';

      for (const s of sections) {
        if (s.el && scrollPos >= s.el.offsetTop) {
          current = s.id;
          break;
        }
      }

      setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHome]);

  /* ── Close mobile menu on route change ── */
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { name: 'HOME',         id: 'home',         href: '/'             },
    { name: 'ABOUT',        id: 'about',        href: '#about'        },
    { name: 'SERVICES',     id: 'services',     href: '#services'     },
    { name: 'DESTINATIONS', id: 'destinations', href: '#destinations' },
    { name: 'GALLERY',      id: 'gallery',      href: '#gallery'      },
    { name: 'CONTACT',      id: 'contact',      href: '#contact'      },
  ];

  const handleNavClick = (e, link) => {
    setMobileOpen(false);
    if (link.id === 'home') {
      if (isHome) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setActiveSection('home');
      } else {
        navigate('/');
      }
      return;
    }

    e.preventDefault();
    if (isHome) {
      const target = document.querySelector(link.href);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        setActiveSection(link.id);
      }
    } else {
      window.location.href = '/' + link.href;
    }
  };

  return (
    <>
      {/* ══════════════════════════════════════════════════
          FLOATING HEADER CONTAINER
         ══════════════════════════════════════════════════ */}
      <motion.div
        className="fixed top-3 sm:top-4 left-1/2 z-50 w-[calc(100%-1.5rem)] sm:w-[calc(100%-2rem)] max-w-7xl"
        style={{ x: '-50%' }}
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
      >
        <motion.header
          animate={{
            backgroundColor: scrolled
              ? 'rgba(22, 2, 5, 0.94)'
              : 'rgba(22, 2, 5, 0.75)',
            borderColor: scrolled
              ? 'rgba(212, 175, 55, 0.38)'
              : 'rgba(212, 175, 55, 0.22)',
            boxShadow: scrolled
              ? '0 16px 40px rgba(0,0,0,0.75), inset 0 1px 0 rgba(243,229,171,0.22)'
              : '0 8px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(243,229,171,0.1)',
          }}
          transition={{ duration: 0.45, ease: 'easeInOut' }}
          className="border rounded-[4px] px-4 sm:px-6 md:px-8 relative overflow-hidden"
          style={{
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
          }}
        >
          <div className="flex items-center justify-between h-14 md:h-16">

            {/* Logo */}
            <Link to="/">
              <motion.div
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center gap-2.5 select-none cursor-pointer"
              >
                <div className="w-7 h-7 rounded-full border border-gold/50 flex items-center justify-center flex-shrink-0 bg-gold/5">
                  <Heart className="w-3 h-3 text-gold fill-gold/20" />
                </div>
                <div className="flex flex-col leading-none">
                  <span className="font-cinzel text-[12px] md:text-[13px] font-bold tracking-[0.2em] text-gold uppercase">
                    Heritage &amp; Harmony
                  </span>
                  <span className="font-cormorant text-[8.5px] italic tracking-[0.2em] text-ivory/50 uppercase mt-0.5">
                    Where Traditions Meet Intelligence
                  </span>
                </div>
              </motion.div>
            </Link>

            {/* Desktop Navigation: HOME, ABOUT, SERVICES, DESTINATIONS, GALLERY, CONTACT */}
            <nav className="hidden lg:flex items-center gap-7">
              {navLinks.map((link, idx) => {
                const isActive = isHome && activeSection === link.id;
                const isHovered = hoveredIdx === idx;

                return (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link)}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className={`relative py-1 text-[10px] font-semibold tracking-[0.22em] uppercase transition-all duration-300 select-none cursor-pointer ${
                      isActive
                        ? 'text-gold font-bold'
                        : isHovered
                        ? 'text-ivory'
                        : 'text-champagne/70'
                    }`}
                  >
                    <span>{link.name}</span>

                    {/* Active state indicator pill/line */}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        className="absolute -bottom-1 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-gold to-transparent"
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      />
                    )}

                    {/* Hover underline if not active */}
                    <AnimatePresence>
                      {!isActive && isHovered && (
                        <motion.span
                          initial={{ scaleX: 0, opacity: 0 }}
                          animate={{ scaleX: 1, opacity: 1 }}
                          exit={{ scaleX: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                          className="absolute -bottom-1 left-0 right-0 h-[1px] bg-gold/50 origin-center"
                        />
                      )}
                    </AnimatePresence>
                  </a>
                );
              })}
            </nav>

            {/* Right CTA + mobile trigger */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              {/* Role-based Atelier Portal / Sign In Button */}
              {currentUser ? (
                <button
                  onClick={() => {
                    if (currentUser.role === 'admin') {
                      navigate('/admin');
                    } else {
                      navigate('/dashboard');
                    }
                  }}
                  className={`hidden sm:flex items-center gap-1.5 px-3 py-2 border rounded-[2px] font-cinzel text-[9px] font-bold tracking-widest uppercase transition-all cursor-pointer ${
                    currentUser.role === 'admin'
                      ? 'border-amber-400/60 bg-amber-950/40 text-amber-300 hover:border-amber-400 hover:bg-amber-950/60'
                      : 'border-gold/50 bg-maroon-black/60 text-gold hover:border-gold hover:bg-gold/10'
                  }`}
                >
                  {currentUser.role === 'admin' ? (
                    <Shield className="w-3 h-3 text-amber-400" />
                  ) : (
                    <Heart className="w-3 h-3 text-gold fill-gold/20" />
                  )}
                  <span>{currentUser.role === 'admin' ? 'Admin Suite' : 'My Wedding'}</span>
                </button>
              ) : (
                <button
                  onClick={openAuthModal}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-2 border border-gold/30 hover:border-gold bg-maroon-black/40 text-champagne/80 hover:text-gold rounded-[2px] font-cinzel text-[9px] font-bold tracking-widest uppercase transition-all cursor-pointer"
                >
                  <User className="w-3 h-3 text-gold/70" />
                  <span>Sign In</span>
                </button>
              )}

              {/* Primary CTA: BEGIN YOUR JOURNEY */}
              <Link to="/ai-board" className="hidden sm:block">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="relative overflow-hidden group border border-gold/70 px-4 sm:px-5 py-2 sm:py-2.5 rounded-[2px] font-cinzel text-[9px] sm:text-[10px] font-bold tracking-[0.2em] uppercase text-maroon-black bg-gradient-to-r from-gold-muted via-gold to-gold-light shadow-[0_2px_15px_rgba(212,175,55,0.3)] hover:shadow-[0_4px_25px_rgba(212,175,55,0.55)] transition-shadow duration-300 cursor-pointer"
                >
                  <span className="relative z-10 flex items-center gap-1.5">
                    BEGIN YOUR JOURNEY
                    <span className="text-maroon-black text-[9px]">✦</span>
                  </span>
                  {/* Light shimmer sweep */}
                  <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none" />
                </motion.button>
              </Link>

              {/* Mobile Hamburger Button */}
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 text-ivory/80 hover:text-gold transition-colors cursor-pointer rounded-sm hover:bg-gold/10"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>

          </div>
        </motion.header>
      </motion.div>

      {/* ══════════════════════════════════════════════════
          MOBILE DRAWER
         ══════════════════════════════════════════════════ */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-maroon-black/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
              className="fixed right-0 top-0 bottom-0 z-50 w-[85vw] max-w-sm bg-gradient-to-b from-[#2D0A12] to-[#160205] border-l border-gold/25 shadow-2xl flex flex-col p-7 sm:p-8"
            >
              <div className="flex justify-between items-center pb-5 mb-6 border-b border-gold/15">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full border border-gold/40 flex items-center justify-center">
                    <Heart className="w-2.5 h-2.5 text-gold fill-gold/20" />
                  </div>
                  <span className="editorial-overline text-gold">Heritage &amp; Harmony</span>
                </div>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="text-ivory/60 hover:text-gold transition-colors cursor-pointer p-1 rounded-sm"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex flex-col gap-4 flex-1 mt-2">
                {navLinks.map((link) => {
                  const isActive = isHome && activeSection === link.id;
                  return (
                    <a
                      key={link.name}
                      href={link.href}
                      onClick={(e) => handleNavClick(e, link)}
                      className={`font-cinzel text-base tracking-[0.22em] uppercase transition-all duration-300 flex items-center justify-between py-1.5 cursor-pointer border-b border-gold/10 ${
                        isActive
                          ? 'text-gold font-bold pl-2 border-gold/30'
                          : 'text-ivory/75 hover:text-gold hover:pl-1'
                      }`}
                    >
                      <span>{link.name}</span>
                      {isActive ? (
                        <span className="text-gold text-xs">✦</span>
                      ) : (
                        <span className="text-gold/30 text-xs">→</span>
                      )}
                    </a>
                  );
                })}
              </nav>

              <div className="border-t border-gold/15 pt-5 mt-4 space-y-3">
                {currentUser ? (
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      if (currentUser.role === 'admin') {
                        navigate('/admin');
                      } else {
                        navigate('/dashboard');
                      }
                    }}
                    className={`w-full py-3 text-center border font-cinzel text-[10px] font-bold tracking-widest uppercase rounded-[2px] transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      currentUser.role === 'admin'
                        ? 'border-amber-400 bg-amber-950/50 text-amber-300'
                        : 'border-gold bg-gold/15 text-gold'
                    }`}
                  >
                    {currentUser.role === 'admin' ? <Shield className="w-3.5 h-3.5" /> : <Heart className="w-3.5 h-3.5" />}
                    <span>{currentUser.role === 'admin' ? 'Open Admin Suite' : 'Open My Wedding Suite'}</span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      openAuthModal();
                    }}
                    className="w-full py-3 text-center border border-gold/40 bg-gold/10 text-gold font-cinzel text-[10px] font-bold tracking-widest uppercase rounded-[2px] transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Sign In To Atelier</span>
                  </button>
                )}

                <Link
                  to="/ai-board"
                  onClick={() => setMobileOpen(false)}
                  className="block text-center border border-gold font-cinzel font-bold py-3.5 text-[10px] tracking-[0.22em] uppercase text-maroon-black bg-gradient-to-r from-gold via-gold-light to-gold shadow-[0_4px_20px_rgba(212,175,55,0.4)] hover:brightness-110 transition-all rounded-[2px]"
                >
                  BEGIN YOUR JOURNEY ✦
                </Link>
                <p className="text-center editorial-overline mt-3 text-gold/40 text-[8px]">
                  Where Traditions Meet Intelligence
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

