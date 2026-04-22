'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface ScoreRingProps {
  score: number
  size?: 'sm' | 'md' | 'lg' | 'xl'
  strokeWidth?: number
  showLabel?: boolean
  label?: string
  color?: 'cyan' | 'teal' | 'indigo' | 'violet' | 'emerald' | 'amber' | 'auto'
  className?: string
}

const sizeMap = {
  sm: { width: 80, fontSize: 'text-lg' },
  md: { width: 120, fontSize: 'text-2xl' },
  lg: { width: 160, fontSize: 'text-3xl' },
  xl: { width: 200, fontSize: 'text-4xl' },
}

const colorMap = {
  cyan: '#22d3ee',
  teal: '#14b8a6',
  indigo: '#818cf8',
  violet: '#a78bfa',
  emerald: '#34d399',
  amber: '#fbbf24',
}

function getAutoColor(score: number): string {
  if (score >= 80) return colorMap.emerald
  if (score >= 60) return colorMap.cyan
  if (score >= 40) return colorMap.amber
  return '#ef4444'
}

export function ScoreRing({
  score,
  size = 'md',
  strokeWidth = 8,
  showLabel = true,
  label,
  color = 'auto',
  className,
}: ScoreRingProps) {
  const { width, fontSize } = sizeMap[size]
  const radius = (width - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const offset = circumference - (score / 100) * circumference
  const strokeColor = color === 'auto' ? getAutoColor(score) : colorMap[color]

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)}>
      <svg width={width} height={width} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={width / 2}
          cy={width / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-muted/30"
        />
        {/* Progress circle */}
        <motion.circle
          cx={width / 2}
          cy={width / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          style={{
            filter: `drop-shadow(0 0 8px ${strokeColor}50)`,
          }}
        />
      </svg>
      {showLabel && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.3 }}
            className={cn('font-bold font-[family-name:var(--font-space-grotesk)]', fontSize)}
            style={{ color: strokeColor }}
          >
            {score}
          </motion.span>
          {label && (
            <span className="text-xs text-muted-foreground mt-1">{label}</span>
          )}
        </div>
      )}
    </div>
  )
}
