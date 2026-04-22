'use client'

import { motion } from 'framer-motion'

interface GlowingOrbProps {
  color?: 'cyan' | 'teal' | 'indigo' | 'violet' | 'emerald' | 'amber'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
  animate?: boolean
}

const colorMap = {
  cyan: 'bg-cyan/30',
  teal: 'bg-teal/30',
  indigo: 'bg-indigo/30',
  violet: 'bg-violet/30',
  emerald: 'bg-emerald/30',
  amber: 'bg-amber/30',
}

const glowMap = {
  cyan: 'shadow-[0_0_100px_50px_rgba(34,211,238,0.3)]',
  teal: 'shadow-[0_0_100px_50px_rgba(20,184,166,0.3)]',
  indigo: 'shadow-[0_0_100px_50px_rgba(129,140,248,0.3)]',
  violet: 'shadow-[0_0_100px_50px_rgba(167,139,250,0.3)]',
  emerald: 'shadow-[0_0_100px_50px_rgba(52,211,153,0.3)]',
  amber: 'shadow-[0_0_100px_50px_rgba(251,191,36,0.3)]',
}

const sizeMap = {
  sm: 'w-32 h-32',
  md: 'w-48 h-48',
  lg: 'w-64 h-64',
  xl: 'w-96 h-96',
}

export function GlowingOrb({ 
  color = 'cyan', 
  size = 'md', 
  className = '',
  animate = true 
}: GlowingOrbProps) {
  return (
    <motion.div
      className={`
        rounded-full blur-3xl
        ${colorMap[color]}
        ${glowMap[color]}
        ${sizeMap[size]}
        ${className}
      `}
      initial={animate ? { scale: 0.8, opacity: 0.3 } : undefined}
      animate={animate ? {
        scale: [0.8, 1.1, 0.9, 1],
        opacity: [0.3, 0.5, 0.4, 0.3],
      } : undefined}
      transition={animate ? {
        duration: 8,
        repeat: Infinity,
        ease: 'easeInOut',
      } : undefined}
    />
  )
}
