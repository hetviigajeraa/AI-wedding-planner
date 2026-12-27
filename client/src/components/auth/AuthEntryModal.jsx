import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Crown, Shield, Lock, Mail, User, ArrowRight, X, AlertCircle, RefreshCw, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AuthEntryModal() {
  const {
    isAuthModalOpen,
    dismissAuthModal,
    login,
    register,
    quickLoginCouple,
    quickLoginAdmin
  } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('couple'); // 'couple' | 'login' | 'register' | 'admin'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (activeTab === 'register') {
        const u = await register({ name, email, password, phone });
        if (u.role !== 'admin') navigate('/dashboard');
      } else if (activeTab === 'admin') {
        const u = await login(email || 'admin@heritageharmony.com', password || 'AdminSecret2026!');
        if (u?.role === 'admin') navigate('/admin');
        else navigate('/dashboard');
      } else {
        const u = await login(email, password);
        if (u?.role === 'admin') navigate('/admin');
        else navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handle1ClickCouple = async () => {
    setError('');
    setLoading(true);
    try {
      await quickLoginCouple();
      navigate('/dashboard');
    } catch (err) {
      setError('Unable to login as couple. Backend on port 5000 might be offline.');
    } finally {
      setLoading(false);
    }
  };

  const handle1ClickAdmin = async () => {
    setError('');
    setLoading(true);
    try {
      await quickLoginAdmin();
      navigate('/admin');
    } catch (err) {
      setError('Unable to login as administrator.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={dismissAuthModal}
          className="fixed inset-0 bg-black/80 backdrop-blur-md"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 15 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-lg bg-[#140205] border border-gold/40 shadow-[0_20px_60px_rgba(0,0,0,0.9)] rounded-[3px] overflow-hidden z-10 my-auto text-ivory"
        >
          {/* Top Gold Shimmer Border */}
          <span className="gold-line-full absolute top-0 left-0" />

          {/* Dismiss button */}
          <button
            onClick={dismissAuthModal}
            className="absolute top-4 right-4 w-8 h-8 rounded-full border border-gold/20 hover:border-gold text-champagne/60 hover:text-gold flex items-center justify-center transition-colors cursor-pointer bg-maroon-black/50 z-20"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Header */}
          <div className="p-8 pt-9 pb-6 text-center border-b border-gold/15 bg-gradient-to-b from-maroon/30 to-transparent relative">
            <div className="w-14 h-14 rounded-full border border-gold/60 mx-auto mb-4 flex items-center justify-center bg-gold/10 shadow-[0_0_25px_rgba(212,175,55,0.25)]">
              <Heart className="w-7 h-7 text-gold fill-gold/15" />
            </div>

            <p className="font-cinzel text-xs font-bold tracking-[0.3em] uppercase text-gold">
              Heritage & Harmony
            </p>
            <h2 className="font-cormorant text-2xl sm:text-3xl italic text-ivory tracking-wide mt-1">
              Where Traditions Meet Intelligence
            </h2>
            <p className="text-xs text-champagne/70 font-light mt-2 max-w-xs mx-auto leading-relaxed">
              India's first AI-powered Cross-Cultural Wedding Atelier. Please enter your portal to continue.
            </p>
          </div>

          {/* Tab Switcher */}
          <div className="flex border-b border-gold/15 bg-maroon-black/70 text-[9.5px] font-cinzel tracking-[0.16em] uppercase">
            {[
              { id: 'couple', label: '1-Click Couple' },
              { id: 'login', label: 'Sign In' },
              { id: 'register', label: 'Create Account' },
              { id: 'admin', label: 'Admin Portal' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setError('');
                }}
                className={`flex-1 py-3 text-center transition-colors cursor-pointer border-b-2 ${
                  activeTab === tab.id
                    ? 'border-gold text-gold font-bold bg-gold/10'
                    : 'border-transparent text-champagne/50 hover:text-champagne/80'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content Body */}
          <div className="p-6 sm:p-8 space-y-6">

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 text-xs text-red-400 bg-red-950/40 border border-red-500/40 p-3 rounded-[2px]"
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
                <span>{error}</span>
              </motion.div>
            )}

            {/* TAB 1: 1-Click Couple Instant Access */}
            {activeTab === 'couple' && (
              <div className="space-y-5">
                <div className="border border-gold/30 p-5 rounded-[2px] bg-gradient-to-b from-gold/10 via-maroon/20 to-transparent text-center space-y-3">
                  <span className="text-[8.5px] font-mono tracking-widest uppercase px-2.5 py-0.5 rounded-full bg-gold/20 text-gold border border-gold/40">
                    Couple Experience Persona
                  </span>

                  <h3 className="font-cinzel text-lg font-bold text-ivory">
                    Aria Davar & Kabir Oberoi
                  </h3>
                  <p className="text-xs font-cormorant italic text-champagne/80">
                    Parsi Zoroastrian × Punjabi Sikh Cross-Cultural Celebration
                  </p>

                  <div className="pt-2">
                    <p className="text-[10px] font-mono text-champagne/50">
                      Pre-populated with authentic rituals, budget ledger, guests & timeline.
                    </p>
                  </div>
                </div>

                <button
                  onClick={handle1ClickCouple}
                  disabled={loading}
                  className="w-full py-3.5 px-6 border border-gold bg-gradient-to-r from-gold-muted via-gold to-gold-light text-maroon-black font-cinzel text-xs font-bold tracking-[0.2em] uppercase rounded-[2px] shadow-[0_4px_20px_rgba(212,175,55,0.3)] hover:brightness-110 flex items-center justify-center gap-2.5 transition-all cursor-pointer"
                >
                  {loading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Heart className="w-4 h-4 fill-current" />
                  )}
                  <span>Continue As Couple ✦</span>
                </button>

                <div className="text-center pt-1">
                  <button
                    onClick={() => setActiveTab('admin')}
                    className="text-[10px] font-cinzel tracking-widest text-champagne/50 hover:text-gold uppercase transition-colors cursor-pointer"
                  >
                    Need Administrator Access? Click Here →
                  </button>
                </div>
              </div>
            )}

            {/* TAB 2: Standard Sign In */}
            {activeTab === 'login' && (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="editorial-overline block mb-2">Email Address</label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="e.g. couple@heritageharmony.com"
                      className="luxury-input w-full text-xs pl-9"
                    />
                    <Mail className="w-3.5 h-3.5 text-gold/60 absolute left-3 top-3.5" />
                  </div>
                </div>

                <div>
                  <label className="editorial-overline block mb-2">Password</label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="luxury-input w-full text-xs pl-9"
                    />
                    <Lock className="w-3.5 h-3.5 text-gold/60 absolute left-3 top-3.5" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-6 border border-gold bg-gold text-maroon-black font-cinzel text-xs font-bold tracking-[0.2em] uppercase rounded-[2px] hover:brightness-110 flex items-center justify-center gap-2 cursor-pointer transition-all mt-2"
                >
                  {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <ArrowRight className="w-3.5 h-3.5" />}
                  <span>Sign In To Atelier</span>
                </button>
              </form>
            )}

            {/* TAB 3: Register New Account */}
            {activeTab === 'register' && (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <label className="editorial-overline block mb-1.5">Full Name / Couple Names</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="e.g. Meera Iyer & Sean Sullivan"
                    className="luxury-input w-full text-xs"
                  />
                </div>

                <div>
                  <label className="editorial-overline block mb-1.5">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="meera@example.com"
                    className="luxury-input w-full text-xs"
                  />
                </div>

                <div>
                  <label className="editorial-overline block mb-1.5">Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Create a password"
                    className="luxury-input w-full text-xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-6 border border-gold bg-gold text-maroon-black font-cinzel text-xs font-bold tracking-[0.2em] uppercase rounded-[2px] hover:brightness-110 flex items-center justify-center gap-2 cursor-pointer transition-all mt-3"
                >
                  {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  <span>Register & Begin Planning</span>
                </button>
              </form>
            )}

            {/* TAB 4: Administrator Login */}
            {activeTab === 'admin' && (
              <div className="space-y-4">
                <div className="border border-amber-400/40 p-4 rounded-[2px] bg-amber-950/25 text-center space-y-2">
                  <Shield className="w-6 h-6 text-amber-400 mx-auto" />
                  <h4 className="font-cinzel text-sm font-bold text-ivory">Executive Atelier Admin</h4>
                  <p className="text-[11px] text-champagne/70 font-light">
                    Access system telemetry, users directory, weddings registry, and client inquiries.
                  </p>
                </div>

                <button
                  onClick={handle1ClickAdmin}
                  disabled={loading}
                  className="w-full py-3 px-6 border border-amber-400/80 bg-gradient-to-r from-amber-500 to-amber-400 text-maroon-black font-cinzel text-xs font-bold tracking-[0.2em] uppercase rounded-[2px] shadow-[0_4px_20px_rgba(245,158,11,0.25)] hover:brightness-110 flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Shield className="w-3.5 h-3.5" />}
                  <span>Enter Executive Admin Portal ✦</span>
                </button>

                <p className="text-center text-[9px] font-mono text-champagne/40">
                  Pre-configured: admin@heritageharmony.com
                </p>
              </div>
            )}

            {/* Guest Dismissal Footer */}
            <div className="border-t border-gold/10 pt-4 text-center">
              <button
                onClick={dismissAuthModal}
                className="text-xs text-champagne/50 hover:text-gold font-cinzel tracking-widest uppercase transition-colors cursor-pointer"
              >
                Explore Website As Guest →
              </button>
            </div>

          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
