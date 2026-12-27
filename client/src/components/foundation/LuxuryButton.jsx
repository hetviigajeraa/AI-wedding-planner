import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';

export default function LuxuryButton({
  children,
  onClick,
  variant = 'gold-outline', // gold-solid, maroon-solid, gold-outline, ivory-outline
  className = '',
  type = 'button',
  magnetic = true
}) {
  const containerRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  
  // Motion spring physics offsets
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springConfig = { damping: 22, stiffness: 200, mass: 0.6 };
  const springX = useSpring(x, springConfig);
  const springY = useSpring(y, springConfig);

  const handleMouseMove = (e) => {
    if (shouldReduceMotion || !magnetic || !containerRef.current) return;
    const { clientX, clientY } = e;
    const { top, left, width, height } = containerRef.current.getBoundingClientRect();
    const centerX = left + width / 2;
    const centerY = top + height / 2;
    
    // Magnetic pull range: 25% of pointer distance
    x.set((clientX - centerX) * 0.25);
    y.set((clientY - centerY) * 0.25);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  // Luxury button variant CSS map with refined gold & wine palette
  const variantStyles = {
    'gold-solid': 'bg-gradient-to-r from-gold-muted via-gold to-gold-light border border-gold text-maroon-black shadow-[0_4px_20px_rgba(212,175,55,0.35)] hover:shadow-[0_8px_32px_rgba(212,175,55,0.6)] hover:brightness-110 font-bold',
    'maroon-solid': 'bg-maroon border border-gold/40 text-ivory shadow-[0_4px_20px_rgba(22,2,5,0.6)] hover:bg-gold hover:text-maroon-black hover:border-gold hover:shadow-[0_8px_32px_rgba(212,175,55,0.45)] font-semibold',
    'gold-outline': 'bg-gold/5 border border-gold/60 text-gold shadow-[0_2px_15px_rgba(212,175,55,0.15)] hover:bg-gold hover:text-maroon-black hover:border-gold hover:shadow-[0_6px_28px_rgba(212,175,55,0.45)] font-semibold',
    'ivory-outline': 'bg-ivory/5 border border-ivory/40 text-ivory shadow-[0_2px_15px_rgba(250,247,242,0.1)] hover:border-ivory hover:bg-ivory hover:text-maroon-black hover:shadow-[0_6px_28px_rgba(250,247,242,0.4)] font-medium'
  };

  const buttonStyle = `px-7 py-3 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] transition-all duration-400 font-cinzel rounded-[2px] relative z-10 cursor-pointer overflow-hidden group ${variantStyles[variant] || variantStyles['gold-outline']} ${className}`;

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="inline-block relative p-1 select-none"
    >
      <motion.button
        type={type}
        onClick={onClick}
        whileHover={shouldReduceMotion ? {} : { scale: 1.03 }}
        whileTap={shouldReduceMotion ? {} : { scale: 0.97 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        style={!shouldReduceMotion && magnetic ? { x: springX, y: springY } : {}}
        className={buttonStyle}
      >
        {/* Subtle inner specular border */}
        <span className="absolute inset-[1px] border border-white/10 rounded-[1px] pointer-events-none" />

        <span className="relative z-10 flex items-center justify-center gap-2.5">
          {children}
        </span>

        {/* Traveling champagne light shimmer on hover */}
        {!shouldReduceMotion && (
          <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-900 ease-out bg-gradient-to-r from-transparent via-champagne/30 to-transparent pointer-events-none" />
        )}
      </motion.button>
    </div>
  );
}
