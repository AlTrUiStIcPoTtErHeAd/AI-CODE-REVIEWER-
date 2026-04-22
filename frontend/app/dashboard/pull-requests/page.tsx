'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  GitPullRequest,
  Search,
  Filter,
  GitMerge,
  GitCommit,
  MessageSquare,
  Clock,
  Check,
  X,
  AlertCircle,
  ArrowRight,
  ExternalLink,
  RefreshCw,
  Plus,
} from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { ScoreRing } from '@/components/score-ring'
import { AnimatedButton } from '@/components/animated-button'
import { cn } from '@/lib/utils'
import { useReviewHistoryQuery } from '@/src/hooks/api/useReviews'

const statusConfig = {
  open: { label: 'Open', color: 'emerald', icon: GitPullRequest },
  review: { label: 'In Review', color: 'amber', icon: MessageSquare },
  changes_requested: { label: 'Changes Requested', color: 'destructive', icon: AlertCircle },
  approved: { label: 'Approved', color: 'cyan', icon: Check },
  merged: { label: 'Merged', color: 'violet', icon: GitMerge },
  closed: { label: 'Closed', color: 'muted-foreground', icon: X },
}

export default function PullRequestsPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [isLoading, setIsLoading] = useState(false)
  const historyQuery = useReviewHistoryQuery()
  // TODO: backend missing GET /github/pull-requests/:repoId. Using review history as adapter.
  const pullRequests = (historyQuery.data ?? []).map((item, index) => ({
    id: item.id,
    number: index + 1,
    title: item.repository?.name ? `Review for ${item.repository.name}` : `Review ${item.id}`,
    author: 'CodeSage',
    authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=codesage',
    repository: item.repository?.name ?? 'Repository',
    status:
      item.status === 'COMPLETED' ? 'approved' : item.status === 'FAILED' ? 'changes_requested' : 'review',
    reviewScore: Math.round(item.overallScore),
    securityAlerts: 0,
    changedFiles: 1,
    additions: 0,
    deletions: 0,
    createdAt: new Date(item.createdAt).toLocaleString(),
    labels: [item.mode.toLowerCase()],
  }))

  if (historyQuery.isLoading) {
    return <div className="h-64 rounded-2xl bg-muted/30 animate-pulse" />
  }

  if (historyQuery.isError) {
    return (
      <div className="glass rounded-2xl p-8 border border-border/50 text-center">
        <p className="font-medium mb-2">Failed to load pull request data</p>
        <button
          onClick={() => historyQuery.refetch()}
          className="px-4 py-2 rounded-xl bg-cyan/20 text-cyan text-sm"
        >
          Retry
        </button>
      </div>
    )
  }

  const handleRefresh = async () => {
    setIsLoading(true)
    await new Promise(resolve => setTimeout(resolve, 1500))
    setIsLoading(false)
  }

  const filteredPRs = pullRequests.filter(pr => {
    const matchesSearch = pr.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pr.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pr.repository.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || pr.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold font-[family-name:var(--font-space-grotesk)]">
            Pull Requests
          </h1>
          <p className="text-muted-foreground">
            Review and analyze pull requests from your connected repositories
          </p>
        </div>
        <div className="flex items-center gap-2">
          <AnimatedButton variant="outline" size="sm" onClick={handleRefresh} disabled={isLoading}>
            <RefreshCw className={cn('w-4 h-4', isLoading && 'animate-spin')} />
            Sync
          </AnimatedButton>
          <AnimatedButton size="sm" glow>
            <Plus className="w-4 h-4" />
            Review PR
          </AnimatedButton>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-wrap items-center gap-4"
      >
        {/* Search */}
        <div className="flex-1 min-w-[250px] relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search pull requests..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-card border border-border/50 focus:border-cyan/50 focus:outline-none text-sm"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-card border border-border/50 text-sm"
          >
            <option value="all">All Status</option>
            <option value="open">Open</option>
            <option value="review">In Review</option>
            <option value="changes_requested">Changes Requested</option>
            <option value="approved">Approved</option>
            <option value="merged">Merged</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        <div className="p-4 rounded-xl glass border border-border/50">
          <p className="text-2xl font-bold text-emerald">
            {pullRequests.filter(pr => pr.status === 'open').length}
          </p>
          <p className="text-sm text-muted-foreground">Open PRs</p>
        </div>
        <div className="p-4 rounded-xl glass border border-border/50">
          <p className="text-2xl font-bold text-amber">
            {pullRequests.filter(pr => pr.status === 'review').length}
          </p>
          <p className="text-sm text-muted-foreground">In Review</p>
        </div>
        <div className="p-4 rounded-xl glass border border-border/50">
          <p className="text-2xl font-bold text-destructive">
            {pullRequests.filter(pr => pr.status === 'changes_requested').length}
          </p>
          <p className="text-sm text-muted-foreground">Changes Requested</p>
        </div>
        <div className="p-4 rounded-xl glass border border-border/50">
          <p className="text-2xl font-bold text-cyan">
            {pullRequests.length > 0
              ? Math.round(pullRequests.reduce((acc, pr) => acc + pr.reviewScore, 0) / pullRequests.length)
              : 0}
          </p>
          <p className="text-sm text-muted-foreground">Avg Score</p>
        </div>
      </motion.div>

      {/* PR List */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="space-y-3"
      >
        {filteredPRs.length === 0 ? (
          <div className="p-12 rounded-xl glass border border-border/50 text-center">
            <GitPullRequest className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="font-medium mb-1">No pull requests found</p>
            <p className="text-sm text-muted-foreground mb-4">
              Try adjusting your filters or connect a repository
            </p>
            <Link href="/dashboard/repositories">
              <AnimatedButton size="sm">
                Connect Repository
              </AnimatedButton>
            </Link>
          </div>
        ) : (
          filteredPRs.map((pr, index) => {
            const status = statusConfig[pr.status as keyof typeof statusConfig]
            const StatusIcon = status.icon
            
            return (
              <motion.div
                key={pr.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * index }}
                className="group p-5 rounded-xl glass border border-border/50 hover:border-teal/30 transition-all"
              >
                <div className="flex items-start gap-4">
                  {/* Author Avatar */}
                  <Image
                    src={pr.authorAvatar}
                    alt={pr.author}
                    width={40}
                    height={40}
                    className="w-10 h-10 rounded-full shrink-0"
                  />

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className={cn(
                            'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium',
                            `bg-${status.color}/10 text-${status.color}`
                          )}>
                            <StatusIcon className="w-3 h-3" />
                            {status.label}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            #{pr.number}
                          </span>
                        </div>
                        <h3 className="font-semibold">{pr.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {pr.author} wants to merge into {pr.repository}
                        </p>
                      </div>
                      <ScoreRing score={pr.reviewScore} size="sm" />
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <GitCommit className="w-3.5 h-3.5" />
                        {pr.changedFiles} files
                      </span>
                      <span className="text-emerald">+{pr.additions}</span>
                      <span className="text-destructive">-{pr.deletions}</span>
                      {pr.securityAlerts > 0 && (
                        <span className="flex items-center gap-1 text-destructive">
                          <AlertCircle className="w-3.5 h-3.5" />
                          {pr.securityAlerts} alerts
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {pr.createdAt}
                      </span>
                      <div className="flex gap-1">
                        {pr.labels.map(label => (
                          <span
                            key={label}
                            className="px-2 py-0.5 rounded-md bg-muted text-xs"
                          >
                            {label}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-2 rounded-lg text-muted-foreground hover:bg-accent transition-colors">
                      <ExternalLink className="w-4 h-4" />
                    </button>
                    <Link
                      href={`/dashboard/review?mode=pull-request&pr=${pr.number}`}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal/10 text-teal text-sm font-medium hover:bg-teal/20 transition-colors"
                    >
                      Review
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            )
          })
        )}
      </motion.div>
    </div>
  )
}
