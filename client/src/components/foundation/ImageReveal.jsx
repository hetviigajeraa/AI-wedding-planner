import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function ImageReveal({
  src,
  alt,
  className = '',
  containerClassName = '',
  curtainColor = 'bg-maroon-black' // bg-maroon-black, bg-gold, bg-maroon, bg-champagne
}) {
  const shouldReduceMotion = useReducedMotion();

  const curtainVariants = {
    hidden: { x: 0 },
    visible: {
      x: '101%',
      transition: { duration: 1.0, ease: [0.76, 0, 0.24, 1] }
    }
  };

  const imageVariants = {
    hidden: { scale: shouldReduceMotion ? 1 : 1.08, opacity: shouldReduceMotion ? 1 : 0.7 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: { duration: shouldReduceMotion ? 0.2 : 1.4, ease: [0.25, 1, 0.5, 1] }
    }
  };

  return (
    <div className={`relative overflow-hidden group rounded-[2px] ${containerClassName}`}>
      {/* Visual Border Overlay */}
      <div className="absolute inset-0 border border-gold/20 pointer-events-none z-10 transition-colors duration-500 group-hover:border-gold/45" />

      {/* Mask curtain block */}
      {!shouldReduceMotion && (
        <motion.div
          variants={curtainVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-10%' }}
          className={`absolute inset-0 z-20 ${curtainColor}`}
        />
      )}

      {/* Inner Image */}
      <motion.img
        variants={imageVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-10%' }}
        whileHover={shouldReduceMotion ? {} : { scale: 1.04 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        src={src}
        alt={alt}
        className={`w-full h-full object-cover filter contrast-[1.03] brightness-[0.98] transition-all duration-700 ${className}`}
      />
    </div>
  );
}

