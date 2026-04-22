'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  History,
  FileCode,
  GitPullRequest,
  FolderGit2,
  Code2,
  Search,
  Filter,
  Calendar,
  Clock,
  ArrowRight,
  Trash2,
  Star,
  StarOff,
  MoreHorizontal,
  Download,
  Share2,
} from 'lucide-react'
import Link from 'next/link'
import { ScoreRing } from '@/components/score-ring'
import { AnimatedButton } from '@/components/animated-button'
import { reviewModeConfig, type ReviewMode } from '@/stores/app-store'
import { cn } from '@/lib/utils'
import { useReviewHistoryQuery } from '@/src/hooks/api/useReviews'

interface ReviewHistoryItem {
  id: string
  type: 'repository' | 'pr' | 'snippet' | 'file' | 'gist'
  name: string
  description?: string
  score: number
  issues: number
  timestamp: string
  date: string
  mode: ReviewMode
  starred: boolean
  language?: string
  linesOfCode?: number
}

const mockHistoryData: ReviewHistoryItem[] = []

const typeIcons = {
  repository: FolderGit2,
  pr: GitPullRequest,
  snippet: Code2,
  file: FileCode,
  gist: Code2,
}

const typeColors = {
  repository: 'violet',
  pr: 'teal',
  snippet: 'cyan',
  file: 'amber',
  gist: 'indigo',
}

export default function HistoryPage() {
  const historyQuery = useReviewHistoryQuery()
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<string>('all')
  const [filterMode, setFilterMode] = useState<string>('all')
  const [showStarredOnly, setShowStarredOnly] = useState(false)
  const [historyItems, setHistoryItems] = useState(mockHistoryData)
  const apiItems: ReviewHistoryItem[] = (historyQuery.data ?? []).map((item) => ({
    id: item.id,
    type: item.repository?.name ? 'repository' : 'snippet',
    name: item.repository?.name ?? `Review ${item.id}`,
    description: item.summary ?? 'Generated code review',
    score: Math.round(item.overallScore ?? 0),
    issues: 0,
    timestamp: new Date(item.createdAt).toLocaleString(),
    date: item.createdAt,
    mode: item.mode.toLowerCase() as ReviewMode,
    starred: false,
    language: 'Code',
    linesOfCode: 0,
  }))

  const sourceItems = apiItems.length > 0 ? apiItems : historyItems
  const filteredItems = sourceItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = filterType === 'all' || item.type === filterType
    const matchesMode = filterMode === 'all' || item.mode === filterMode
    const matchesStarred = !showStarredOnly || item.starred
    return matchesSearch && matchesType && matchesMode && matchesStarred
  })

  const toggleStar = (id: string) => {
    setHistoryItems(prev => prev.map(item => 
      item.id === id ? { ...item, starred: !item.starred } : item
    ))
  }

  const deleteItem = (id: string) => {
    setHistoryItems(prev => prev.filter(item => item.id !== id))
  }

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
            Review History
          </h1>
          <p className="text-muted-foreground">
            View and restore your previous code reviews
          </p>
        </div>
        <div className="flex items-center gap-2">
          <AnimatedButton variant="outline" size="sm">
            <Download className="w-4 h-4" />
            Export All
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
            placeholder="Search reviews..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-card border border-border/50 focus:border-cyan/50 focus:outline-none text-sm"
          />
        </div>

        {/* Type Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-2 rounded-xl bg-card border border-border/50 text-sm"
          >
            <option value="all">All Types</option>
            <option value="repository">Repository</option>
            <option value="pr">Pull Request</option>
            <option value="snippet">Snippet</option>
            <option value="file">File</option>
            <option value="gist">Gist</option>
          </select>
        </div>

        {/* Mode Filter */}
        <select
          value={filterMode}
          onChange={(e) => setFilterMode(e.target.value)}
          className="px-3 py-2 rounded-xl bg-card border border-border/50 text-sm"
        >
          <option value="all">All Modes</option>
          <option value="student">Student</option>
          <option value="interview">Interview</option>
          <option value="production">Production</option>
          <option value="startup">Startup</option>
          <option value="enterprise">Enterprise</option>
        </select>

        {/* Starred Filter */}
        <button
          onClick={() => setShowStarredOnly(!showStarredOnly)}
          className={cn(
            'flex items-center gap-2 px-3 py-2 rounded-xl border transition-all text-sm',
            showStarredOnly
              ? 'bg-amber/10 border-amber/30 text-amber'
              : 'bg-card border-border/50 text-muted-foreground hover:text-foreground'
          )}
        >
          <Star className="w-4 h-4" />
          Starred
        </button>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        <div className="p-4 rounded-xl glass border border-border/50">
          <p className="text-2xl font-bold text-cyan">{sourceItems.length}</p>
          <p className="text-sm text-muted-foreground">Total Reviews</p>
        </div>
        <div className="p-4 rounded-xl glass border border-border/50">
          <p className="text-2xl font-bold text-emerald">
            {sourceItems.length > 0
              ? Math.round(sourceItems.reduce((acc, item) => acc + item.score, 0) / sourceItems.length)
              : 0}
          </p>
          <p className="text-sm text-muted-foreground">Avg Score</p>
        </div>
        <div className="p-4 rounded-xl glass border border-border/50">
          <p className="text-2xl font-bold text-amber">
            {sourceItems.filter(item => item.starred).length}
          </p>
          <p className="text-sm text-muted-foreground">Starred</p>
        </div>
        <div className="p-4 rounded-xl glass border border-border/50">
          <p className="text-2xl font-bold text-violet">
            {sourceItems.reduce((acc, item) => acc + item.issues, 0)}
          </p>
          <p className="text-sm text-muted-foreground">Issues Found</p>
        </div>
      </motion.div>

      {/* History List */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="space-y-3"
      >
        {filteredItems.length === 0 ? (
          <div className="p-12 rounded-xl glass border border-border/50 text-center">
            <History className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="font-medium mb-1">No reviews found</p>
            <p className="text-sm text-muted-foreground">
              Try adjusting your filters or start a new review
            </p>
          </div>
        ) : (
          filteredItems.map((item, index) => {
            const Icon = typeIcons[item.type]
            const color = typeColors[item.type]
            const modeConfig = reviewModeConfig[item.mode]
            
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * index }}
                className="group p-4 rounded-xl glass border border-border/50 hover:border-cyan/30 transition-all"
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className={cn(
                    'w-12 h-12 rounded-xl flex items-center justify-center shrink-0',
                    `bg-${color}/10`
                  )}>
                    <Icon className={cn('w-6 h-6', `text-${color}`)} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-semibold truncate">{item.name}</h3>
                        {item.description && (
                          <p className="text-sm text-muted-foreground truncate">
                            {item.description}
                          </p>
                        )}
                      </div>
                      <ScoreRing score={item.score} size="sm" />
                    </div>

                    <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-muted-foreground">
                      <span className={cn(
                        'px-2 py-0.5 rounded-md',
                        `bg-gradient-to-r ${modeConfig.bgGradient} ${modeConfig.color}`
                      )}>
                        {modeConfig.name}
                      </span>
                      {item.language && (
                        <span className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-cyan" />
                          {item.language}
                        </span>
                      )}
                      {item.linesOfCode && (
                        <span>{item.linesOfCode.toLocaleString()} lines</span>
                      )}
                      <span>{item.issues} issues</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {item.timestamp}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => toggleStar(item.id)}
                      className={cn(
                        'p-2 rounded-lg transition-colors',
                        item.starred
                          ? 'text-amber hover:bg-amber/10'
                          : 'text-muted-foreground hover:bg-accent'
                      )}
                    >
                      {item.starred ? <Star className="w-4 h-4 fill-current" /> : <StarOff className="w-4 h-4" />}
                    </button>
                    <button className="p-2 rounded-lg text-muted-foreground hover:bg-accent transition-colors">
                      <Share2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteItem(item.id)}
                      className="p-2 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <Link
                      href={`/dashboard/review?mode=paste`}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cyan/10 text-cyan text-sm font-medium hover:bg-cyan/20 transition-colors"
                    >
                      Continue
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
