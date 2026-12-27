import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Send, Heart, X, Compass, DollarSign, Calendar, MapPin, Award, Users, RefreshCw } from 'lucide-react';
import api from '../../services/api';

export default function WeddingConciergeModal({ coupleName = 'Aria & Kabir', weddingProfile = {}, isOpen, onClose }) {
  const [messages, setMessages] = useState([
    {
      sender: 'concierge',
      time: 'Just now',
      text: `Namaste, ${coupleName}. I am your personal Wedding Concierge. Whether coordinating your sacred rituals, refining your cross-cultural timeline, or curating verified vendors, I am here to guide your celebration with grace and intention.`
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (textToSend) => {
    const query = (typeof textToSend === 'string' ? textToSend : input).trim();
    if (!query || loading) return;

    const userMsg = {
      sender: 'user',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: query
    };

    setMessages(prev => [...prev, userMsg]);
    if (typeof textToSend !== 'string') setInput('');
    setLoading(true);

    try {
      const res = await api.concierge.sendMessage(query, {
        coupleName,
        partner1Community: weddingProfile?.partner1Community || 'Parsi',
        partner2Community: weddingProfile?.partner2Community || 'Punjabi',
        weddingType: weddingProfile?.weddingType || 'Fusion'
      });

      if (res.data.success) {
        setMessages(prev => [
          ...prev,
          {
            sender: 'concierge',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            text: res.data.message,
            suggestions: res.data.suggestions
          }
        ]);
      }
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          sender: 'concierge',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          text: 'Our atelier concierge intelligence is momentarily synchronizing. Please try your question again in a few moments.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const QUICK_ACTION_CARDS = [
    { title: 'Ritual Planning', query: 'How do we schedule rituals so both traditions are given equal prominence?', icon: Calendar },
    { title: 'Vendor Recommendations', query: 'Recommend verified cross-cultural photographers and caterers', icon: Award },
    { title: 'Budget Allocation', query: 'What is the ideal budget breakdown for our wedding capital?', icon: DollarSign },
    { title: 'Timeline & Muhurtham', query: 'Help us design a multi-day timeline with auspicious timings', icon: Compass },
    { title: 'Destination Palaces', query: 'Suggest the finest royal palace venues in Udaipur and Jaipur', icon: MapPin },
    { title: 'Cultural Etiquette', query: 'How do we design bilingual invitations and seat family elders diplomatically?', icon: Users },
  ];

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100000] flex justify-end">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/75 backdrop-blur-md"
        />

        {/* Slide-over Drawer */}
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 28, stiffness: 220 }}
          className="relative w-full max-w-xl md:max-w-2xl bg-[#140205] border-l border-gold/40 shadow-[0_0_60px_rgba(0,0,0,0.9)] flex flex-col h-full overflow-hidden text-ivory z-10"
        >
          {/* Header */}
          <div className="p-6 border-b border-gold/20 bg-gradient-to-r from-maroon/40 via-maroon-black/60 to-maroon/40 flex items-center justify-between relative">
            <span className="gold-line-full absolute top-0 left-0" />
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full border border-gold flex items-center justify-center text-gold bg-gold/10 shadow-[0_0_15px_rgba(212,175,55,0.25)]">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-cinzel text-base font-bold tracking-[0.2em] uppercase text-gold">
                  Your Wedding Concierge
                </h2>
                <p className="text-xs font-cormorant italic text-champagne/80 tracking-wide mt-0.5">
                  Guiding your cultures. Uniting your celebration.
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full border border-gold/25 hover:border-gold text-champagne/60 hover:text-gold flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Action Cards Grid */}
          <div className="p-4 border-b border-gold/15 bg-maroon-black/60">
            <span className="text-[9px] font-mono text-gold/70 uppercase tracking-widest block mb-2 px-1">
              Curated Concierge Services:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {QUICK_ACTION_CARDS.map((card, i) => {
                const IconComponent = card.icon;
                return (
                  <button
                    key={i}
                    onClick={() => handleSend(card.query)}
                    className="p-2.5 border border-gold/20 hover:border-gold bg-maroon/20 hover:bg-gold/10 rounded-[2px] text-left transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-1.5 text-gold mb-1">
                      <IconComponent className="w-3.5 h-3.5" />
                      <span className="font-cinzel text-[9.5px] font-bold tracking-wider uppercase text-ivory group-hover:text-gold">
                        {card.title}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chat Messages Scrollable Feed */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-1.5 mb-1 px-1">
                  <span className="text-[8px] font-cinzel uppercase tracking-wider text-champagne/40">
                    {msg.sender === 'user' ? coupleName : 'Heritage Concierge'}
                  </span>
                  <span className="text-[8px] font-mono text-champagne/30">· {msg.time}</span>
                </div>

                <div
                  className={`max-w-[88%] p-4 rounded-[2px] text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-gradient-to-r from-gold via-gold to-gold-light text-maroon-black font-medium shadow-md'
                      : 'border border-gold/25 bg-maroon/30 text-champagne/90 shadow-lg'
                  }`}
                >
                  {msg.text}
                </div>

                {/* Suggestions Pills */}
                {msg.suggestions && msg.suggestions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2.5 max-w-[88%]">
                    {msg.suggestions.map((sug, i) => (
                      <button
                        key={i}
                        onClick={() => handleSend(sug)}
                        className="text-[8.5px] border border-gold/30 hover:border-gold px-2.5 py-1 rounded-full text-gold hover:text-ivory bg-gold/10 transition-colors cursor-pointer"
                      >
                        ✦ {sug}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-gold text-xs font-cinzel px-2 py-1">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Formulating personalized cultural guidance...</span>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Message Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3.5 border-t border-gold/20 bg-maroon-black flex gap-2.5 items-center"
          >
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder={`Ask your concierge about traditions, vendors, or timelines...`}
              className="luxury-input flex-1 text-xs py-2.5 px-3.5 focus:border-gold"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="border border-gold bg-gradient-to-r from-gold via-gold to-gold-light text-maroon-black px-5 py-2.5 rounded-[2px] hover:brightness-110 font-cinzel text-[9.5px] font-bold tracking-[0.2em] uppercase flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-all"
            >
              <span>Consult</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
