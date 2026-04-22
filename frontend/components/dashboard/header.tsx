'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTheme } from 'next-themes'
import {
  Search,
  Bell,
  Settings,
  User,
  LogOut,
  ChevronDown,
  Moon,
  Sun,
  Monitor,
  Command,
} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAppStore } from '@/stores/app-store'
import { cn } from '@/lib/utils'
import { useMounted } from '@/hooks/use-mounted'
import {
  useDeleteNotificationMutation,
  useMarkNotificationReadMutation,
  useNotificationsQuery,
} from '@/src/hooks/api/useNotifications'
import { useLogoutMutation } from '@/src/hooks/api/useAuth'
import { useAuthStore } from '@/src/stores/auth.store'
import { toast } from 'sonner'

export function Header() {
  const router = useRouter()
  const [profileOpen, setProfileOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const { setSearchModalOpen, setCommandPaletteOpen } = useAppStore()
  const { theme, setTheme, resolvedTheme } = useTheme()
  const mounted = useMounted()
  const user = useAuthStore((s) => s.user)
  const notificationsQuery = useNotificationsQuery()
  const markReadMutation = useMarkNotificationReadMutation()
  const deleteMutation = useDeleteNotificationMutation()
  const logoutMutation = useLogoutMutation()
  const notifications = notificationsQuery.data ?? []

  const unreadCount = notifications.filter((n) => !n.isRead).length

  const cycleTheme = () => {
    document.documentElement.classList.add('transitioning')
    if (theme === 'dark') {
      setTheme('light')
    } else if (theme === 'light') {
      setTheme('system')
    } else {
      setTheme('dark')
    }
    setTimeout(() => {
      document.documentElement.classList.remove('transitioning')
    }, 300)
  }

  return (
    <header className="sticky top-0 z-30 h-16 bg-background/80 backdrop-blur-xl border-b border-border/50">
      <div className="h-full px-6 flex items-center justify-between gap-4">
        {/* Search */}
        <button
          onClick={() => setSearchModalOpen(true)}
          className={cn(
            'flex items-center gap-3 px-4 py-2 rounded-xl w-full max-w-md',
            'bg-card/50 border border-border/50 text-muted-foreground',
            'hover:border-cyan/30 transition-colors'
          )}
        >
          <Search className="w-4 h-4" />
          <span className="text-sm">Search repositories, PRs, code...</span>
          <div className="ml-auto flex items-center gap-1 text-xs">
            <kbd className="px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
              <Command className="w-3 h-3 inline" />
            </kbd>
            <kbd className="px-1.5 py-0.5 rounded bg-muted text-muted-foreground">K</kbd>
          </div>
        </button>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className={cn(
                'relative p-2.5 rounded-xl transition-colors',
                'hover:bg-accent text-muted-foreground hover:text-foreground'
              )}
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-destructive text-[10px] font-bold flex items-center justify-center text-destructive-foreground">
                  {unreadCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {notificationsOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setNotificationsOpen(false)} 
                  />
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-80 glass rounded-xl border border-border/50 shadow-xl z-50"
                  >
                    <div className="p-4 border-b border-border/50">
                      <h3 className="font-semibold">Notifications</h3>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={cn(
                            'p-4 border-b border-border/50 last:border-0',
                            'hover:bg-accent/50 transition-colors cursor-pointer',
                            !notification.isRead && 'bg-cyan/5'
                          )}
                          onClick={() => {
                            if (!notification.isRead) {
                              markReadMutation.mutate(notification.id)
                            }
                          }}
                        >
                          <div className="flex items-start gap-3">
                            <div className={cn(
                              'w-2 h-2 rounded-full mt-2 shrink-0',
                              notification.type === 'security' && 'bg-destructive',
                              notification.type === 'review' && 'bg-cyan',
                              notification.type === 'sync' && 'bg-emerald',
                              notification.type === 'team' && 'bg-violet',
                            )} />
                            <div>
                              <p className="text-sm font-medium">{notification.title}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {notification.message}
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {new Date(notification.createdAt).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="p-3 border-t border-border/50">
                      <Link
                        href="/dashboard/notifications"
                        className="text-sm text-cyan hover:text-cyan/80 transition-colors"
                      >
                        View all notifications
                      </Link>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={cycleTheme}
            className={cn(
              'relative p-2.5 rounded-xl transition-colors',
              'hover:bg-accent text-muted-foreground hover:text-foreground'
            )}
            title={mounted ? `Current: ${theme === 'system' ? `System (${resolvedTheme})` : theme}` : 'Toggle theme'}
          >
            <AnimatePresence mode="wait">
              {mounted && (
                <motion.div
                  key={theme}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: 180 }}
                  transition={{ duration: 0.2 }}
                >
                  {theme === 'dark' && <Moon className="w-5 h-5" />}
                  {theme === 'light' && <Sun className="w-5 h-5" />}
                  {theme === 'system' && <Monitor className="w-5 h-5" />}
                </motion.div>
              )}
              {!mounted && <Moon className="w-5 h-5" />}
            </AnimatePresence>
          </button>

          {/* Settings */}
          <Link
            href="/dashboard/settings"
            className={cn(
              'p-2.5 rounded-xl transition-colors',
              'hover:bg-accent text-muted-foreground hover:text-foreground'
            )}
          >
            <Settings className="w-5 h-5" />
          </Link>

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className={cn(
                'flex items-center gap-2 p-1.5 pr-3 rounded-xl transition-colors',
                'hover:bg-accent'
              )}
            >
              <div className="w-8 h-8 rounded-lg overflow-hidden border border-border">
                <Image
                  src="https://api.dicebear.com/7.x/avataaars/svg?seed=user"
                  alt="Profile"
                  width={32}
                  height={32}
                />
              </div>
              <ChevronDown className={cn(
                'w-4 h-4 text-muted-foreground transition-transform',
                profileOpen && 'rotate-180'
              )} />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setProfileOpen(false)} 
                  />
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-56 glass rounded-xl border border-border/50 shadow-xl z-50"
                  >
                    <div className="p-4 border-b border-border/50">
                      <p className="font-semibold">{user?.name ?? 'User'}</p>
                      <p className="text-sm text-muted-foreground">{user?.email ?? ''}</p>
                    </div>
                    <div className="p-2">
                      <Link
                        href="/dashboard/profile"
                        className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-accent transition-colors"
                        onClick={() => setProfileOpen(false)}
                      >
                        <User className="w-4 h-4" />
                        <span className="text-sm">Profile</span>
                      </Link>
                      <Link
                        href="/dashboard/settings"
                        className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-accent transition-colors"
                        onClick={() => setProfileOpen(false)}
                      >
                        <Settings className="w-4 h-4" />
                        <span className="text-sm">Settings</span>
                      </Link>
                      <button 
                        onClick={() => {
                          cycleTheme()
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-accent transition-colors"
                      >
                        {mounted && (
                          <>
                            {theme === 'dark' && <Moon className="w-4 h-4" />}
                            {theme === 'light' && <Sun className="w-4 h-4" />}
                            {theme === 'system' && <Monitor className="w-4 h-4" />}
                          </>
                        )}
                        {!mounted && <Moon className="w-4 h-4" />}
                        <span className="text-sm">
                          {mounted ? (
                            theme === 'dark' ? 'Dark Mode' : theme === 'light' ? 'Light Mode' : 'System'
                          ) : 'Theme'}
                        </span>
                      </button>
                    </div>
                    <div className="p-2 border-t border-border/50">
                      <button
                        type="button"
                        className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-destructive/10 text-destructive transition-colors"
                        onClick={async () => {
                          try {
                            await logoutMutation.mutateAsync()
                            toast.success('Signed out')
                            router.push('/login')
                          } catch (error: any) {
                            toast.error(error?.message ?? 'Failed to sign out')
                          } finally {
                            setProfileOpen(false)
                          }
                        }}
                      >
                        <LogOut className="w-4 h-4" />
                        <span className="text-sm">Sign Out</span>
                      </button>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  )
}
