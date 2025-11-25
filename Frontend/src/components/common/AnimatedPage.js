import React from 'react';
import { motion } from 'framer-motion';

const animations = {
  initial: { 
    opacity: 0, 
    scale: 0.95, 
    filter: 'blur(10px)' 
  },
  animate: { 
    opacity: 1, 
    scale: 1, 
    filter: 'blur(0px)' 
  },
  exit: { 
    opacity: 0, 
    scale: 1.05,
    filter: 'blur(10px)' 
  }
};

const AnimatedPage = ({ children }) => {
  return (
    <motion.div
      variants={animations}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} 
      style={{ width: '100%' }}
    >
      {children}
    </motion.div>
  );
};

export default AnimatedPage;