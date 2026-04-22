'use client'

import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  GitBranch,
  GitPullRequest,
  Code2,
  Upload,
  FileCode,
  History,
  Sparkles,
  ArrowRight,
} from 'lucide-react'
import { useAppStore, reviewModeConfig, type ReviewMode } from '@/stores/app-store'
import { cn } from '@/lib/utils'
import Link from 'next/link'

const reviewOptions = [
  {
    id: 'repository',
    title: 'Connect Repository',
    description: 'Import and analyze a GitHub repository',
    icon: GitBranch,
    color: 'cyan',
    href: '/dashboard/review/repository',
  },
  {
    id: 'pull-request',
    title: 'Review Pull Request',
    description: 'Analyze a specific GitHub pull request',
    icon: GitPullRequest,
    color: 'violet',
    href: '/dashboard/review/pull-request',
  },
  {
    id: 'paste-code',
    title: 'Paste Code',
    description: 'Paste code directly for quick analysis',
    icon: Code2,
    color: 'teal',
    href: '/dashboard/review?mode=paste',
  },
  {
    id: 'upload-files',
    title: 'Upload Files',
    description: 'Upload code files or folders',
    icon: Upload,
    color: 'amber',
    href: '/dashboard/review?mode=upload',
  },
  {
    id: 'gist',
    title: 'Import GitHub Gist',
    description: 'Import code from a GitHub Gist',
    icon: FileCode,
    color: 'indigo',
    href: '/dashboard/review?mode=gist',
  },
  {
    id: 'history',
    title: 'Continue Recent Review',
    description: 'Resume from your review history',
    icon: History,
    color: 'emerald',
    href: '/dashboard/history',
  },
]

const colorStyles = {
  cyan: { bg: 'bg-cyan/10', border: 'border-cyan/30', text: 'text-cyan', hover: 'hover:border-cyan/50' },
  violet: { bg: 'bg-violet/10', border: 'border-violet/30', text: 'text-violet', hover: 'hover:border-violet/50' },
  teal: { bg: 'bg-teal/10', border: 'border-teal/30', text: 'text-teal', hover: 'hover:border-teal/50' },
  amber: { bg: 'bg-amber/10', border: 'border-amber/30', text: 'text-amber', hover: 'hover:border-amber/50' },
  indigo: { bg: 'bg-indigo/10', border: 'border-indigo/30', text: 'text-indigo', hover: 'hover:border-indigo/50' },
  emerald: { bg: 'bg-emerald/10', border: 'border-emerald/30', text: 'text-emerald', hover: 'hover:border-emerald/50' },
}

const reviewModes: ReviewMode[] = ['student', 'interview', 'production', 'startup', 'enterprise']

export function NewReviewModal() {
  const { newReviewModalOpen, setNewReviewModalOpen, reviewMode, setReviewMode } = useAppStore()

  return (
    <AnimatePresence>
      {newReviewModalOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setNewReviewModalOpen(false)}
            className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-4 z-50 m-auto max-w-4xl max-h-[90vh] overflow-y-auto glass rounded-2xl border border-border/50"
          >
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between p-6 border-b border-border/50 bg-card/80 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan to-teal flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-background" />
                </div>
                <div>
                  <h2 className="text-xl font-bold font-[family-name:var(--font-space-grotesk)]">
                    Start New Review
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Choose how you want to review your code
                  </p>
                </div>
              </div>
              <button
                onClick={() => setNewReviewModalOpen(false)}
                className="p-2 rounded-lg hover:bg-accent transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-8">
              {/* Review Mode Selector */}
              <div>
                <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
                  Select Review Mode
                </h3>
                <div className="flex flex-wrap gap-2">
                  {reviewModes.map((mode) => {
                    const config = reviewModeConfig[mode]
                    const isActive = reviewMode === mode
                    return (
                      <button
                        key={mode}
                        onClick={() => setReviewMode(mode)}
                        className={cn(
                          'px-4 py-2 rounded-xl text-sm font-medium transition-all',
                          isActive
                            ? `bg-gradient-to-r ${config.bgGradient} ${config.color} border border-current`
                            : 'bg-card/50 text-muted-foreground hover:text-foreground border border-border/50'
                        )}
                      >
                        {config.name}
                      </button>
                    )
                  })}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {reviewModeConfig[reviewMode].description}
                </p>
              </div>

              {/* Review Options Grid */}
              <div>
                <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
                  Choose Entry Point
                </h3>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {reviewOptions.map((option) => {
                    const styles = colorStyles[option.color as keyof typeof colorStyles]
                    return (
                      <Link
                        key={option.id}
                        href={option.href}
                        onClick={() => setNewReviewModalOpen(false)}
                        className={cn(
                          'group relative p-5 rounded-xl border transition-all',
                          'bg-card/30 border-border/50',
                          styles.hover
                        )}
                      >
                        <div className={cn(
                          'w-12 h-12 rounded-xl flex items-center justify-center mb-4',
                          styles.bg,
                          'border',
                          styles.border
                        )}>
                          <option.icon className={cn('w-6 h-6', styles.text)} />
                        </div>
                        <h4 className="font-semibold mb-1 group-hover:text-cyan transition-colors">
                          {option.title}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          {option.description}
                        </p>
                        <ArrowRight className="absolute top-5 right-5 w-5 h-5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </Link>
                    )
                  })}
                </div>
              </div>

              {/* Recent Reviews */}
              <div>
                <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
                  Recent Reviews
                </h3>
                <div className="space-y-2">
                  {[
                    { name: 'frontend-app', type: 'Repository', time: '2 hours ago' },
                    { name: 'PR #142: Add auth flow', type: 'Pull Request', time: '4 hours ago' },
                    { name: 'useAuth.ts', type: 'File', time: '1 day ago' },
                  ].map((item, index) => (
                    <button
                      key={index}
                      onClick={() => setNewReviewModalOpen(false)}
                      className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-accent/50 transition-colors text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                          <Code2 className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{item.name}</p>
                          <p className="text-xs text-muted-foreground">{item.type}</p>
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground">{item.time}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
