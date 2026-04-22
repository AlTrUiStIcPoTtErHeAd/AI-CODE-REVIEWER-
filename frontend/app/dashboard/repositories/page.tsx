'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Search,
  Filter,
  Plus,
  FolderGit2,
  Star,
  GitFork,
  AlertCircle,
  GitPullRequest,
  RefreshCw,
  MoreVertical,
  ExternalLink,
  Settings,
  Trash2,
  LayoutGrid,
  List,
} from 'lucide-react'
import { AnimatedButton } from '@/components/animated-button'
import { ScoreRing } from '@/components/score-ring'
import { cn } from '@/lib/utils'
import {
  useConnectRepositoryMutation,
  useDeleteRepositoryMutation,
  useRepositoriesQuery,
} from '@/src/hooks/api/useRepositories'
import { toast } from 'sonner'

const statusColors = {
  synced: 'bg-emerald/20 text-emerald border-emerald/30',
  warning: 'bg-amber/20 text-amber border-amber/30',
  critical: 'bg-destructive/20 text-destructive border-destructive/30',
}

export default function RepositoriesPage() {
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [search, setSearch] = useState('')
  const repositoriesQuery = useRepositoriesQuery()
  const connectMutation = useConnectRepositoryMutation()
  const deleteMutation = useDeleteRepositoryMutation()
  const repositories = repositoriesQuery.data ?? []

  if (repositoriesQuery.isLoading) {
    return <div className="h-64 rounded-2xl bg-muted/30 animate-pulse" />
  }

  if (repositoriesQuery.isError) {
    return (
      <div className="glass rounded-2xl p-8 border border-border/50 text-center">
        <p className="font-medium mb-2">Failed to load repositories</p>
        <button
          onClick={() => repositoriesQuery.refetch()}
          className="px-4 py-2 rounded-xl bg-cyan/20 text-cyan text-sm"
        >
          Retry
        </button>
      </div>
    )
  }

  const filteredRepos = repositories.filter(repo =>
    repo.name.toLowerCase().includes(search.toLowerCase())
  )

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
            Repositories
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage and analyze your connected repositories
          </p>
        </div>
        <AnimatedButton
          glow
          onClick={async () => {
            const githubUrl = window.prompt('GitHub repository URL')
            if (!githubUrl) return
            try {
              await connectMutation.mutateAsync({ githubUrl })
              toast.success('Repository connected')
            } catch (error: any) {
              toast.error(error?.message ?? 'Failed to connect repository')
            }
          }}
        >
          <Plus className="w-4 h-4" />
          Connect Repository
        </AnimatedButton>
      </motion.div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search repositories..."
            className={cn(
              'w-full h-11 pl-11 pr-4 rounded-xl',
              'bg-card/50 border border-border/50',
              'text-foreground placeholder:text-muted-foreground',
              'focus:outline-none focus:border-cyan/50 focus:ring-1 focus:ring-cyan/50',
              'transition-all duration-200'
            )}
          />
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-card/50 border border-border/50 text-sm hover:bg-accent transition-colors">
            <Filter className="w-4 h-4" />
            Filters
          </button>
          <div className="flex rounded-xl overflow-hidden border border-border/50">
            <button
              onClick={() => setView('grid')}
              className={cn(
                'p-2.5 transition-colors',
                view === 'grid' ? 'bg-accent text-foreground' : 'bg-card/50 text-muted-foreground hover:text-foreground'
              )}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setView('list')}
              className={cn(
                'p-2.5 transition-colors',
                view === 'list' ? 'bg-accent text-foreground' : 'bg-card/50 text-muted-foreground hover:text-foreground'
              )}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Repository Grid */}
      {view === 'grid' ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRepos.map((repo, index) => (
            <motion.div
              key={repo.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.01, y: -4 }}
              className="group glass rounded-2xl p-6 border border-border/50 hover:border-cyan/30 transition-all"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-muted/50 flex items-center justify-center">
                    <FolderGit2 className="w-6 h-6 text-cyan" />
                  </div>
                  <div>
                    <h3 className="font-semibold group-hover:text-cyan transition-colors">
                      {repo.name}
                    </h3>
                    <p className="text-xs text-muted-foreground">{repo.mainLanguage ?? 'Unknown'}</p>
                  </div>
                </div>
                <button className="p-2 rounded-lg hover:bg-accent transition-colors opacity-0 group-hover:opacity-100">
                  <MoreVertical className="w-4 h-4" />
                </button>
              </div>

              {/* Description */}
              <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                {repo.description ?? 'No description'}
              </p>

              {/* Stats */}
              <div className="flex items-center gap-4 mb-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4" />
                  {repo.stars ?? 0}
                </div>
                <div className="flex items-center gap-1">
                  <GitFork className="w-4 h-4" />
                  {repo.forks ?? 0}
                </div>
                <div className="flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  0
                </div>
                <div className="flex items-center gap-1">
                  <GitPullRequest className="w-4 h-4" />
                  0
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-4 border-t border-border/50">
                <div className="flex items-center gap-2">
                  <ScoreRing score={70} size="sm" />
                  <span className="text-xs text-muted-foreground">Health</span>
                </div>
                <div className={cn(
                  'px-2 py-1 rounded-lg text-xs font-medium border',
                  statusColors.synced
                )}>
                  Synced
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="glass rounded-2xl border border-border/50 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border/50">
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Repository</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Health</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Security</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Status</th>
                <th className="text-left p-4 text-sm font-medium text-muted-foreground">Last Sync</th>
                <th className="text-right p-4 text-sm font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRepos.map((repo) => (
                <tr key={repo.id} className="border-b border-border/50 last:border-0 hover:bg-accent/30 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <FolderGit2 className="w-5 h-5 text-cyan" />
                      <div>
                        <p className="font-medium">{repo.name}</p>
                        <p className="text-xs text-muted-foreground">{repo.mainLanguage ?? 'Unknown'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <ScoreRing score={70} size="sm" />
                  </td>
                  <td className="p-4">
                    <ScoreRing score={70} size="sm" color="emerald" />
                  </td>
                  <td className="p-4">
                    <span className={cn(
                      'px-2 py-1 rounded-lg text-xs font-medium border',
                      statusColors.synced
                    )}>
                      synced
                    </span>
                  </td>
                  <td className="p-4 text-sm text-muted-foreground">{new Date(repo.updatedAt ?? '').toLocaleString()}</td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button className="p-2 rounded-lg hover:bg-accent transition-colors">
                        <RefreshCw className="w-4 h-4" />
                      </button>
                      <button className="p-2 rounded-lg hover:bg-accent transition-colors">
                        <ExternalLink className="w-4 h-4" />
                      </button>
                      <button
                        className="p-2 rounded-lg hover:bg-accent transition-colors"
                        onClick={async () => {
                          if (!window.confirm('Delete this repository?')) return
                          try {
                            await deleteMutation.mutateAsync(repo.id)
                            toast.success('Repository deleted')
                          } catch (error: any) {
                            toast.error(error?.message ?? 'Failed to delete repository')
                          }
                        }}
                      >
                        <Settings className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
