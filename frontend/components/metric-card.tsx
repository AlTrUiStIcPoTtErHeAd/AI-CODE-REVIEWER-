'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import type { LucideIcon } from 'lucide-react'

interface MetricCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon?: LucideIcon
  trend?: {
    value: number
    isPositive: boolean
  }
  color?: 'cyan' | 'teal' | 'indigo' | 'violet' | 'emerald' | 'amber'
  className?: string
}

const colorStyles = {
  cyan: {
    border: 'border-cyan/20',
    glow: 'hover:shadow-[0_0_30px_rgba(34,211,238,0.15)]',
    iconBg: 'bg-cyan/10',
    iconColor: 'text-cyan',
    valueColor: 'text-cyan',
  },
  teal: {
    border: 'border-teal/20',
    glow: 'hover:shadow-[0_0_30px_rgba(20,184,166,0.15)]',
    iconBg: 'bg-teal/10',
    iconColor: 'text-teal',
    valueColor: 'text-teal',
  },
  indigo: {
    border: 'border-indigo/20',
    glow: 'hover:shadow-[0_0_30px_rgba(129,140,248,0.15)]',
    iconBg: 'bg-indigo/10',
    iconColor: 'text-indigo',
    valueColor: 'text-indigo',
  },
  violet: {
    border: 'border-violet/20',
    glow: 'hover:shadow-[0_0_30px_rgba(167,139,250,0.15)]',
    iconBg: 'bg-violet/10',
    iconColor: 'text-violet',
    valueColor: 'text-violet',
  },
  emerald: {
    border: 'border-emerald/20',
    glow: 'hover:shadow-[0_0_30px_rgba(52,211,153,0.15)]',
    iconBg: 'bg-emerald/10',
    iconColor: 'text-emerald',
    valueColor: 'text-emerald',
  },
  amber: {
    border: 'border-amber/20',
    glow: 'hover:shadow-[0_0_30px_rgba(251,191,36,0.15)]',
    iconBg: 'bg-amber/10',
    iconColor: 'text-amber',
    valueColor: 'text-amber',
  },
}

export function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  color = 'cyan',
  className,
}: MetricCardProps) {
  const styles = colorStyles[color]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02, y: -4 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'glass rounded-2xl p-6 transition-all duration-300',
        styles.border,
        styles.glow,
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-muted-foreground tracking-wide uppercase">
            {title}
          </p>
          <p className={cn('text-3xl font-bold mt-2 font-[family-name:var(--font-space-grotesk)]', styles.valueColor)}>
            {value}
          </p>
          {subtitle && (
            <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
          )}
          {trend && (
            <div className="flex items-center gap-1 mt-2">
              <span
                className={cn(
                  'text-sm font-medium',
                  trend.isPositive ? 'text-emerald' : 'text-destructive'
                )}
              >
                {trend.isPositive ? '+' : ''}{trend.value}%
              </span>
              <span className="text-xs text-muted-foreground">vs last month</span>
            </div>
          )}
        </div>
        {Icon && (
          <div className={cn('p-3 rounded-xl', styles.iconBg)}>
            <Icon className={cn('w-6 h-6', styles.iconColor)} />
          </div>
        )}
      </div>
    </motion.div>
  )
}
