import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function DecorativeLine({
  width = 'w-12 md:w-16',
  align = 'left', // left, center, right
  className = '',
  delay = 0.2
}) {
  const shouldReduceMotion = useReducedMotion();

  const alignmentClasses = {
    left: 'origin-left mr-auto',
    center: 'origin-center mx-auto',
    right: 'origin-right ml-auto'
  };

  const origin = alignmentClasses[align] || alignmentClasses.left;

  return (
    <div className={`overflow-hidden my-3 md:my-4 ${className}`}>
      <motion.div
        initial={{ scaleX: shouldReduceMotion ? 1 : 0, opacity: shouldReduceMotion ? 1 : 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, margin: '-5%' }}
        transition={{
          duration: shouldReduceMotion ? 0.15 : 0.85,
          delay: shouldReduceMotion ? 0 : delay,
          ease: [0.16, 1, 0.3, 1]
        }}
        className={`h-[1.5px] bg-gradient-to-r from-gold-muted via-gold to-gold-light gold-line-animated ${width} ${origin}`}
      />
    </div>
  );
}
