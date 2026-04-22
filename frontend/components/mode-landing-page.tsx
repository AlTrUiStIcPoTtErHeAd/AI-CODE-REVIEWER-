'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { ArrowRight, Play, Sparkles, TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { AnimatedButton } from '@/components/animated-button'
import { ScoreRing } from '@/components/score-ring'
import { MetricCard } from '@/components/metric-card'
import { GlowingOrb } from '@/components/glowing-orb'
import { getModeConfig, type ReviewMode } from '@/lib/mode-config'
import { cn } from '@/lib/utils'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts'

interface ModeLandingPageProps {
  mode: ReviewMode
}

// Mode-specific radar data
const getModeRadarData = (mode: ReviewMode) => {
  const baseData = {
    student: [
      { metric: 'Syntax', value: 85, fullMark: 100 },
      { metric: 'Readability', value: 90, fullMark: 100 },
      { metric: 'Structure', value: 78, fullMark: 100 },
      { metric: 'Best Practices', value: 72, fullMark: 100 },
      { metric: 'Learning', value: 95, fullMark: 100 },
    ],
    interview: [
      { metric: 'Time Complexity', value: 82, fullMark: 100 },
      { metric: 'Space Complexity', value: 88, fullMark: 100 },
      { metric: 'Edge Cases', value: 75, fullMark: 100 },
      { metric: 'Code Quality', value: 90, fullMark: 100 },
      { metric: 'DSA Knowledge', value: 85, fullMark: 100 },
    ],
    production: [
      { metric: 'Scalability', value: 91, fullMark: 100 },
      { metric: 'Reliability', value: 88, fullMark: 100 },
      { metric: 'Maintainability', value: 85, fullMark: 100 },
      { metric: 'Security', value: 94, fullMark: 100 },
      { metric: 'Performance', value: 87, fullMark: 100 },
    ],
    startup: [
      { metric: 'MVP Ready', value: 89, fullMark: 100 },
      { metric: 'Ship Speed', value: 94, fullMark: 100 },
      { metric: 'Simplicity', value: 82, fullMark: 100 },
      { metric: 'Practicality', value: 91, fullMark: 100 },
      { metric: 'Tech Debt', value: 76, fullMark: 100 },
    ],
    enterprise: [
      { metric: 'Compliance', value: 97, fullMark: 100 },
      { metric: 'Security', value: 95, fullMark: 100 },
      { metric: 'Governance', value: 92, fullMark: 100 },
      { metric: 'Documentation', value: 88, fullMark: 100 },
      { metric: 'Audit Ready', value: 94, fullMark: 100 },
    ],
  }
  return baseData[mode]
}

// Mode-specific trend data
const getModeTrendData = (mode: ReviewMode) => {
  const base = [
    { month: 'Jan', score: 72 },
    { month: 'Feb', score: 75 },
    { month: 'Mar', score: 78 },
    { month: 'Apr', score: 82 },
    { month: 'May', score: 85 },
    { month: 'Jun', score: 88 },
  ]
  return base.map(item => ({
    ...item,
    score: item.score + Math.floor(Math.random() * 5 - 2)
  }))
}

// Mode-specific quick stats
const getModeQuickStats = (mode: ReviewMode) => {
  const stats = {
    student: { reviews: 156, improved: 42, streak: 7 },
    interview: { reviews: 89, passed: 34, score: 85 },
    production: { reviews: 234, deployed: 198, uptime: 99.9 },
    startup: { reviews: 67, shipped: 45, mvpReady: 12 },
    enterprise: { reviews: 456, compliant: 442, audits: 8 },
  }
  return stats[mode]
}

// Mode-specific testimonial
const getModeTestimonial = (mode: ReviewMode) => {
  const testimonials = {
    student: {
      quote: "CodeSage helped me understand why my code wasn't working. The explanations are perfect for beginners!",
      author: "Alex Chen",
      role: "CS Student, Stanford",
      avatar: "https://i.pravatar.cc/100?img=1",
    },
    interview: {
      quote: "Landed my dream job at Google! The DSA analysis helped me optimize my solutions before interviews.",
      author: "Sarah Park",
      role: "Software Engineer, Google",
      avatar: "https://i.pravatar.cc/100?img=2",
    },
    production: {
      quote: "Reduced our production incidents by 60%. The scalability analysis is incredibly thorough.",
      author: "Mike Johnson",
      role: "Tech Lead, Stripe",
      avatar: "https://i.pravatar.cc/100?img=3",
    },
    startup: {
      quote: "Shipped 3x faster without sacrificing quality. Perfect for moving fast without breaking things.",
      author: "Emily Rodriguez",
      role: "CTO, TechStartup",
      avatar: "https://i.pravatar.cc/100?img=4",
    },
    enterprise: {
      quote: "Passed SOC2 audit on the first try. The compliance checks saved us months of work.",
      author: "David Kim",
      role: "VP Engineering, Fortune 500",
      avatar: "https://i.pravatar.cc/100?img=5",
    },
  }
  return testimonials[mode]
}

export function ModeLandingPage({ mode }: ModeLandingPageProps) {
  const config = getModeConfig(mode)
  const radarData = getModeRadarData(mode)
  const trendData = getModeTrendData(mode)
  const quickStats = getModeQuickStats(mode)
  const testimonial = getModeTestimonial(mode)
  
  const Icon = config.icon

  // Get the color for charts based on mode
  const getChartColor = () => {
    const colors = {
      student: '#06b6d4',
      interview: '#8b5cf6',
      production: '#3b82f6',
      startup: '#f59e0b',
      enterprise: '#10b981',
    }
    return colors[mode]
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl p-8 lg:p-12"
        style={{
          background: `linear-gradient(135deg, ${config.chartColors[0]}10, ${config.chartColors[1]}05, transparent)`,
        }}
      >
        {/* Glowing orbs */}
        <GlowingOrb 
          color={config.accentColor as 'cyan' | 'violet' | 'emerald' | 'amber' | 'indigo'} 
          size="xl" 
          className="absolute -top-20 -right-20 opacity-20" 
        />
        <GlowingOrb 
          color={config.accentColor as 'cyan' | 'violet' | 'emerald' | 'amber' | 'indigo'} 
          size="lg" 
          className="absolute -bottom-10 -left-10 opacity-10" 
        />
        
        <div className="relative z-10 grid lg:grid-cols-2 gap-8 items-center">
          <div>
            {/* Mode Badge */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className={cn(
                'inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6',
                `bg-gradient-to-r ${config.bgGradient} border ${config.borderColor}`
              )}
            >
              <Icon className={cn('w-4 h-4', config.textColor)} />
              <span className={cn('text-sm font-medium', config.textColor)}>
                {config.title}
              </span>
            </motion.div>

            {/* Hero Title */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-3xl lg:text-4xl xl:text-5xl font-bold mb-4 font-[family-name:var(--font-space-grotesk)] leading-tight"
            >
              {config.heroTitle}
            </motion.h1>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-lg text-muted-foreground mb-8 max-w-xl"
            >
              {config.heroDescription}
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-wrap gap-4"
            >
              <Link href={config.primaryCTAHref}>
                <AnimatedButton size="lg" glow className="group">
                  {config.primaryCTA}
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </AnimatedButton>
              </Link>
              <Link href={config.secondaryCTAHref}>
                <AnimatedButton variant="outline" size="lg">
                  <Play className="w-5 h-5" />
                  {config.secondaryCTA}
                </AnimatedButton>
              </Link>
            </motion.div>
          </div>

          {/* Preview Card */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="hidden lg:block"
          >
            <div className="glass rounded-2xl p-6 border border-border/50">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Icon className={cn('w-5 h-5', config.textColor)} />
                  <span className="font-medium">Quick Analysis</span>
                </div>
                <span className={cn('px-2 py-1 rounded-full text-xs font-medium', config.iconBg, config.textColor)}>
                  Ready
                </span>
              </div>
              
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="hsl(var(--border))" />
                    <PolarAngleAxis 
                      dataKey="metric" 
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} 
                    />
                    <PolarRadiusAxis 
                      angle={30} 
                      domain={[0, 100]} 
                      tick={false}
                    />
                    <Radar
                      name="Score"
                      dataKey="value"
                      stroke={getChartColor()}
                      fill={getChartColor()}
                      fillOpacity={0.3}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Widgets Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {config.widgets.slice(0, 6).map((widget, index) => (
          <motion.div
            key={widget.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * index }}
            className="glass rounded-xl p-5 border border-border/50 hover:border-border transition-colors"
          >
            <div className="flex items-start justify-between mb-3">
              <p className="text-sm text-muted-foreground">{widget.title}</p>
              {widget.changeType && (
                <span className={cn(
                  'px-2 py-0.5 rounded-full text-xs font-medium',
                  widget.changeType === 'positive' && 'bg-emerald/10 text-emerald',
                  widget.changeType === 'negative' && 'bg-destructive/10 text-destructive',
                  widget.changeType === 'neutral' && 'bg-muted text-muted-foreground',
                )}>
                  {widget.change}
                </span>
              )}
            </div>
            <p className={cn('text-2xl font-bold', config.textColor)}>
              {widget.value}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quality Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass rounded-2xl p-6 border border-border/50"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold font-[family-name:var(--font-space-grotesk)]">
              Progress Over Time
            </h3>
            <TrendingUp className={cn('w-5 h-5', config.textColor)} />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id={`gradient-${mode}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={getChartColor()} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={getChartColor()} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="month" 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                />
                <YAxis 
                  domain={[60, 100]}
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke={getChartColor()}
                  fill={`url(#gradient-${mode})`}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Testimonial Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass rounded-2xl p-6 border border-border/50 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className={cn('w-5 h-5', config.textColor)} />
              <h3 className="text-lg font-semibold font-[family-name:var(--font-space-grotesk)]">
                Success Story
              </h3>
            </div>
            <blockquote className="text-lg text-muted-foreground mb-6 italic">
              &ldquo;{testimonial.quote}&rdquo;
            </blockquote>
          </div>
          <div className="flex items-center gap-4">
            <img
              src={testimonial.avatar}
              alt={testimonial.author}
              className="w-12 h-12 rounded-full border-2 border-border"
            />
            <div>
              <p className="font-semibold">{testimonial.author}</p>
              <p className="text-sm text-muted-foreground">{testimonial.role}</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Quick Start Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className={cn(
          'rounded-2xl p-8 text-center',
          `bg-gradient-to-r ${config.bgGradient} border ${config.borderColor}`
        )}
      >
        <Icon className={cn('w-12 h-12 mx-auto mb-4', config.textColor)} />
        <h3 className="text-2xl font-bold mb-2 font-[family-name:var(--font-space-grotesk)]">
          Ready to Start?
        </h3>
        <p className="text-muted-foreground mb-6 max-w-md mx-auto">
          {config.emptyStateDescription}
        </p>
        <div className="flex justify-center gap-4">
          <Link href="/dashboard/review">
            <AnimatedButton glow>
              <Play className="w-4 h-4" />
              Start Review
            </AnimatedButton>
          </Link>
          <Link href="/dashboard">
            <AnimatedButton variant="outline">
              View Dashboard
            </AnimatedButton>
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
