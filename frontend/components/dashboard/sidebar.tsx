'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  Code2,
  FolderGit2,
  GitPullRequest,
  BarChart3,
  Users,
  Settings,
  CreditCard,
  Sparkles,
  ChevronLeft,
  Plus,
  Search,
  HelpCircle,
  History,
  GraduationCap,
  Brain,
  Server,
  Rocket,
  Building2,
} from 'lucide-react'
import { useAppStore, type ReviewMode } from '@/stores/app-store'
import { getModeConfig, modeConfigs, reviewModes } from '@/lib/mode-config'
import { cn } from '@/lib/utils'

const mainNavItems = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Code Review', href: '/dashboard/review', icon: Code2 },
  { label: 'History', href: '/dashboard/history', icon: History },
  { label: 'Repositories', href: '/dashboard/repositories', icon: FolderGit2 },
  { label: 'Pull Requests', href: '/dashboard/pull-requests', icon: GitPullRequest },
  { label: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
  { label: 'Team', href: '/dashboard/team', icon: Users },
]

const bottomNavItems = [
  { label: 'Settings', href: '/dashboard/settings', icon: Settings },
  { label: 'Billing', href: '/dashboard/billing', icon: CreditCard },
  { label: 'Help', href: '/help', icon: HelpCircle },
]

// Icon mapping for modes
const modeIcons: Record<ReviewMode, typeof GraduationCap> = {
  student: GraduationCap,
  interview: Brain,
  production: Server,
  startup: Rocket,
  enterprise: Building2,
}

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { 
    sidebarOpen, 
    setSidebarOpen, 
    reviewMode, 
    setReviewMode,
    setNewReviewModalOpen,
    setSearchModalOpen,
  } = useAppStore()

  const handleModeChange = (mode: ReviewMode) => {
    setReviewMode(mode)
    // Navigate to the mode's route
    router.push(`/${mode}`)
  }

  return (
    <>
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 280 : 80 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className={cn(
          'fixed left-0 top-0 h-screen z-40',
          'bg-sidebar/80 backdrop-blur-xl border-r border-sidebar-border',
          'flex flex-col'
        )}
      >
        {/* Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-sidebar-border">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="relative shrink-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan to-teal flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-background" />
              </div>
            </div>
            <AnimatePresence>
              {sidebarOpen && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="text-lg font-bold font-[family-name:var(--font-space-grotesk)] whitespace-nowrap"
                >
                  Code<span className="text-cyan">Sage</span>
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
          
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-sidebar-accent transition-colors"
          >
            <ChevronLeft className={cn(
              'w-5 h-5 text-muted-foreground transition-transform',
              !sidebarOpen && 'rotate-180'
            )} />
          </button>
        </div>

        {/* Quick Actions */}
        <div className="p-3 space-y-2 border-b border-sidebar-border">
          <button
            onClick={() => setNewReviewModalOpen(true)}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl',
              'bg-gradient-to-r from-cyan to-teal text-background font-medium',
              'hover:opacity-90 transition-opacity'
            )}
          >
            <Plus className="w-5 h-5 shrink-0" />
            <AnimatePresence>
              {sidebarOpen && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="whitespace-nowrap"
                >
                  New Review
                </motion.span>
              )}
            </AnimatePresence>
          </button>
          
          <button
            onClick={() => setSearchModalOpen(true)}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl',
              'bg-sidebar-accent text-sidebar-foreground',
              'hover:bg-sidebar-accent/80 transition-colors'
            )}
          >
            <Search className="w-5 h-5 shrink-0" />
            <AnimatePresence>
              {sidebarOpen && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="whitespace-nowrap text-muted-foreground"
                >
                  Search...
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>

        {/* Main Navigation */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {mainNavItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-foreground'
                    : 'text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent/50'
                )}
              >
                <item.icon className={cn(
                  'w-5 h-5 shrink-0',
                  isActive && 'text-cyan'
                )} />
                <AnimatePresence>
                  {sidebarOpen && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="whitespace-nowrap"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
            )
          })}

          {/* Review Mode Selector */}
          <AnimatePresence>
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="pt-4"
              >
                <p className="px-3 text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                  Review Mode
                </p>
                <div className="space-y-1">
                  {reviewModes.map((mode) => {
                    const config = modeConfigs[mode]
                    const ModeIcon = modeIcons[mode]
                    const isActive = reviewMode === mode
                    const isOnModePage = pathname === `/${mode}`
                    
                    return (
                      <button
                        key={mode}
                        onClick={() => handleModeChange(mode)}
                        className={cn(
                          'relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all group',
                          (isActive || isOnModePage)
                            ? 'text-foreground'
                            : 'text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent/50'
                        )}
                      >
                        {/* Active Glow Background */}
                        {(isActive || isOnModePage) && (
                          <motion.div
                            layoutId="mode-highlight"
                            className="absolute inset-0 rounded-xl"
                            style={{
                              background: `linear-gradient(135deg, ${config.chartColors[0]}20, ${config.chartColors[1]}10)`,
                              boxShadow: `0 0 20px ${config.chartColors[0]}15, inset 0 0 20px ${config.chartColors[0]}05`,
                            }}
                            transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                          />
                        )}
                        
                        {/* Icon with Glow */}
                        <div className={cn(
                          'relative z-10 w-8 h-8 rounded-lg flex items-center justify-center transition-all',
                          (isActive || isOnModePage) ? config.iconBg : 'bg-transparent group-hover:bg-sidebar-accent/50'
                        )}>
                          <ModeIcon className={cn(
                            'w-4 h-4 transition-colors',
                            (isActive || isOnModePage) ? config.textColor : 'text-muted-foreground group-hover:text-foreground'
                          )} />
                          {/* Active indicator dot */}
                          {(isActive || isOnModePage) && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full"
                              style={{ backgroundColor: config.chartColors[0] }}
                            />
                          )}
                        </div>
                        
                        {/* Label */}
                        <div className="relative z-10 flex-1">
                          <span className={cn(
                            'text-sm font-medium capitalize transition-colors',
                            (isActive || isOnModePage) ? config.textColor : ''
                          )}>
                            {config.name}
                          </span>
                          {(isActive || isOnModePage) && (
                            <motion.p
                              initial={{ opacity: 0, y: -5 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="text-[10px] text-muted-foreground truncate"
                            >
                              {config.subtitle}
                            </motion.p>
                          )}
                        </div>
                        
                        {/* Active border indicator */}
                        {(isActive || isOnModePage) && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-l-full"
                            style={{ backgroundColor: config.chartColors[0] }}
                          />
                        )}
                      </button>
                    )
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Collapsed mode indicator */}
          <AnimatePresence>
            {!sidebarOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="pt-4 space-y-1"
              >
                {reviewModes.map((mode) => {
                  const config = modeConfigs[mode]
                  const ModeIcon = modeIcons[mode]
                  const isActive = reviewMode === mode
                  
                  return (
                    <button
                      key={mode}
                      onClick={() => handleModeChange(mode)}
                      className={cn(
                        'relative w-full flex items-center justify-center p-2.5 rounded-xl transition-all',
                        isActive ? config.iconBg : 'hover:bg-sidebar-accent/50'
                      )}
                      title={config.name}
                    >
                      <ModeIcon className={cn(
                        'w-5 h-5',
                        isActive ? config.textColor : 'text-muted-foreground'
                      )} />
                      {isActive && (
                        <motion.div
                          layoutId="mode-dot"
                          className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full"
                          style={{ backgroundColor: config.chartColors[0] }}
                        />
                      )}
                    </button>
                  )
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </nav>

        {/* Bottom Navigation */}
        <div className="p-3 border-t border-sidebar-border space-y-1">
          {bottomNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all',
                'text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent/50'
              )}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              <AnimatePresence>
                {sidebarOpen && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          ))}
        </div>
      </motion.aside>

      {/* Spacer for main content */}
      <motion.div
        initial={false}
        animate={{ width: sidebarOpen ? 280 : 80 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="shrink-0"
      />
    </>
  )
}
