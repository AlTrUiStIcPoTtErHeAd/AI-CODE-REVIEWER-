'use client'

import { motion } from 'framer-motion'
import {
  Shield,
  Gauge,
  BookOpen,
  Zap,
  Brain,
  TrendingUp,
  AlertTriangle,
  GitPullRequest,
  FolderGit2,
  ArrowUpRight,
} from 'lucide-react'
import { MetricCard } from '@/components/metric-card'
import { ScoreRing } from '@/components/score-ring'
import { useAppStore, reviewModeConfig } from '@/stores/app-store'
import { cn } from '@/lib/utils'
import Link from 'next/link'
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
  BarChart,
  Bar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts'
import { useDashboardAnalyticsQuery, useAnalyticsTrendsQuery } from '@/src/hooks/api/useAnalytics'
import { useRepositoriesQuery } from '@/src/hooks/api/useRepositories'
import { useReviewHistoryQuery } from '@/src/hooks/api/useReviews'

export default function DashboardPage() {
  const { reviewMode, setNewReviewModalOpen } = useAppStore()
  const modeConfig = reviewModeConfig[reviewMode]
  const dashboardQuery = useDashboardAnalyticsQuery()
  const trendsQuery = useAnalyticsTrendsQuery('monthly')
  const repositoriesQuery = useRepositoriesQuery()
  const reviewsQuery = useReviewHistoryQuery()
  const stats = dashboardQuery.data
  const repositories = repositoriesQuery.data ?? []
  const reviews = reviewsQuery.data ?? []
  const recentPrReviews = reviews.filter((r) => r.repository?.name).slice(0, 3)

  const chartData = (trendsQuery.data ?? []).map((item) => ({
    month: item.date.slice(5),
    score: Math.round(item.averageScore || 0),
    count: item.count,
  }))

  const radarData = [
    { metric: 'Security', value: Math.round(stats?.averageSecurityScore ?? 0), fullMark: 100 },
    { metric: 'Performance', value: Math.round(stats?.averageQualityScore ?? 0), fullMark: 100 },
    { metric: 'Maintainability', value: Math.round(stats?.averageQualityScore ?? 0), fullMark: 100 },
    { metric: 'Readability', value: Math.round(stats?.averageQualityScore ?? 0), fullMark: 100 },
    { metric: 'AI Dependency', value: 100 - Math.round(stats?.averageAIDependencyScore ?? 0), fullMark: 100 },
  ]

  if (dashboardQuery.isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-48 rounded-xl bg-muted/40 animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-72 rounded-2xl bg-muted/30 animate-pulse" />
          <div className="h-72 lg:col-span-2 rounded-2xl bg-muted/30 animate-pulse" />
        </div>
      </div>
    )
  }

  if (dashboardQuery.isError) {
    return (
      <div className="glass rounded-2xl p-8 border border-border/50 text-center">
        <p className="font-medium mb-2">Failed to load dashboard metrics</p>
        <button
          onClick={() => dashboardQuery.refetch()}
          className="px-4 py-2 rounded-xl bg-cyan/20 text-cyan text-sm"
        >
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold font-[family-name:var(--font-space-grotesk)]">
            Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Welcome back! Here is your code health overview.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className={cn(
            'px-4 py-2 rounded-xl text-sm font-medium',
            `bg-gradient-to-r ${modeConfig.bgGradient} ${modeConfig.color}`
          )}>
            {modeConfig.name} Mode
          </div>
          <button
            onClick={() => setNewReviewModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan to-teal text-background font-medium hover:opacity-90 transition-opacity"
          >
            New Review
          </button>
        </div>
      </motion.div>

      {/* Score Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Overall Score Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-1 glass rounded-2xl p-6 border border-border/50"
        >
          <h3 className="text-lg font-semibold mb-6 font-[family-name:var(--font-space-grotesk)]">
            Overall Code Quality
          </h3>
          <div className="flex justify-center">
            <ScoreRing score={Math.round(stats?.averageQualityScore ?? 0)} size="xl" label="Score" />
          </div>
          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="text-center p-3 rounded-xl bg-muted/30">
              <p className="text-2xl font-bold text-cyan">{stats?.totalReviews ?? 0}</p>
              <p className="text-xs text-muted-foreground">Total Reviews</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-muted/30">
              <p className="text-2xl font-bold text-emerald">{stats?.totalIssuesFound ?? 0}</p>
              <p className="text-xs text-muted-foreground">Issues Found</p>
            </div>
          </div>
        </motion.div>

        {/* Radar Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 glass rounded-2xl p-6 border border-border/50"
        >
          <h3 className="text-lg font-semibold mb-4 font-[family-name:var(--font-space-grotesk)]">
            Quality Metrics
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis 
                  dataKey="metric" 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} 
                />
                <PolarRadiusAxis 
                  angle={30} 
                  domain={[0, 100]} 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                />
                <Radar
                  name="Score"
                  dataKey="value"
                  stroke="#22d3ee"
                  fill="#22d3ee"
                  fillOpacity={0.3}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <MetricCard
          title="Security"
          value={Math.round(stats?.averageSecurityScore ?? 0)}
          subtitle="Score"
          icon={Shield}
          color="emerald"
          trend={{ value: 5, isPositive: true }}
        />
        <MetricCard
          title="Maintainability"
          value={Math.round(stats?.averageQualityScore ?? 0)}
          subtitle="Score"
          icon={Gauge}
          color="cyan"
          trend={{ value: 3, isPositive: true }}
        />
        <MetricCard
          title="Readability"
          value={Math.round(stats?.averageQualityScore ?? 0)}
          subtitle="Score"
          icon={BookOpen}
          color="violet"
          trend={{ value: 2, isPositive: true }}
        />
        <MetricCard
          title="Performance"
          value={Math.round(stats?.averageQualityScore ?? 0)}
          subtitle="Score"
          icon={Zap}
          color="amber"
          trend={{ value: 1, isPositive: false }}
        />
        <MetricCard
          title="AI Dependency"
          value={`${Math.round(stats?.averageAIDependencyScore ?? 0)}%`}
          subtitle="of code"
          icon={Brain}
          color="indigo"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quality Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass rounded-2xl p-6 border border-border/50"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold font-[family-name:var(--font-space-grotesk)]">
              Quality Trend
            </h3>
            <TrendingUp className="w-5 h-5 text-emerald" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="month" 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                />
                <YAxis 
                  domain={[0, 100]}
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
                  stroke="#22d3ee"
                  fill="url(#scoreGradient)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Issues by Category */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass rounded-2xl p-6 border border-border/50"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold font-[family-name:var(--font-space-grotesk)]">
              Issues by Category
            </h3>
            <AlertTriangle className="w-5 h-5 text-amber" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                  { category: 'Security', count: Math.round(stats?.averageSecurityScore ?? 0) },
                  { category: 'Quality', count: Math.round(stats?.averageQualityScore ?? 0) },
                  { category: 'AI', count: Math.round(stats?.averageAIDependencyScore ?? 0) },
                ]}
                layout="vertical"
              >
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                <XAxis 
                  type="number"
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                />
                <YAxis 
                  type="category"
                  dataKey="category"
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  width={80}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Bar 
                  dataKey="count" 
                  fill="#22d3ee"
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Recent Activity Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Repositories */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass rounded-2xl p-6 border border-border/50"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold font-[family-name:var(--font-space-grotesk)]">
              Repositories
            </h3>
            <Link 
              href="/dashboard/repositories"
              className="text-sm text-cyan hover:text-cyan/80 flex items-center gap-1"
            >
              View all <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-3">
            {repositories.slice(0, 4).map((repo) => (
              <div
                key={repo.id}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                    <FolderGit2 className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-medium">{repo.name}</p>
                    <p className="text-xs text-muted-foreground">{repo.mainLanguage ?? 'Unknown'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <ScoreRing score={Math.round(stats?.averageQualityScore ?? 0)} size="sm" />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Recent Pull Requests */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass rounded-2xl p-6 border border-border/50"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold font-[family-name:var(--font-space-grotesk)]">
              Pull Requests
            </h3>
            <Link 
              href="/dashboard/pull-requests"
              className="text-sm text-cyan hover:text-cyan/80 flex items-center gap-1"
            >
              View all <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-3">
            {recentPrReviews.map((pr) => (
              <div
                key={pr.id}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={cn(
                    'w-10 h-10 rounded-lg flex items-center justify-center',
                    pr.status === 'COMPLETED' && 'bg-emerald/20',
                    pr.status === 'PROCESSING' && 'bg-amber/20',
                    pr.status === 'FAILED' && 'bg-destructive/20',
                  )}>
                    <GitPullRequest className={cn(
                      'w-5 h-5',
                      pr.status === 'COMPLETED' && 'text-emerald',
                      pr.status === 'PROCESSING' && 'text-amber',
                      pr.status === 'FAILED' && 'text-destructive',
                    )} />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{pr.repository?.name ?? 'Review'}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(pr.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <ScoreRing score={Math.round(pr.overallScore)} size="sm" />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
