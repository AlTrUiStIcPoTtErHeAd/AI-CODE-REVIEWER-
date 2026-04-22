'use client'

import { motion } from 'framer-motion'
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  Download,
  Filter,
} from 'lucide-react'
import { MetricCard } from '@/components/metric-card'
import { AnimatedButton } from '@/components/animated-button'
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
  PieChart,
  Pie,
  Cell,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts'
import { useAnalyticsTrendsQuery, useDashboardAnalyticsQuery } from '@/src/hooks/api/useAnalytics'
import { useReviewHistoryQuery } from '@/src/hooks/api/useReviews'

const COLORS = ['#22d3ee', '#14b8a6', '#818cf8', '#a78bfa', '#34d399']

export default function AnalyticsPage() {
  const dashboardQuery = useDashboardAnalyticsQuery()
  const trendsQuery = useAnalyticsTrendsQuery('monthly')
  const historyQuery = useReviewHistoryQuery()
  const stats = dashboardQuery.data
  const trends = trendsQuery.data ?? []
  const history = historyQuery.data ?? []
  const reviewsOverTime = trends.map((trend) => ({
    date: trend.date,
    reviews: trend.count,
    issues: Math.round((100 - trend.averageScore) / 10),
  }))
  const radarData = [
    { metric: 'Security', value: Math.round(stats?.averageSecurityScore ?? 0) },
    { metric: 'Performance', value: Math.round(stats?.averageQualityScore ?? 0) },
    { metric: 'Maintainability', value: Math.round(stats?.averageQualityScore ?? 0) },
    { metric: 'Readability', value: Math.round(stats?.averageQualityScore ?? 0) },
    { metric: 'AI', value: 100 - Math.round(stats?.averageAIDependencyScore ?? 0) },
  ]
  const teamPerformance = history.slice(0, 4).map((item, index) => ({
    member: item.repository?.name ?? `Member ${index + 1}`,
    reviews: 1,
    avgScore: Math.round(item.overallScore),
  }))

  if (dashboardQuery.isLoading || trendsQuery.isLoading) {
    return <div className="h-64 rounded-2xl bg-muted/30 animate-pulse" />
  }

  if (dashboardQuery.isError || trendsQuery.isError) {
    return (
      <div className="glass rounded-2xl p-8 border border-border/50 text-center">
        <p className="font-medium mb-2">Failed to load analytics</p>
        <button
          onClick={() => {
            dashboardQuery.refetch()
            trendsQuery.refetch()
          }}
          className="px-4 py-2 rounded-xl bg-cyan/20 text-cyan text-sm"
        >
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold font-[family-name:var(--font-space-grotesk)]">
            Analytics
          </h1>
          <p className="text-muted-foreground mt-1">
            Detailed insights into your code quality and team performance
          </p>
        </div>
        <div className="flex items-center gap-2">
          <AnimatedButton variant="outline" size="sm">
            <Calendar className="w-4 h-4" />
            Last 30 days
          </AnimatedButton>
          <AnimatedButton variant="outline" size="sm">
            <Filter className="w-4 h-4" />
            Filter
          </AnimatedButton>
          <AnimatedButton variant="outline" size="sm">
            <Download className="w-4 h-4" />
            Export
          </AnimatedButton>
        </div>
      </motion.div>

      {/* Overview Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Reviews"
          value={(stats?.totalReviews ?? 0).toLocaleString()}
          icon={TrendingUp}
          color="cyan"
          trend={{ value: 12, isPositive: true }}
        />
        <MetricCard
          title="Issues Resolved"
          value={(stats?.totalIssuesFound ?? 0).toLocaleString()}
          icon={TrendingUp}
          color="emerald"
          trend={{ value: 8, isPositive: true }}
        />
        <MetricCard
          title="Avg Review Time"
          value="N/A"
          icon={TrendingDown}
          color="violet"
          trend={{ value: 15, isPositive: true }}
        />
        <MetricCard
          title="Code Quality"
          value={`${Math.round(stats?.averageQualityScore ?? 0)}%`}
          icon={TrendingUp}
          color="amber"
          trend={{ value: 3, isPositive: true }}
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Reviews Over Time */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-2xl p-6 border border-border/50"
        >
          <h3 className="text-lg font-semibold mb-4 font-[family-name:var(--font-space-grotesk)]">
            Reviews & Issues Over Time
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={reviewsOverTime}>
                <defs>
                  <linearGradient id="reviewsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="issuesGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                />
                <YAxis 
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
                <Legend />
                <Area
                  type="monotone"
                  dataKey="reviews"
                  stroke="#22d3ee"
                  fill="url(#reviewsGradient)"
                  strokeWidth={2}
                  name="Reviews"
                />
                <Area
                  type="monotone"
                  dataKey="issues"
                  stroke="#ef4444"
                  fill="url(#issuesGradient)"
                  strokeWidth={2}
                  name="Issues"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Security Trends */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-2xl p-6 border border-border/50"
        >
          <h3 className="text-lg font-semibold mb-4 font-[family-name:var(--font-space-grotesk)]">
            Security Vulnerability Trends
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={trends.map((trend) => ({
                  week: trend.date,
                  critical: Math.max(0, Math.round((100 - trend.averageScore) / 8)),
                  high: Math.max(0, Math.round((100 - trend.averageScore) / 10)),
                  medium: Math.max(0, Math.round((100 - trend.averageScore) / 12)),
                  low: Math.max(0, Math.round((100 - trend.averageScore) / 14)),
                }))}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="week" 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                />
                <YAxis 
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
                <Legend />
                <Bar dataKey="critical" stackId="a" fill="#ef4444" name="Critical" radius={[0, 0, 0, 0]} />
                <Bar dataKey="high" stackId="a" fill="#f97316" name="High" />
                <Bar dataKey="medium" stackId="a" fill="#fbbf24" name="Medium" />
                <Bar dataKey="low" stackId="a" fill="#22d3ee" name="Low" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Language Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass rounded-2xl p-6 border border-border/50"
        >
          <h3 className="text-lg font-semibold mb-4 font-[family-name:var(--font-space-grotesk)]">
            Language Distribution
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[{ language: 'TypeScript', percentage: 100 }]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="percentage"
                  nameKey="language"
                >
                  {[{ language: 'TypeScript', percentage: 100 }].map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-3 mt-4">
            {[{ language: 'TypeScript', percentage: 100 }].map((item, index) => (
              <div key={item.language} className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="text-sm text-muted-foreground">
                  {item.language} ({item.percentage}%)
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Quality Radar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass rounded-2xl p-6 border border-border/50"
        >
          <h3 className="text-lg font-semibold mb-4 font-[family-name:var(--font-space-grotesk)]">
            Quality Breakdown
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis 
                  dataKey="metric" 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} 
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

        {/* Team Performance */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass rounded-2xl p-6 border border-border/50"
        >
          <h3 className="text-lg font-semibold mb-4 font-[family-name:var(--font-space-grotesk)]">
            Team Performance
          </h3>
          <div className="space-y-4">
            {teamPerformance.map((member, index) => (
              <div key={member.member} className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan to-teal flex items-center justify-center text-background font-bold">
                  {member.member[0]}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">{member.member}</span>
                    <span className="text-sm text-muted-foreground">{member.reviews} reviews</span>
                  </div>
                  <div className="h-2 bg-muted/50 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${member.avgScore}%` }}
                      transition={{ delay: 0.5 + index * 0.1, duration: 0.5 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                  </div>
                </div>
                <span className="text-sm font-semibold text-cyan">{member.avgScore}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
