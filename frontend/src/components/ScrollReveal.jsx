import React from 'react';
import { useScrollAnimation } from '../hooks/useScrollAnimation';

export default function ScrollReveal({ children, className = '' }) {
  const [ref, visible] = useScrollAnimation();
  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-[40px]'} ${className}`}
      style={{ transitionProperty: 'opacity, transform' }}
    >
      {children}
    </div>
  );
}
