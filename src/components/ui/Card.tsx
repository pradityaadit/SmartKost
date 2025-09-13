import React from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, className = '', hover = true }) => {
  return (
    <motion.div
      whileHover={hover ? { scale: 1.02, y: -5 } : undefined}
      className={`bg-white bg-opacity-80 backdrop-blur-lg rounded-2xl shadow-xl border border-white/20 p-6 transition-all duration-300 ${className}`}
    >
      {children}
    </motion.div>
  );
};