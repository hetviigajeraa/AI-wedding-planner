import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform, useScroll, useReducedMotion, useMotionValueEvent } from 'framer-motion';
import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight, Star, Compass, X, Eye, Maximize2, Sparkles } from 'lucide-react';

import {
  SectionLayout, LuxuryButton, TextReveal,
  ImageReveal, ScrollFade, ParallaxContainer,
  DecorativeLine
} from '../components/foundation';
import api from '../services/api';

// Assets — Curated Luxury Cross-Cultural Wedding Imagery
import heroCoupleImg          from '../assets/hero_couple.png';
import aboutHeritageImg       from '../assets/about_heritage_vows.jpg';

// Distinct Destinations
import destUdaipurImg         from '../assets/dest_udaipur.jpg';
import destJaipurImg          from '../assets/dest_jaipur.jpg';
import destGoaImg             from '../assets/dest_goa.jpg';
import destKeralaImg          from '../assets/dest_kerala.jpg';

// Distinct Real Weddings
import weddingParsiPunjabiImg from '../assets/wedding_parsi_punjabi.jpg';
import weddingTamilIrishImg   from '../assets/wedding_tamil_irish.jpg';
import weddingMuslimHinduImg  from '../assets/wedding_muslim_hindu.jpg';

// Distinct Gallery — All 10 Essential Dimensions
import galleryBrideImg        from '../assets/gallery_bride.jpg';
import galleryGroomImg        from '../assets/gallery_groom.jpg';
import gallerySangeetImg      from '../assets/gallery_sangeet.jpg';
import galleryFirstLookImg    from '../assets/gallery_first_look.jpg';
import mandapHeroImg          from '../assets/mandap_hero.png';
import galleryMehendiImg      from '../assets/gallery_mehendi_ritual.jpg';
import galleryBaraatImg       from '../assets/gallery_royal_baraat.jpg';
import bridalDetailsImg       from '../assets/bridal_details.png';
import galleryPherasImg       from '../assets/gallery_sacred_pheras.jpg';
import galleryBanquetImg      from '../assets/gallery_tablescape_banquet.jpg';

/* ─────────────────────────────────────────────────────────
   DATA
───────────────────────────────────────────────────────── */
const services = [
  { num: '01', title: 'Complete Wedding Planning',    path: '/services/complete-planning',     detail: 'End-to-end orchestration across every logistics layer — suppliers, timelines, legal ceremonies, and on-the-day direction. You enjoy every moment; we execute every detail.' },
  { num: '02', title: 'Destination Weddings',         path: '/services/destination-weddings',   detail: 'Royal palaces in Rajasthan, cliff-top resorts in Goa, Backwater retreats in Kerala. We curate destination celebrations that become the backdrop of a lifetime.' },
  { num: '03', title: 'Cross-Cultural Ceremonies',    path: '/services/cross-cultural',        detail: "When two traditions meet, we choreograph both. Our specialists design unified timelines that honour each family's rituals without compromise." },
  { num: '04', title: 'Traditional Ceremonies',       path: '/services/traditional-ceremonies', detail: 'Deep-protocol traditional weddings rooted in regional authenticity — from Muhurtham and Saptapadi to Anand Karaj and Nikah, executed with reverence.' },
  { num: '05', title: 'Venue Selection',              path: '/services/venue-selection',       detail: 'Exclusive access to private estates, heritage havelis, five-star ballrooms, and intimate garden courtyards. We present options your guests will never forget.' },
  { num: '06', title: 'Decor & Floral Styling',       path: '/services/decor-styling',         detail: 'Handcrafted mandap structures, fresh-flower chandelier installations, calibrated ambient lighting, and regional textile staging by our in-house design team.' },
  { num: '07', title: 'Photography & Film',           path: '/services/photography-film',      detail: 'Cinematic medium-format captures, vintage prime lenses, and Vogue-style visual storytelling. Your wedding becomes an editorial. Not an album.' },
  { num: '08', title: 'Entertainment Curation',       path: '/services/entertainment',        detail: 'Classical Bharatnatyam troupes, Sufi jugalbandis, folk dhols, and live ghazal quartets. We source and coordinate authentic regional performers.' },
  { num: '09', title: 'Guest Experience',             path: '/services/guest-experience',      detail: 'Private seating ledgers, dietary management, accommodation logistics, welcome hampers with regional specialties, and personalised itinerary booklets.' },
];

const destinations = [
  { city: 'Udaipur',   tag: 'City of Lakes',       img: destUdaipurImg,  desc: 'Floating palace receptions on Lake Pichola. Royal processions through the City of Lakes.' },
  { city: 'Jaipur',    tag: 'The Pink City',        img: destJaipurImg,   desc: 'Heritage havelis and palace courtyards where every wall tells a story.' },
  { city: 'Goa',       tag: 'Coastal Heritage',     img: destGoaImg,      desc: 'Clifftop chapels, beachside mandaps and Portuguese-heritage ballrooms.' },
  { city: 'Kerala',    tag: 'God\'s Own Country',   img: destKeralaImg,   desc: 'Backwater houseboats, temple courtyards, and spice-garden celebrations.' },
];

const traditions = [
  { culture: 'Punjabi Sikh',    name: 'Anand Karaj',     script: 'ਅਨੰਦ ਕਾਰਜ',  line: 'The blissful union. Sacred rounds of the Guru Granth Sahib under saffron silk canopies, accompanied by Shabad Kirtan.' },
  { culture: 'Tamil Hindu',     name: 'Muhurtham',        script: 'முகூர்த்தம்',    line: 'At dawn, purification bathed in sacred water. The auspicious moment chosen by the stars, marked by the tying of the Thali.' },
  { culture: 'Bengali Hindu',   name: 'Shubho Drishti',   script: 'শুভদৃষ্টি',       line: 'The ceremonial first look. The bride shields her eyes with betel leaves, then reveals herself to her beloved.' },
  { culture: 'Gujarati Hindu',  name: 'Mangalfera',       script: 'ਮੰਗਲਫੇਰਾ',       line: 'Seven sacred rounds of the fire. Each round a vow. Each vow a lifetime promise spoken through ancient Sanskrit verse.' },
];

const weddings = [
  { names: 'Aria & Kabir', cultures: 'Parsi — Punjabi Sikh', location: 'Falaknuma Palace, Hyderabad', img: weddingParsiPunjabiImg, story: 'The Achu Michu blessing of the Parsi tradition flowed seamlessly into the evening Anand Karaj. Two ancient faiths, one extraordinary celebration that left 340 guests in silence and then in song.' },
  { names: 'Meera & Sean', cultures: 'Tamil Hindu — Irish',   location: 'Taj Fort Aguada, Goa',        img: weddingTamilIrishImg,   story: 'A Muhurtham at golden hour, jasmine columns reaching the ceiling, followed by an Irish fiddle band reception as the Goan coast turned crimson. A story we still speak of.' },
  { names: 'Fatima & Arjun', cultures: 'Muslim — Hindu',     location: 'Samode Palace, Jaipur',       img: weddingMuslimHinduImg,  story: 'The Nikah under a carved Rajasthani arch in the morning, the Saptapadi by firelight in the evening. Both priests present. Both families moved to tears.' },
];

const testimonials = [
  { quote: 'Heritage & Harmony didn\'t just plan our wedding. They gave us something no one else could — a day where both our entire families felt seen, honoured, and celebrated equally.', name: 'Dr. Aria & Kabir Chawla', wedding: 'Parsi–Punjabi Wedding, Mumbai' },
  { quote: 'The AI Board gave us a complete fusion plan in minutes. But it was their human team that made every single tradition feel personal and sacred. Extraordinary.', name: 'Meera & Sean O\'Brien', wedding: 'Tamil–Irish Wedding, Goa' },
  { quote: 'I was worried blending a Muslim Nikah with a Hindu Saptapadi would feel forced. Heritage & Harmony made it the most natural, beautiful thing I have ever witnessed.', name: 'Fatima & Arjun Sharma', wedding: 'Muslim–Hindu Wedding, Jaipur' },
];

/* ─────────────────────────────────────────────────────────
   SECTION: INTERACTIVE SERVICES
───────────────────────────────────────────────────────── */
function ServicesSection() {
  const [active, setActive] = useState(0);
  const navigate = useNavigate();

  return (
    <SectionLayout bg="dark" frame={false} id="services" className="border-t border-gold/10">
      <div className="mb-10 md:mb-12">
        <ScrollFade>
          <span className="editorial-overline block mb-3">The Atelier</span>
          <h2 className="editorial-h2 text-3xl md:text-5xl text-ivory">Our Services</h2>
          <DecorativeLine width="w-16" delay={0.2} />
        </ScrollFade>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-14 items-start">
        {/* Numbered List */}
        <div className="lg:col-span-5 space-y-0 border-t border-gold/10">
          {services.map((s, idx) => (
            <motion.div
              key={s.num}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-5%' }}
              transition={{ duration: 0.65, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              onMouseEnter={() => setActive(idx)}
              onClick={() => {
                setActive(idx);
                // On mobile, navigate immediately, on desktop clicking works too
                navigate(s.path);
              }}
              className={`group flex items-start gap-5 py-5 border-b border-gold/10 cursor-pointer transition-all duration-400 ${active === idx ? 'pl-3' : 'pl-0'}`}
            >
              <span className={`font-cinzel text-[10px] font-bold tracking-widest transition-colors duration-400 mt-0.5 ${active === idx ? 'text-gold' : 'text-gold/30'}`}>
                {s.num}
              </span>
              <span className={`font-cinzel text-sm md:text-base font-semibold tracking-wide transition-colors duration-400 leading-snug ${active === idx ? 'text-ivory' : 'text-ivory/40'}`}>
                {s.title}
              </span>
              <motion.span
                animate={{ opacity: active === idx ? 1 : 0, x: active === idx ? 0 : -5 }}
                transition={{ duration: 0.3 }}
                className="ml-auto text-gold"
              >
                <ArrowRight className="w-4 h-4" />
              </motion.span>
            </motion.div>
          ))}
        </div>

        {/* Detail Panel */}
        <div className="lg:col-span-7 hidden lg:block sticky top-32">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="luxury-glass-card luxury-glass-card-inset p-10 md:p-12"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="editorial-overline text-gold">{services[active].num} · Bespoke Atelier</span>
                <span className="luxury-badge">Signature Service</span>
              </div>
              <h3 className="font-cinzel text-2xl text-ivory font-bold mb-4">{services[active].title}</h3>
              <p className="editorial-pullquote text-xl md:text-2xl text-champagne leading-relaxed mb-8 font-light">
                {services[active].detail}
              </p>
              <Link to={services[active].path}>
                <span className="text-[9px] font-semibold tracking-[0.25em] uppercase text-gold border-b border-gold/40 pb-1 hover:border-gold hover:text-ivory transition-colors duration-300 cursor-pointer inline-flex items-center gap-2">
                  Explore Service Portfolio <span>→</span>
                </span>
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </SectionLayout>
  );
}

/* ─────────────────────────────────────────────────────────
   SECTION: DESTINATIONS MARQUEE + EDITORIAL
───────────────────────────────────────────────────────── */
function DestinationsSection() {
  const marqueeItems = ['Udaipur', '✦', 'Jaipur', '✦', 'Goa', '✦', 'Kerala', '✦', 'Jodhpur', '✦', 'Mysore', '✦', 'Shimla', '✦', 'Pondicherry', '✦'];
  return (
    <section id="destinations" className="bg-maroon border-t border-gold/10 overflow-hidden">
      {/* Marquee with Soft Edge Fade Masks */}
      <div className="py-5 border-b border-gold/10 overflow-hidden relative">
        <div className="absolute left-0 top-0 bottom-0 w-16 md:w-28 bg-gradient-to-r from-maroon to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-16 md:w-28 bg-gradient-to-l from-maroon to-transparent z-10 pointer-events-none" />
        <div className="flex">
          <div className="marquee-track">
            {[...marqueeItems, ...marqueeItems].map((item, i) => (
              <span key={i} className={`px-6 font-cinzel text-sm tracking-[0.25em] uppercase ${item === '✦' ? 'text-gold/50 text-xs' : 'text-ivory/30'}`}>
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Editorial grid */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-18 md:py-24 lg:py-28">
        <ScrollFade>
          <span className="editorial-overline block mb-3">Wedding Destinations</span>
          <h2 className="editorial-h2 text-3xl md:text-5xl text-ivory mb-2">Extraordinary Venues</h2>
          <DecorativeLine width="w-16" delay={0.2} className="mb-10 md:mb-12" />
        </ScrollFade>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Row 1: Udaipur (7 cols) + Jaipur (5 cols) */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-10%' }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="relative overflow-hidden group border border-gold/20 hover:border-gold/50 transition-colors duration-500 rounded-[2px]"
              style={{ height: '460px' }}
            >
              {/* Curtain Reveal */}
              <motion.div
                initial={{ scaleX: 1 }}
                whileInView={{ scaleX: 0 }}
                viewport={{ once: true, margin: '-10%' }}
                transition={{ duration: 1.2, ease: [0.76, 0, 0.24, 1] }}
                className="absolute inset-0 bg-maroon-black z-20 origin-right pointer-events-none"
              />
              <motion.img
                initial={{ scale: 1.15, opacity: 0.6 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true, margin: '-10%' }}
                transition={{ duration: 1.8, ease: [0.25, 1, 0.5, 1] }}
                src={destinations[0].img}
                alt={destinations[0].city}
                className="img-cover ken-burns-slow"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-maroon-black/95 via-maroon-black/30 to-transparent z-10 pointer-events-none" />
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="absolute bottom-0 left-0 p-8 z-20"
              >
                <span className="editorial-overline block mb-2">{destinations[0].tag}</span>
                <h3 className="font-cinzel text-3xl md:text-4xl font-bold text-ivory mb-2">{destinations[0].city}</h3>
                <p className="editorial-body max-w-md">{destinations[0].desc}</p>
              </motion.div>
            </motion.div>
          </div>

          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-10%' }}
              transition={{ duration: 1, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="relative overflow-hidden group border border-gold/20 hover:border-gold/50 transition-colors duration-500 rounded-[2px]"
              style={{ height: '460px' }}
            >
              <motion.div
                initial={{ scaleX: 1 }}
                whileInView={{ scaleX: 0 }}
                viewport={{ once: true, margin: '-10%' }}
                transition={{ duration: 1.2, delay: 0.15, ease: [0.76, 0, 0.24, 1] }}
                className="absolute inset-0 bg-maroon-black z-20 origin-right pointer-events-none"
              />
              <motion.img
                initial={{ scale: 1.15, opacity: 0.6 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true, margin: '-10%' }}
                transition={{ duration: 1.8, delay: 0.15, ease: [0.25, 1, 0.5, 1] }}
                src={destinations[1].img}
                alt={destinations[1].city}
                className="img-cover group-hover:scale-105 transition-transform duration-1000"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-maroon-black/95 via-maroon-black/30 to-transparent z-10 pointer-events-none" />
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="absolute bottom-0 left-0 p-8 z-20"
              >
                <span className="editorial-overline block mb-2">{destinations[1].tag}</span>
                <h3 className="font-cinzel text-3xl md:text-4xl font-bold text-ivory mb-2">{destinations[1].city}</h3>
                <p className="editorial-body max-w-sm">{destinations[1].desc}</p>
              </motion.div>
            </motion.div>
          </div>

          {/* Row 2: Goa (5 cols) + Kerala (7 cols) */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-10%' }}
              transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative overflow-hidden group border border-gold/20 hover:border-gold/50 transition-colors duration-500 rounded-[2px]"
              style={{ height: '460px' }}
            >
              <motion.div
                initial={{ scaleX: 1 }}
                whileInView={{ scaleX: 0 }}
                viewport={{ once: true, margin: '-10%' }}
                transition={{ duration: 1.2, delay: 0.2, ease: [0.76, 0, 0.24, 1] }}
                className="absolute inset-0 bg-maroon-black z-20 origin-right pointer-events-none"
              />
              <motion.img
                initial={{ scale: 1.15, opacity: 0.6 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true, margin: '-10%' }}
                transition={{ duration: 1.8, delay: 0.2, ease: [0.25, 1, 0.5, 1] }}
                src={destinations[2].img}
                alt={destinations[2].city}
                className="img-cover group-hover:scale-105 transition-transform duration-1000"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-maroon-black/95 via-maroon-black/30 to-transparent z-10 pointer-events-none" />
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="absolute bottom-0 left-0 p-8 z-20"
              >
                <span className="editorial-overline block mb-2">{destinations[2].tag}</span>
                <h3 className="font-cinzel text-3xl md:text-4xl font-bold text-ivory mb-2">{destinations[2].city}</h3>
                <p className="editorial-body max-w-sm">{destinations[2].desc}</p>
              </motion.div>
            </motion.div>
          </div>

          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-10%' }}
              transition={{ duration: 1, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative overflow-hidden group border border-gold/20 hover:border-gold/50 transition-colors duration-500 rounded-[2px]"
              style={{ height: '460px' }}
            >
              <motion.div
                initial={{ scaleX: 1 }}
                whileInView={{ scaleX: 0 }}
                viewport={{ once: true, margin: '-10%' }}
                transition={{ duration: 1.2, delay: 0.25, ease: [0.76, 0, 0.24, 1] }}
                className="absolute inset-0 bg-maroon-black z-20 origin-right pointer-events-none"
              />
              <motion.img
                initial={{ scale: 1.15, opacity: 0.6 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true, margin: '-10%' }}
                transition={{ duration: 1.8, delay: 0.25, ease: [0.25, 1, 0.5, 1] }}
                src={destinations[3].img}
                alt={destinations[3].city}
                className="img-cover ken-burns-slow"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-maroon-black/95 via-maroon-black/30 to-transparent z-10 pointer-events-none" />
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="absolute bottom-0 left-0 p-8 z-20"
              >
                <span className="editorial-overline block mb-2">{destinations[3].tag}</span>
                <h3 className="font-cinzel text-3xl md:text-4xl font-bold text-ivory mb-2">{destinations[3].city}</h3>
                <p className="editorial-body max-w-md">{destinations[3].desc}</p>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────
   SECTION: TRADITIONS — TYPOGRAPHIC MAP
───────────────────────────────────────────────────────── */
function TraditionsSection() {
  return (
    <SectionLayout bg="dark" id="traditions" className="border-t border-gold/10">
      <ScrollFade>
        <span className="editorial-overline block mb-4">Indian Heritage</span>
        <h2 className="editorial-h2 text-3xl md:text-5xl text-ivory mb-2">Sacred Traditions</h2>
        <DecorativeLine width="w-16" delay={0.2} className="mb-10 md:mb-12" />
      </ScrollFade>

      <div className="space-y-0">
        {traditions.map((t, idx) => (
          <ScrollFade key={idx} delay={idx * 0.12} direction={idx % 2 === 0 ? 'left' : 'right'}>
            <div className={`group grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-12 items-center py-6 md:py-8 border-b border-gold/10 hover:bg-gold/[0.02] transition-colors duration-500 ${idx === 0 ? 'border-t border-gold/10' : ''}`}>

              {/* Culture tag + Script */}
              <div className={`md:col-span-3 ${idx % 2 === 0 ? 'md:col-start-1' : 'md:col-start-10 md:order-last'}`}>
                <span className="editorial-overline block mb-2">{t.culture}</span>
                <p className="font-cormorant text-3xl text-gold/50 italic leading-none group-hover:text-gold transition-colors duration-500">{t.script}</p>
              </div>

              {/* Gold vertical divider */}
              <div className="hidden md:flex md:col-span-1 justify-center">
                <motion.span
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: idx * 0.12 + 0.2 }}
                  className="w-px h-20 bg-gradient-to-b from-transparent via-gold/30 to-transparent origin-center"
                />
              </div>

              {/* Name + Line */}
              <div className={`md:col-span-7 ${idx % 2 !== 0 ? 'md:col-start-2' : ''}`}>
                <h3 className="font-cinzel text-2xl md:text-3xl lg:text-4xl font-bold text-ivory mb-3 group-hover:text-gold transition-colors duration-500">
                  {t.name}
                </h3>
                <p className="font-cormorant text-lg md:text-xl italic text-champagne/70 leading-relaxed max-w-xl">{t.line}</p>
              </div>
            </div>
          </ScrollFade>
        ))}
      </div>
    </SectionLayout>
  );
}

/* ─────────────────────────────────────────────────────────
   SECTION: AI BOARD — EDITORIAL DARK
───────────────────────────────────────────────────────── */
function AISection() {
  const pairs = [
    'Gujarati  ✦  Bengali',
    'Tamil  ✦  Punjabi',
    'Marathi  ✦  Christian',
    'Muslim  ✦  Hindu',
    'Sikh  ✦  Jain',
    'Parsi  ✦  Sikh',
  ];
  return (
    <section id="ai-board" className="relative bg-maroon border-t border-gold/10 overflow-hidden py-18 md:py-24 lg:py-28">
      {/* Background texture overlay */}
      <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 40px, rgba(212,175,55,0.3) 40px, rgba(212,175,55,0.3) 41px)' }} />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">

          {/* Left: editorial headline with staggered fade-up */}
          <div className="lg:col-span-6 space-y-7">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-8%' }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="editorial-overline block mb-4">The Intelligence</span>
              <h2 className="editorial-h1 text-4xl md:text-6xl lg:text-7xl text-ivory leading-none">
                Tradition<br />
                <span className="text-gold">Meets</span><br />
                Intelligence
              </h2>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-8%' }}
              transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="editorial-pullquote text-xl md:text-2xl text-champagne/80 max-w-md leading-relaxed font-light"
            >
              Enter two traditions. Our AI concierge designs a unified wedding that honours both — completely and without compromise.
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-8%' }}
              transition={{ duration: 0.9, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="editorial-body max-w-sm"
            >
              Blended ceremony timelines. Dual-cuisine menus. Parallel ritual scheduling. Venue coordination across both families. Outfit coordination across cultural dress codes.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-8%' }}
              transition={{ duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              <Link to="/ai-board">
                <LuxuryButton variant="gold-solid">BEGIN YOUR JOURNEY ✦</LuxuryButton>
              </Link>
            </motion.div>
          </div>

          {/* Right: Animated tradition pairs with Stagger */}
          <div className="lg:col-span-5 lg:col-start-8 space-y-3">
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="editorial-overline mb-6"
            >
              We have curated weddings for
            </motion.p>
            {pairs.map((pair, idx) => (
              <motion.div
                key={pair}
                initial={{ opacity: 0, y: 20, x: 20 }}
                whileInView={{ opacity: 1, y: 0, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.65, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="luxury-glass-card px-6 py-4 font-cinzel text-sm tracking-[0.16em] text-ivory/80 hover:text-ivory hover:border-gold/50 flex items-center justify-between group cursor-default rounded-[2px]"
              >
                <span>{pair}</span>
                <span className="text-gold/40 group-hover:text-gold transition-colors duration-300 text-xs">✦</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────
   SECTION: REAL WEDDINGS — ALTERNATING EDITORIAL
───────────────────────────────────────────────────────── */
function WeddingsSection() {
  return (
    <SectionLayout bg="dark" id="weddings" className="border-t border-gold/10">
      <ScrollFade>
        <span className="editorial-overline block mb-4">The Chronicle</span>
        <h2 className="editorial-h2 text-3xl md:text-5xl text-ivory mb-2">Real Weddings</h2>
        <DecorativeLine width="w-16" delay={0.2} className="mb-10 md:mb-12" />
      </ScrollFade>

      <div className="space-y-12 md:space-y-16">
        {weddings.map((w, idx) => (
          <div key={idx}>
            <div className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center ${idx % 2 === 1 ? 'direction-rtl' : ''}`}>
              {/* Photo with Luxury Curtain Reveal */}
              <div className={`lg:col-span-7 ${idx % 2 === 1 ? 'lg:col-start-6 lg:order-last' : 'lg:col-start-1'}`}>
                <motion.div
                  initial={{ opacity: 0, y: 35 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-10%' }}
                  transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                  className="relative overflow-hidden border border-gold/25 hover:border-gold/50 transition-colors duration-500 rounded-[2px] shadow-2xl group"
                  style={{ height: '480px' }}
                >
                  {/* Curtain Reveal */}
                  <motion.div
                    initial={{ scaleX: 1 }}
                    whileInView={{ scaleX: 0 }}
                    viewport={{ once: true, margin: '-10%' }}
                    transition={{ duration: 1.3, ease: [0.76, 0, 0.24, 1] }}
                    className={`absolute inset-0 bg-maroon-black z-20 pointer-events-none ${idx % 2 === 1 ? 'origin-left' : 'origin-right'}`}
                  />
                  <motion.img
                    initial={{ scale: 1.14, opacity: 0.6 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: true, margin: '-10%' }}
                    transition={{ duration: 1.8, ease: [0.25, 1, 0.5, 1] }}
                    src={w.img}
                    alt={w.names}
                    className="img-cover group-hover:scale-106 transition-transform duration-[1200ms] ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-maroon-black/80 via-transparent to-transparent z-10 pointer-events-none" />
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute bottom-6 left-6 z-20"
                  >
                    <span className="luxury-badge">{w.location}</span>
                  </motion.div>
                </motion.div>
              </div>

              {/* Text with Staggered Fade-Up */}
              <div className={`lg:col-span-4 space-y-5 ${idx % 2 === 1 ? 'lg:col-start-1 lg:order-first' : 'lg:col-start-9'}`}>
                <motion.div
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-10%' }}
                  transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-5"
                >
                  <span className="editorial-overline block">{w.cultures}</span>
                  <h3 className="font-cinzel text-2xl md:text-3xl font-bold text-ivory">{w.names}</h3>
                  <motion.span
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: 0.3 }}
                    className="gold-line block origin-left"
                  />
                  <p className="font-cormorant text-lg italic text-champagne/80 leading-relaxed">{w.story}</p>
                  <p className="text-[9px] font-semibold tracking-[0.25em] uppercase text-gold/50 border-b border-gold/15 pb-3 cursor-pointer hover:text-gold transition-colors duration-300">
                    Read Full Story →
                  </p>
                </motion.div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </SectionLayout>
  );
}

/* ─────────────────────────────────────────────────────────
   SECTION: GALLERY — EDITORIAL MAGAZINE MOSAIC & ARCHIVE
───────────────────────────────────────────────────────── */
function GallerySection() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const shouldReduceMotion = useReducedMotion();

  const categories = [
    { id: 'all',          label: 'All Archive'          },
    { id: 'couples',      label: 'Bride & Groom'        },
    { id: 'rituals',      label: 'Rituals & Mandap'     },
    { id: 'celebrations', label: 'Sangeet & Baraat'     },
    { id: 'decor',        label: 'Décor & Destinations' },
  ];

  const galleryItems = [
    {
      id: 'bride',
      category: 'couples',
      tag: '01 · THE ROYAL BRIDE',
      title: 'The Crimson Velvet & Polki Atelier',
      sub: 'Handcrafted zardozi lehenga and Sheesh Mahal courtyard vows',
      src: galleryBrideImg,
      aspect: 'lg:col-span-4 lg:row-span-2 min-h-[440px] sm:min-h-[520px] lg:min-h-[640px]',
    },
    {
      id: 'sangeet',
      category: 'celebrations',
      tag: '02 · THE IMPERIAL SANGEET',
      title: 'Wisteria Canopy & Midnight Chandelier Dance',
      sub: 'Celebratory mirror stage beneath cascading floral chandeliers and amber flares',
      src: gallerySangeetImg,
      aspect: 'lg:col-span-8 min-h-[280px] sm:min-h-[340px] lg:min-h-[380px]',
    },
    {
      id: 'mandap',
      category: 'rituals',
      tag: '03 · THE SACRED MANDAP',
      title: 'Tiered Marigold & Rose Cathedral',
      sub: 'Grand architectural floral mandap framing the royal cross-cultural union',
      src: mandapHeroImg,
      aspect: 'lg:col-span-4 min-h-[260px] sm:min-h-[300px]',
    },
    {
      id: 'groom',
      category: 'couples',
      tag: '04 · THE REGAL GROOM',
      title: 'Raw Silk Sherwani & Emerald Kalgi',
      sub: 'Bespoke ivory achkan with antique pearls in palace jali arcades',
      src: galleryGroomImg,
      aspect: 'lg:col-span-4 min-h-[260px] sm:min-h-[300px]',
    },
    {
      id: 'rituals',
      category: 'rituals',
      tag: '05 · THE SACRED PHERAS',
      title: 'The Seven Vows by Twilight Firelight',
      sub: 'Sacred agni blessings showered with fresh falling rose petals',
      src: galleryPherasImg,
      aspect: 'lg:col-span-4 min-h-[300px] sm:min-h-[340px]',
    },
    {
      id: 'mehendi',
      category: 'celebrations',
      tag: '06 · BRIDAL MEHENDI RITUAL',
      title: 'Intimate Henna & Royal Haathphool',
      sub: 'Ornate ceremonial motifs and uncut polki diamond adornments',
      src: galleryMehendiImg,
      aspect: 'lg:col-span-4 min-h-[300px] sm:min-h-[340px]',
    },
    {
      id: 'baraat',
      category: 'celebrations',
      tag: '07 · THE ROYAL BARAAT',
      title: 'Grand Night Procession & Ceremonial Flares',
      sub: 'Groom upon royal mare accompanied by brass band and fireworks',
      src: galleryBaraatImg,
      aspect: 'lg:col-span-4 min-h-[300px] sm:min-h-[340px]',
    },
    {
      id: 'decor',
      category: 'decor',
      tag: '08 · IMPERIAL BANQUET DÉCOR',
      title: 'Brass Candelabras & Exotic Orchid Tablescape',
      sub: 'Grand palace ballroom banqueting with crystal chandeliers and fine china',
      src: galleryBanquetImg,
      aspect: 'lg:col-span-6 min-h-[280px] sm:min-h-[340px]',
    },
    {
      id: 'destination',
      category: 'decor',
      tag: '09 · DESTINATION PALACE',
      title: 'Lake Pichola Floating Pavilion Celebrations',
      sub: 'Lakeside island palaces reflecting the sunset horizon in Udaipur',
      src: destUdaipurImg,
      aspect: 'lg:col-span-6 min-h-[280px] sm:min-h-[340px]',
    },
    {
      id: 'firstlook',
      category: 'couples',
      tag: '10 · THE FIRST LOOK',
      title: 'Intimate Corridor Glimpse in Palace Arcades',
      sub: 'Embroidered blush veil and sherwani first reveal before the ceremony',
      src: galleryFirstLookImg,
      aspect: 'lg:col-span-4 min-h-[260px] sm:min-h-[300px]',
    },
    {
      id: 'jewellery',
      category: 'decor',
      tag: '11 · HEIRLOOM JEWELLERY',
      title: 'Uncut Diamonds & Traditional Chooda Details',
      sub: 'Centuries-old jewellery traditions curated for modern cross-cultural royalty',
      src: bridalDetailsImg,
      aspect: 'lg:col-span-8 min-h-[260px] sm:min-h-[300px]',
    },
  ];

  const filteredItems = activeCategory === 'all'
    ? galleryItems
    : galleryItems.filter(item => item.category === activeCategory);

  return (
    <section id="gallery" className="bg-maroon border-t border-gold/10 py-18 md:py-24 lg:py-28 overflow-hidden relative">
      {/* Background ambient lighting */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-gold/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-maroon-light/20 blur-[140px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">

        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 md:mb-14 gap-6">
          <ScrollFade>
            <span className="editorial-overline block mb-3 text-gold">The Archive · Editorial Collection</span>
            <h2 className="editorial-h2 text-3xl md:text-5xl lg:text-6xl text-ivory leading-tight">
              Visual Chronicle
            </h2>
            <DecorativeLine width="w-20" delay={0.2} className="mt-4 mb-3" />
            <p className="editorial-body text-champagne/85 max-w-xl text-sm leading-relaxed">
              A curated portfolio of royal cross-cultural celebrations. Capturing the sacred intimacy of rituals, bespoke couture, grand baraats, and palace banquets.
            </p>
          </ScrollFade>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2 md:justify-end">
            {categories.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2 font-cinzel text-[9.5px] sm:text-[10px] tracking-[0.2em] uppercase rounded-[2px] transition-all duration-400 cursor-pointer border ${
                    isActive
                      ? 'bg-gradient-to-r from-gold-muted via-gold to-gold-light text-maroon-black font-bold border-gold shadow-[0_2px_12px_rgba(212,175,55,0.35)]'
                      : 'bg-maroon-black/40 text-ivory/70 border-gold/20 hover:border-gold/50 hover:text-ivory'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Editorial Varied-Size Magazine Collage Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 sm:gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, idx) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{
                  duration: shouldReduceMotion ? 0.2 : 0.65,
                  delay: shouldReduceMotion ? 0 : (idx % 6) * 0.06,
                  ease: [0.16, 1, 0.3, 1]
                }}
                className={`relative overflow-hidden group border border-gold/25 hover:border-gold/60 rounded-[2px] shadow-2xl cursor-pointer bg-maroon-black flex flex-col justify-end ${item.aspect}`}
                onClick={() => setSelectedPhoto(item)}
              >
                {/* Curtain Reveal */}
                {!shouldReduceMotion && (
                  <motion.div
                    initial={{ scaleX: 1 }}
                    whileInView={{ scaleX: 0 }}
                    viewport={{ once: true, margin: '-5%' }}
                    transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
                    className="absolute inset-0 bg-maroon-black z-20 origin-right pointer-events-none"
                  />
                )}

                {/* Inner Image with Subtle Hover Zoom */}
                <img
                  src={item.src}
                  alt={item.title}
                  className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-106 transition-transform duration-1000 ease-out will-change-transform"
                  loading="lazy"
                />

                {/* Dual Vignette Contrast Gradients */}
                <div className="absolute inset-0 bg-gradient-to-t from-maroon-black/95 via-maroon-black/40 to-transparent z-10 pointer-events-none" />
                <div className="absolute inset-0 bg-gold/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10 pointer-events-none" />

                {/* Inner Specular Hairline Frame */}
                <div className="absolute inset-2 sm:inset-3 border border-gold/15 pointer-events-none z-15 transition-colors duration-500 group-hover:border-gold/35 rounded-[1px]" />

                {/* Top Corner Badge */}
                <div className="absolute top-4 sm:top-5 left-4 sm:left-5 z-20">
                  <span className="editorial-overline text-[8px] sm:text-[9px] px-2.5 py-1 bg-maroon-black/70 border border-gold/30 backdrop-blur-md rounded-[1px] text-gold">
                    {item.tag}
                  </span>
                </div>

                {/* Bottom Content Metadata */}
                <div className="relative z-20 p-5 sm:p-6 lg:p-7 transform transition-transform duration-500 group-hover:-translate-y-1">
                  <h3 className="font-cinzel text-base sm:text-lg md:text-xl font-bold text-ivory mb-1 tracking-wide leading-snug group-hover:text-gold-light transition-colors duration-300">
                    {item.title}
                  </h3>
                  <p className="editorial-body text-champagne/80 text-[11px] sm:text-xs max-w-lg leading-relaxed line-clamp-2">
                    {item.sub}
                  </p>
                  <div className="mt-3 flex items-center gap-2 text-gold text-[10px] font-cinzel font-semibold tracking-widest uppercase opacity-80 group-hover:opacity-100 transition-opacity">
                    <span>View Detail</span>
                    <span className="text-xs">→</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Refined “View Gallery” CTA & Section Footer */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="mt-14 sm:mt-18 text-center border-t border-gold/15 pt-10 sm:pt-12"
        >
          <div className="max-w-xl mx-auto space-y-5">
            <p className="editorial-pullquote text-lg sm:text-xl text-champagne/90 italic font-light">
              "Every photograph is an heirloom — honouring traditions, families and love without compromise."
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <LuxuryButton
                variant="gold-solid"
                onClick={() => setSelectedPhoto(galleryItems[0])}
                className="px-8 sm:px-10 py-3.5 sm:py-4 font-bold tracking-[0.22em] text-[10.5px]"
              >
                VIEW GALLERY ARCHIVE ✦
              </LuxuryButton>

              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <LuxuryButton
                  variant="ivory-outline"
                  className="px-7 sm:px-9 py-3.5 sm:py-4 font-semibold tracking-[0.2em] text-[10.5px]"
                >
                  Request Private Portfolio →
                </LuxuryButton>
              </a>
            </div>

            <p className="editorial-overline text-[8.5px] text-gold/60 uppercase tracking-[0.25em] pt-2">
              Over 250+ Bespoke Indian Celebrations Chronicled Across India &amp; Worldwide
            </p>
          </div>
        </motion.div>

      </div>

      {/* ── High-Resolution Lightbox Modal ── */}
      <AnimatePresence>
        {selectedPhoto && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              onClick={() => setSelectedPhoto(null)}
              className="fixed inset-0 z-50 bg-maroon-black/92 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8"
            >
              {/* Modal Container */}
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 20 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-4xl w-full max-h-[92vh] bg-gradient-to-b from-[#2D0A12] to-[#160205] border border-gold/40 rounded-[2px] shadow-2xl overflow-hidden flex flex-col"
              >
                {/* Close Button */}
                <button
                  onClick={() => setSelectedPhoto(null)}
                  className="absolute top-4 right-4 z-30 p-2 text-ivory/70 hover:text-gold transition-colors rounded-sm bg-maroon-black/60 border border-gold/20 backdrop-blur-md cursor-pointer"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>

                {/* Modal Image Frame */}
                <div className="relative w-full h-[52vh] sm:h-[62vh] overflow-hidden bg-black/40">
                  <img
                    src={selectedPhoto.src}
                    alt={selectedPhoto.title}
                    className="w-full h-full object-contain object-center"
                  />
                  <div className="absolute inset-0 border-b border-gold/20 pointer-events-none" />
                </div>

                {/* Modal Caption & Details */}
                <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-maroon-black/80 backdrop-blur-md">
                  <div>
                    <span className="editorial-overline text-gold text-[9px] block mb-1">
                      {selectedPhoto.tag}
                    </span>
                    <h4 className="font-cinzel text-lg sm:text-xl font-bold text-ivory tracking-wide">
                      {selectedPhoto.title}
                    </h4>
                    <p className="editorial-body text-champagne/85 text-xs mt-1 max-w-xl">
                      {selectedPhoto.sub}
                    </p>
                  </div>

                  <a
                    href="#contact"
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedPhoto(null);
                      document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="flex-shrink-0"
                  >
                    <LuxuryButton variant="gold-solid" className="px-5 py-2.5 text-[9.5px]">
                      Inquire About This Style ✦
                    </LuxuryButton>
                  </a>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </section>
  );
}

/* ─────────────────────────────────────────────────────────
   SECTION: TESTIMONIALS — CAROUSEL
───────────────────────────────────────────────────────── */
function TestimonialsSection() {
  const [current, setCurrent] = useState(0);
  const prev = () => setCurrent(c => (c - 1 + testimonials.length) % testimonials.length);
  const next = () => setCurrent(c => (c + 1) % testimonials.length);

  return (
    <SectionLayout bg="dark" id="testimonials" className="border-t border-gold/10">
      <ScrollFade>
        <span className="editorial-overline block mb-3 text-center">Voices</span>
        <h2 className="editorial-h2 text-3xl md:text-4xl text-ivory mb-2 text-center">Couples We've Celebrated</h2>
        <DecorativeLine align="center" width="w-16" delay={0.2} className="mb-10 md:mb-12" />
      </ScrollFade>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-8%' }}
        transition={{ duration: 0.85, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-3xl mx-auto"
      >
        <div className="relative text-center px-4 md:px-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="luxury-glass-card luxury-glass-card-inset p-8 md:p-14 space-y-7 rounded-[2px]"
            >
              <div className="text-gold text-4xl font-cormorant leading-none">“</div>
              <p className="font-cormorant text-xl md:text-2xl lg:text-3xl italic text-ivory leading-relaxed font-light">
                {testimonials[current].quote}
              </p>
              <div className="flex justify-center gap-1.5 text-gold">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-current" />)}
              </div>
              <div className="pt-2">
                <p className="font-cinzel text-[11px] font-bold tracking-[0.2em] uppercase text-ivory">{testimonials[current].name}</p>
                <p className="editorial-overline mt-1 text-gold/80">{testimonials[current].wedding}</p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-6 mt-8 md:mt-10">
          <button onClick={prev} className="w-10 h-10 border border-gold/30 flex items-center justify-center text-gold hover:bg-gold hover:text-maroon-black hover:border-gold transition-all duration-400 cursor-pointer">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex gap-2">
            {testimonials.map((_, i) => (
              <button key={i} onClick={() => setCurrent(i)} className={`testimonial-dot ${i === current ? 'active' : ''}`} />
            ))}
          </div>
          <button onClick={next} className="w-10 h-10 border border-gold/30 flex items-center justify-center text-gold hover:bg-gold hover:text-maroon-black hover:border-gold transition-all duration-400 cursor-pointer">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </SectionLayout>
  );
}

/* ─────────────────────────────────────────────────────────
   SECTION: CONTACT
───────────────────────────────────────────────────────── */
function ContactSection() {
  const [form, setForm] = useState({ name: '', email: '', tradition: '', message: '' });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.name && form.email) {
      setLoading(true);
      try {
        await api.enquiries.submit(form);
      } catch (err) {
        console.warn('Backend enquiry store note:', err);
      } finally {
        setLoading(false);
        setSent(true);
      }
    }
  };

  return (
    <section id="contact" className="bg-maroon border-t border-gold/10 py-18 md:py-24 lg:py-28">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">

          {/* Left editorial text with staggered fade-up */}
          <div className="lg:col-span-5 space-y-6">
            <ScrollFade direction="left">
              <span className="editorial-overline block mb-4">Begin Your Story</span>
              <h2 className="editorial-h1 text-4xl md:text-5xl text-ivory leading-none">
                Let's Create<br />
                <span className="text-gold">Something</span><br />
                Extraordinary
              </h2>
              <DecorativeLine width="w-16" delay={0.25} className="mt-4 mb-6" />
              <p className="editorial-pullquote text-lg md:text-xl text-champagne/85 leading-relaxed max-w-sm">
                Write to our private studio. Our concierge will reach you within 24 hours to begin your curation.
              </p>
              <div className="pt-4 space-y-3">
                {['hello@heritageharmony.in', '+91 98765 43210', 'Mumbai · Delhi · Jaipur'].map((item, i) => (
                  <motion.p
                    key={item}
                    initial={{ opacity: 0, x: -15 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.35 + i * 0.1 }}
                    className="editorial-body"
                  >
                    {item}
                  </motion.p>
                ))}
              </div>
            </ScrollFade>
          </div>

          {/* Right form with staggered inputs */}
          <div className="lg:col-span-6 lg:col-start-7">
            <ScrollFade direction="right" delay={0.15}>
              {sent ? (
                <div className="luxury-glass-card luxury-glass-card-inset p-10 text-center rounded-[2px]">
                  <span className="text-3xl text-gold block mb-4">✦</span>
                  <p className="font-cinzel text-base tracking-[0.2em] uppercase text-ivory mb-2">Inquiry Received</p>
                  <p className="editorial-body text-champagne/80">Our private concierge will contact you within 24 hours to begin your curation.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="luxury-glass-card luxury-glass-card-inset p-8 md:p-10 space-y-7 rounded-[2px]">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: 0.2 }}
                    >
                      <label className="editorial-overline block mb-2">Full Name</label>
                      <input type="text" required value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                        placeholder="Your name" className="luxury-input" />
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: 0.28 }}
                    >
                      <label className="editorial-overline block mb-2">Email Address</label>
                      <input type="email" required value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                        placeholder="your@email.com" className="luxury-input" />
                    </motion.div>
                  </div>
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.36 }}
                  >
                    <label className="editorial-overline block mb-2">Your Traditions</label>
                    <input type="text" value={form.tradition} onChange={e => setForm({...form, tradition: e.target.value})}
                      placeholder="e.g. Punjabi Sikh + Tamil Hindu" className="luxury-input" />
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.44 }}
                  >
                    <label className="editorial-overline block mb-2">Tell Us About Your Celebration</label>
                    <textarea value={form.message} onChange={e => setForm({...form, message: e.target.value})}
                      placeholder="Share your vision, date, guest count, or any questions..."
                      rows={4} className="luxury-input resize-none" />
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.52 }}
                  >
                    <LuxuryButton variant="gold-solid" type="submit" className="w-full md:w-auto">
                      Send Private Inquiry ✦
                    </LuxuryButton>
                  </motion.div>
                </form>
              )}
            </ScrollFade>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────
   HERO CANVAS FLOATING GOLDEN PARTICLES
───────────────────────────────────────────────────────── */
function GoldParticles() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let width = (canvas.width = canvas.parentElement.offsetWidth);
    let height = (canvas.height = canvas.parentElement.offsetHeight);

    const handleResize = () => {
      if (!canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.offsetWidth;
      height = canvas.height = canvas.parentElement.offsetHeight;
    };

    window.addEventListener('resize', handleResize);

    const particleCount = Math.min(Math.floor(width / 25), 55);
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.8 + 0.6,
      speedY: Math.random() * 0.4 + 0.15,
      swayFreq: Math.random() * 0.02 + 0.005,
      angle: Math.random() * Math.PI * 2,
      alpha: Math.random() * 0.6 + 0.2,
      color: Math.random() > 0.3 ? '#D4AF37' : '#F9F5EF',
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.y -= p.speedY;
        p.angle += p.swayFreq;
        p.x += Math.sin(p.angle) * 0.4;

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha * (0.6 + 0.4 * Math.sin(p.angle));
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#D4AF37';
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-10 w-full h-full"
    />
  );
}

/* ─────────────────────────────────────────────────────────
   CINEMATIC LAYERED LUXURY HERO
   - Viewport-fitted (100vh on desktop) with zero text/image clipping
   - 1 large premium background Indian wedding image
   - 3 smaller layered wedding images (Bride, Ritual, Celebration) in balanced triangular collage
   - Smooth staggered entrance animations for typography and photo layers
   - Subtle hover elevation and surrounding reaction
   - Unclipped Cinzel headline with generous line mask breathing room
   - Refined BEGIN YOUR JOURNEY main CTA
───────────────────────────────────────────────────────── */
const layeredImages = [
  {
    id: 'bride',
    title: 'THE BRIDE',
    subtitle: 'Ancestral Heritage & Grace',
    tag: '01 · HEIRLOOM SILK',
    img: aboutHeritageImg,
    alt: 'Haute Couture Indian Bride with Heirloom Jewellery',
    defaultRotate: -3,
    positionClass: 'top-0 left-0 w-[140px] sm:w-[185px] lg:w-[210px] xl:w-[235px] h-[195px] sm:h-[255px] lg:h-[295px] xl:h-[330px]',
    delay: 0.38,
  },
  {
    id: 'celebration',
    title: 'THE CELEBRATION',
    subtitle: 'Royal Procession & Baraat',
    tag: '03 · FESTIVITY & JOY',
    img: galleryBaraatImg,
    alt: 'Royal Baraat Celebration with Midnight Fireworks',
    defaultRotate: 2.5,
    positionClass: 'top-3 sm:top-5 right-0 w-[135px] sm:w-[175px] lg:w-[200px] xl:w-[225px] h-[190px] sm:h-[245px] lg:h-[285px] xl:h-[320px]',
    delay: 0.52,
  },
  {
    id: 'ritual',
    title: 'THE RITUAL',
    subtitle: 'The Sacred Seven Vows',
    tag: '02 · SACRED FIRE',
    img: galleryPherasImg,
    alt: 'Sacred Pheras Fire Ritual with Rose Petal Blessings',
    defaultRotate: -1,
    positionClass: 'bottom-0 left-1/2 -translate-x-1/2 w-[175px] sm:w-[230px] lg:w-[250px] xl:w-[280px] h-[135px] sm:h-[180px] lg:h-[200px] xl:h-[220px]',
    delay: 0.66,
  },
];

function HeroSection() {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const headingLines = [
    { text: 'THE ART OF', highlight: false },
    { text: 'CELEBRATING', highlight: true },
    { text: 'TOGETHER.', highlight: false },
  ];

  return (
    <section className="relative h-screen lg:h-[100dvh] max-h-[1080px] min-h-[660px] flex flex-col justify-between items-center bg-maroon-black overflow-hidden pt-20 pb-4 sm:pt-24 sm:pb-6 lg:py-0 select-none">

      {/* 1. Cinematic Page Load Curtain Reveal */}
      <motion.div
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0 }}
        transition={{ duration: 1.1, ease: [0.77, 0, 0.175, 1] }}
        className="absolute inset-0 bg-maroon-black z-50 origin-top pointer-events-none"
      />

      {/* 2. Main Background Image — Royal Indian Wedding Couple */}
      <motion.div
        initial={{ scale: 1.10, opacity: 0 }}
        animate={{ scale: 1.0, opacity: 0.72 }}
        transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 z-0 pointer-events-none overflow-hidden"
      >
        <img
          src={heroCoupleImg}
          alt="Royal Indian Wedding Couple in Palace Courtyard"
          className="w-full h-full object-cover object-center will-change-transform"
          fetchPriority="high"
        />
      </motion.div>

      {/* 3. Luxury Dark Vignettes & Atmospheric Lighting */}
      <div className="absolute inset-0 pointer-events-none z-5">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_32%_50%,rgba(22,2,5,0.3)_0%,rgba(22,2,5,0.85)_75%,rgba(22,2,5,0.98)_100%)]" />
        <div className="absolute inset-0 bg-gradient-to-r from-maroon-black/95 via-maroon-black/75 to-transparent lg:to-maroon-black/20" />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-maroon-black/90 via-maroon-black/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-maroon-black via-maroon-black/75 to-transparent" />
      </div>

      {/* 4. Canvas Floating Golden Light Particles */}
      <GoldParticles />

      {/* 5. Soft Ambient Light Rays */}
      <div className="absolute -top-32 -right-32 w-[580px] h-[580px] ambient-ray-1 rounded-full opacity-40 pointer-events-none z-6" />
      <div className="absolute top-1/2 -left-32 w-[500px] h-[500px] ambient-ray-2 rounded-full opacity-25 pointer-events-none z-6" />

      {/* 6. Luxury Editorial Framing Border */}
      <motion.div
        initial={{ opacity: 0, scale: 0.985 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-3 sm:inset-5 md:inset-6 lg:inset-8 border border-gold/15 pointer-events-none z-20 rounded-[2px]"
      >
        <div className="absolute inset-1.5 sm:inset-2 border border-gold/8 pointer-events-none" />
        <span className="absolute -top-1 -left-1 w-2.5 h-2.5 border-t border-l border-gold/60" />
        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 border-t border-r border-gold/60" />
        <span className="absolute -bottom-1 -left-1 w-2.5 h-2.5 border-b border-l border-gold/60" />
        <span className="absolute -bottom-1 -right-1 w-2.5 h-2.5 border-b border-r border-gold/60" />
      </motion.div>

      {/* Top spacer for navbar breathing room */}
      <div className="hidden lg:block h-12 flex-shrink-0" />

      {/* 7. Foreground Content Container — Centered in Viewport */}
      <div className="relative z-25 w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 my-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-center">

          {/* Left Column: Typographic Hierarchy */}
          <div className="lg:col-span-6 xl:col-span-6 max-w-xl">
            {/* Small Label */}
            <motion.div
              initial={{ opacity: 0, y: 10, letterSpacing: '0.15em' }}
              animate={{ opacity: 1, y: 0, letterSpacing: '0.28em' }}
              transition={{ duration: 0.75, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-2 mb-3 sm:mb-4"
            >
              <span className="text-gold text-[10px]">✦</span>
              <span className="editorial-overline text-[8.5px] sm:text-[9.5px] text-gold uppercase font-semibold">
                HERITAGE &amp; HARMONY
              </span>
            </motion.div>

            {/* Main Heading: Masked Word-by-Word Reveal with Zero Clipping */}
            <h1 className="editorial-h1 text-[clamp(2.2rem,4.2vw,3.8rem)] xl:text-[4.2rem] text-ivory leading-[1.1] mb-4 sm:mb-5">
              {headingLines.map((line, lIdx) => (
                <span key={lIdx} className="overflow-hidden block pt-1 pb-2 -my-1">
                  <motion.span
                    initial={{ y: '120%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    transition={{
                      duration: 0.9,
                      delay: 0.22 + lIdx * 0.12,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`block will-change-transform ${line.highlight ? 'hero-gold-text font-bold' : 'text-ivory'}`}
                  >
                    {line.text}
                  </motion.span>
                </span>
              ))}
            </h1>

            {/* Champagne-Gold Decorative Line Draw */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.85, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="origin-left mb-4 sm:mb-5"
            >
              <div className="h-[1.5px] w-24 bg-gradient-to-r from-gold via-gold/80 to-transparent gold-line-animated" />
            </motion.div>

            {/* Supporting Text */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="editorial-pullquote text-base sm:text-lg md:text-xl text-champagne/90 leading-relaxed font-light mb-6 sm:mb-8 max-w-lg"
            >
              Where traditions, cultures and intelligent planning come together.
            </motion.p>

            {/* Call To Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.78, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-4 sm:gap-5"
            >
              {/* Primary CTA: BEGIN YOUR JOURNEY */}
              <Link to="/ai-board" className="relative group inline-block">
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="absolute -inset-1.5 rounded-sm bg-gradient-to-r from-gold/45 via-gold/75 to-gold/45 blur-lg opacity-60 group-hover:opacity-100 transition-opacity duration-500 animate-pulse" />
                  <LuxuryButton variant="gold-solid" className="btn-hero-glow-gold font-bold px-6 sm:px-8 py-3.5 sm:py-4">
                    <span className="flex items-center gap-2.5 text-xs sm:text-sm tracking-[0.18em]">
                      BEGIN YOUR JOURNEY
                      <motion.span
                        animate={{ scale: [1, 1.25, 1], opacity: [0.8, 1, 0.8] }}
                        transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
                        className="inline-block text-maroon-black"
                      >
                        ✦
                      </motion.span>
                    </span>
                  </LuxuryButton>
                </motion.div>
              </Link>

              {/* Secondary CTA: Explore Atelier */}
              <a
                href="#about"
                onClick={(e) => {
                  e.preventDefault();
                  document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="relative group inline-block"
              >
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="absolute -inset-1 rounded-sm bg-gradient-to-r from-ivory/20 via-gold/15 to-ivory/20 blur-md opacity-30 group-hover:opacity-90 transition-opacity duration-500" />
                  <LuxuryButton variant="ivory-outline" className="btn-hero-glow-ivory px-5 sm:px-6 py-3.5 sm:py-4">
                    <span className="flex items-center gap-2 text-xs sm:text-sm tracking-[0.16em]">
                      Explore Atelier
                      <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">
                        →
                      </span>
                    </span>
                  </LuxuryButton>
                </motion.div>
              </a>
            </motion.div>
          </div>

          {/* Right Column: 3 Layered Wedding Images in Triangular Bounded Cluster */}
          <div className="lg:col-span-6 xl:col-span-6 flex items-center justify-center relative w-full">
            <div className="relative w-full max-w-[320px] sm:max-w-[420px] lg:max-w-[460px] xl:max-w-[500px] h-[260px] sm:h-[340px] lg:h-[400px] xl:h-[440px] mx-auto">
              {layeredImages.map((card, idx) => {
                const isHovered = hoveredIdx === idx;
                const isAnotherHovered = hoveredIdx !== null && !isHovered;

                // Dynamic layered transforms with safety limits to avoid clipping
                let targetScale = 1;
                let targetZ = idx === 2 ? 22 : 12 + idx * 5; // center ritual card overlaps slightly higher
                let targetRotate = card.defaultRotate;
                let targetOpacity = 1;
                let targetTranslateX = 0;
                let targetTranslateY = 0;

                if (isHovered) {
                  targetScale = 1.05;
                  targetZ = 35;
                  targetRotate = 0;
                  targetOpacity = 1;
                  targetTranslateY = -6;
                } else if (isAnotherHovered) {
                  targetScale = 0.95;
                  targetOpacity = 0.72;
                  targetTranslateX = idx === 0 ? -6 : idx === 1 ? 6 : 0;
                  targetTranslateY = 4;
                }

                return (
                  <motion.div
                    key={card.id}
                    initial={{
                      opacity: 0,
                      y: 28,
                      rotate: card.defaultRotate * 1.5,
                    }}
                    animate={{
                      opacity: targetOpacity,
                      scale: targetScale,
                      rotate: targetRotate,
                      x: targetTranslateX,
                      y: targetTranslateY,
                    }}
                    transition={{
                      duration: 0.75,
                      delay: card.delay,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onClick={() => setHoveredIdx(hoveredIdx === idx ? null : idx)}
                    style={{ zIndex: targetZ }}
                    className={`absolute cursor-pointer transition-shadow duration-500 select-none ${card.positionClass}`}
                  >
                    <div
                      className={`relative w-full h-full rounded-[3px] overflow-hidden border transition-all duration-500 shadow-2xl ${
                        isHovered
                          ? 'border-gold shadow-[0_20px_45px_-10px_rgba(212,175,55,0.45)] ring-1 ring-gold/40'
                          : 'border-gold/25 shadow-[0_12px_30px_-5px_rgba(0,0,0,0.75)]'
                      }`}
                    >
                      {/* Inner image with subtle hover zoom */}
                      <motion.img
                        src={card.img}
                        alt={card.alt}
                        animate={{ scale: isHovered ? 1.07 : 1 }}
                        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                        className="w-full h-full object-cover object-center will-change-transform"
                      />

                      {/* Vignette overlay for badge readability */}
                      <div className="absolute inset-0 bg-gradient-to-t from-maroon-black/95 via-maroon-black/35 to-transparent pointer-events-none" />

                      {/* Inner hairline accent */}
                      <div className="absolute inset-1.5 border border-gold/10 pointer-events-none" />

                      {/* Corner flourish marks */}
                      <span className="absolute top-1.5 left-1.5 w-2 h-2 border-t border-l border-gold/60 pointer-events-none" />
                      <span className="absolute bottom-1.5 right-1.5 w-2 h-2 border-b border-r border-gold/60 pointer-events-none" />

                      {/* Editorial Card Badge */}
                      <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-3.5 z-20 pointer-events-none">
                        <span className="editorial-overline block text-[7.5px] sm:text-[8.5px] text-gold tracking-[0.22em] mb-0.5 sm:mb-1">
                          {card.tag}
                        </span>
                        <h3 className="font-cinzel text-[11px] sm:text-xs md:text-sm font-bold text-ivory tracking-wider uppercase leading-tight">
                          {card.title}
                        </h3>
                        <p className="font-cormorant italic text-[10px] sm:text-[11px] text-champagne/85 mt-0.5 line-clamp-1">
                          {card.subtitle}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

        </div>
      </div>

      {/* 8. Bottom Scroll Down Indicator — Perfectly Anchored */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.0, duration: 0.8 }}
        className="relative z-25 flex flex-col items-center gap-1 text-ivory/45 hover:text-gold transition-colors duration-400 cursor-pointer mb-2 sm:mb-3 select-none group flex-shrink-0"
        onClick={() => {
          document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth' });
        }}
      >
        <span className="editorial-overline text-[7px] sm:text-[8px] tracking-[0.28em] uppercase transition-transform group-hover:translate-y-0.5">
          Scroll to Discover
        </span>

        <div className="relative w-[1px] h-4 sm:h-5 bg-gold/20 overflow-hidden">
          <motion.div
            animate={{ y: ['-100%', '100%'] }}
            transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
            className="w-full h-1/2 bg-gradient-to-b from-transparent via-gold to-transparent"
          />
        </div>

        <motion.div
          animate={{ y: [0, 3, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
        >
          <ArrowDown className="w-3 h-3 text-gold/70 group-hover:text-gold" />
        </motion.div>
      </motion.div>

    </section>
  );
}

/* ─────────────────────────────────────────────────────────
   MAIN HOME PAGE
───────────────────────────────────────────────────────── */
export default function Home() {
  return (
    <div className="relative w-full">

      {/* ── 1. HERO ── */}
      <HeroSection />

      {/* ── 2. ABOUT ── */}
      <section id="about" className="bg-maroon border-t border-gold/10 py-18 md:py-24 lg:py-28 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">

            {/* Left large image with tilt effect & luxury reveal */}
            <div className="lg:col-span-5">
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-10%' }}
                transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                className="relative"
              >
                <div
                  className="relative overflow-hidden border border-gold/20 transform -rotate-1 hover:rotate-0 transition-transform duration-700 shadow-2xl h-[380px] sm:h-[460px] lg:h-[500px]"
                >
                  {/* Image Reveal Curtain */}
                  <motion.div
                    initial={{ scaleY: 1 }}
                    whileInView={{ scaleY: 0 }}
                    viewport={{ once: true, margin: '-10%' }}
                    transition={{ duration: 1.3, ease: [0.76, 0, 0.24, 1] }}
                    className="absolute inset-0 bg-maroon-black z-20 origin-top pointer-events-none"
                  />
                  <motion.img
                    initial={{ scale: 1.15, opacity: 0.6 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: true, margin: '-10%' }}
                    transition={{ duration: 1.8, ease: [0.25, 1, 0.5, 1] }}
                    src={aboutHeritageImg}
                    alt="Heritage Vows and Sacred Union"
                    className="img-cover ken-burns-slow"
                  />
                  <div className="absolute inset-0 bg-maroon-black/15 pointer-events-none z-10" />
                </div>
                {/* Offset accent frame */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.85 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.2, delay: 0.35 }}
                  className="absolute -bottom-4 -right-4 w-32 h-32 border border-gold/20 -z-10"
                />
              </motion.div>
            </div>

            {/* Right editorial text with staggered scroll-reveal */}
            <div className="lg:col-span-6 lg:col-start-7 space-y-7">
              <motion.div
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-8%' }}
                transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              >
                <span className="editorial-overline block mb-4">About the Atelier</span>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-8%' }}
                transition={{ duration: 0.85, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                <h2 className="editorial-h2 text-3xl md:text-4xl lg:text-5xl text-ivory leading-snug">
                  Celebrating<br />Both Legacies.<br />Equally.
                </h2>
              </motion.div>

              <DecorativeLine width="w-16" delay={0.25} />

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-8%' }}
                transition={{ duration: 0.85, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className="editorial-pullquote text-xl md:text-2xl text-champagne/80 leading-relaxed font-light">
                  "A wedding is not a negotiation of compromises. It is the amplification of both traditions."
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-8%' }}
                transition={{ duration: 0.85, delay: 0.46, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-4"
              >
                <p className="editorial-body leading-loose">
                  Heritage & Harmony was founded because too many couples from different backgrounds were forced to choose. Choose which rituals to keep. Which family to disappoint. Which traditions to set aside.
                </p>
                <p className="editorial-body leading-loose">
                  We rejected that premise entirely. We build dual-protocol wedding timelines, blended ceremonial structures, unified culinary experiences, and cohesive visual languages that honour both families — without a single compromise.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-8%' }}
                transition={{ duration: 0.8, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
              >
                <Link to="/ai-board">
                  <LuxuryButton variant="gold-outline">BEGIN YOUR JOURNEY ✦</LuxuryButton>
                </Link>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. SERVICES ── */}
      <ServicesSection />

      {/* ── 4. DESTINATIONS ── */}
      <DestinationsSection />

      {/* ── 5. TRADITIONS ── */}
      <TraditionsSection />

      {/* ── 6. AI BOARD PREVIEW ── */}
      <AISection />

      {/* ── 7. REAL WEDDINGS ── */}
      <WeddingsSection />

      {/* ── 8. GALLERY ── */}
      <GallerySection />

      {/* ── 9. TESTIMONIALS ── */}
      <TestimonialsSection />

      {/* ── 10. CONTACT ── */}
      <ContactSection />

    </div>
  );
}
