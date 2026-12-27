import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function TextReveal({ text, delay = 0, className = '' }) {
  const shouldReduceMotion = useReducedMotion();
  const words = text ? text.split(' ') : [];

  if (shouldReduceMotion) {
    return <span className={`inline-flex flex-wrap ${className}`}>{text}</span>;
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.04,
        delayChildren: delay,
      },
    },
  };

  const wordVariants = {
    hidden: {
      y: '100%',
      opacity: 0,
    },
    visible: {
      y: '0%',
      opacity: 1,
      transition: { ease: [0.16, 1, 0.3, 1], duration: 0.7 },
    },
  };

  return (
    <motion.span
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-8%' }}
      className={`inline-flex flex-wrap ${className}`}
    >
      {words.map((word, index) => (
        <span key={index} className="relative overflow-hidden mr-2 md:mr-3 inline-block py-0.5">
          <motion.span
            variants={wordVariants}
            className="inline-block"
          >
            {word}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

