'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTheme } from 'next-themes'
import {
  User,
  Bell,
  Shield,
  Key,
  Github,
  Palette,
  Globe,
  Trash2,
  Save,
  Eye,
  EyeOff,
  Moon,
  Sun,
  Monitor,
  Check,
} from 'lucide-react'
import Image from 'next/image'
import { AnimatedButton } from '@/components/animated-button'
import { cn } from '@/lib/utils'
import { useMounted } from '@/hooks/use-mounted'
import { useAuthStore } from '@/src/stores/auth.store'
import { useNotificationsQuery } from '@/src/hooks/api/useNotifications'
import { useGithubAuthUrlMutation } from '@/src/hooks/api/useGithub'
import { toast } from 'sonner'

const tabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'integrations', label: 'Integrations', icon: Github },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'api', label: 'API Keys', icon: Key },
]

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('profile')
  const [showApiKey, setShowApiKey] = useState(false)
  const { theme, setTheme, resolvedTheme } = useTheme()
  const mounted = useMounted()
  const user = useAuthStore((s) => s.user)
  const notificationsQuery = useNotificationsQuery()
  const githubAuthMutation = useGithubAuthUrlMutation()
  const notificationsCount = notificationsQuery.data?.length ?? 0

  // Add transition class when theme changes
  const handleThemeChange = (newTheme: string) => {
    document.documentElement.classList.add('transitioning')
    setTheme(newTheme)
    setTimeout(() => {
      document.documentElement.classList.remove('transitioning')
    }, 300)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl lg:text-3xl font-bold font-[family-name:var(--font-space-grotesk)]">
          Settings
        </h1>
        <p className="text-muted-foreground mt-1">
          Manage your account settings and preferences ({notificationsCount} notifications)
        </p>
      </motion.div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Tabs */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:w-56 shrink-0"
        >
          <nav className="glass rounded-xl p-2 border border-border/50 lg:sticky lg:top-24">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors',
                  activeTab === tab.id
                    ? 'bg-accent text-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
                )}
              >
                <tab.icon className={cn(
                  'w-4 h-4',
                  activeTab === tab.id && 'text-cyan'
                )} />
                {tab.label}
              </button>
            ))}
          </nav>
        </motion.div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex-1"
        >
          {activeTab === 'profile' && (
            <div className="glass rounded-2xl p-6 border border-border/50 space-y-6">
              <h2 className="text-lg font-semibold font-[family-name:var(--font-space-grotesk)]">
                Profile Settings
              </h2>
              
              {/* Avatar */}
              <div className="flex items-center gap-6">
                <div className="relative">
                  <Image
                    src="https://api.dicebear.com/7.x/avataaars/svg?seed=user"
                    alt="Profile"
                    width={80}
                    height={80}
                    className="rounded-2xl"
                  />
                  <button className="absolute -bottom-2 -right-2 p-2 rounded-lg bg-cyan text-background hover:bg-cyan/90 transition-colors">
                    <Palette className="w-4 h-4" />
                  </button>
                </div>
                <div>
                  <p className="font-medium">Profile Picture</p>
                  <p className="text-sm text-muted-foreground">
                    JPG, PNG or GIF. Max 2MB.
                  </p>
                </div>
              </div>

              {/* Form Fields */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Full Name</label>
                  <input
                    type="text"
                    value={user?.name ?? ''}
                    onChange={() => {}}
                    className="w-full h-11 px-4 rounded-xl bg-muted/50 border border-border/50 focus:border-cyan/50 focus:ring-1 focus:ring-cyan/50 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email</label>
                  <input
                    type="email"
                    value={user?.email ?? ''}
                    onChange={() => {}}
                    className="w-full h-11 px-4 rounded-xl bg-muted/50 border border-border/50 focus:border-cyan/50 focus:ring-1 focus:ring-cyan/50 transition-all"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-sm font-medium">Bio</label>
                  <textarea
                    rows={3}
                    defaultValue="Full-stack developer passionate about clean code and best practices."
                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border/50 focus:border-cyan/50 focus:ring-1 focus:ring-cyan/50 transition-all resize-none"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <AnimatedButton glow>
                  <Save className="w-4 h-4" />
                  Save Changes
                </AnimatedButton>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="glass rounded-2xl p-6 border border-border/50 space-y-6">
              <h2 className="text-lg font-semibold font-[family-name:var(--font-space-grotesk)]">
                Notification Preferences
              </h2>
              
              <div className="space-y-4">
                {[
                  { label: 'Review Completed', desc: 'Get notified when a code review is done' },
                  { label: 'Security Alerts', desc: 'Immediate alerts for critical vulnerabilities' },
                  { label: 'PR Updates', desc: 'Updates on pull request status changes' },
                  { label: 'Team Activity', desc: 'Activity from team members' },
                  { label: 'Weekly Digest', desc: 'Weekly summary of your code health' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between p-4 rounded-xl bg-muted/30">
                    <div>
                      <p className="font-medium">{item.label}</p>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                    <button className="w-12 h-6 rounded-full bg-cyan relative">
                      <span className="absolute right-1 top-1 w-4 h-4 rounded-full bg-background" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'integrations' && (
            <div className="glass rounded-2xl p-6 border border-border/50 space-y-6">
              <h2 className="text-lg font-semibold font-[family-name:var(--font-space-grotesk)]">
                Integrations
              </h2>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border border-emerald/30">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#24292e] flex items-center justify-center">
                      <Github className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="font-medium">GitHub</p>
                      <p className="text-sm text-emerald">Connected integration</p>
                    </div>
                  </div>
                  <AnimatedButton
                    variant="outline"
                    size="sm"
                    onClick={() => toast.info('Disconnect endpoint not available')}
                  >
                    Disconnect
                  </AnimatedButton>
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#0052CC] flex items-center justify-center">
                      <Globe className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="font-medium">Jira</p>
                      <p className="text-sm text-muted-foreground">Not connected</p>
                    </div>
                  </div>
                  <AnimatedButton
                    size="sm"
                    glow
                    onClick={async () => {
                      try {
                        const url = await githubAuthMutation.mutateAsync()
                        window.open(url, 'github-auth', 'width=600,height=700')
                      } catch (error: any) {
                        toast.error(error?.message ?? 'Failed to connect GitHub')
                      }
                    }}
                  >
                    Connect
                  </AnimatedButton>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'api' && (
            <div className="glass rounded-2xl p-6 border border-border/50 space-y-6">
              <h2 className="text-lg font-semibold font-[family-name:var(--font-space-grotesk)]">
                API Keys
              </h2>
              
              <div className="p-4 rounded-xl bg-muted/30 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="font-medium">Production API Key</p>
                  <button
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="p-2 rounded-lg hover:bg-accent transition-colors"
                  >
                    {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <code className="block p-3 rounded-lg bg-background/50 font-mono text-sm">
                  {showApiKey ? 'cs_prod_a1b2c3d4e5f6g7h8i9j0' : '••••••••••••••••••••'}
                </code>
                <p className="text-xs text-muted-foreground">
                  Created on Jan 15, 2024
                </p>
              </div>

              <AnimatedButton variant="outline">
                <Key className="w-4 h-4" />
                Generate New Key
              </AnimatedButton>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-6">
              <div className="glass rounded-2xl p-6 border border-border/50 space-y-6">
                <h2 className="text-lg font-semibold font-[family-name:var(--font-space-grotesk)]">
                  Security Settings
                </h2>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Current Password</label>
                    <input
                      type="password"
                      placeholder="Enter current password"
                      className="w-full h-11 px-4 rounded-xl bg-muted/50 border border-border/50 focus:border-cyan/50 focus:ring-1 focus:ring-cyan/50 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">New Password</label>
                    <input
                      type="password"
                      placeholder="Enter new password"
                      className="w-full h-11 px-4 rounded-xl bg-muted/50 border border-border/50 focus:border-cyan/50 focus:ring-1 focus:ring-cyan/50 transition-all"
                    />
                  </div>
                </div>

                <AnimatedButton>
                  Update Password
                </AnimatedButton>
              </div>

              <div className="glass rounded-2xl p-6 border border-destructive/30 space-y-4">
                <h2 className="text-lg font-semibold text-destructive font-[family-name:var(--font-space-grotesk)]">
                  Danger Zone
                </h2>
                <p className="text-sm text-muted-foreground">
                  Once you delete your account, there is no going back. Please be certain.
                </p>
                <AnimatedButton variant="outline" className="border-destructive text-destructive hover:bg-destructive/10">
                  <Trash2 className="w-4 h-4" />
                  Delete Account
                </AnimatedButton>
              </div>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="glass rounded-2xl p-6 border border-border/50 space-y-6">
              <div>
                <h2 className="text-lg font-semibold font-[family-name:var(--font-space-grotesk)]">
                  Appearance
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Customize how CodeSage looks on your device
                </p>
              </div>
              
              <div className="space-y-4">
                <p className="text-sm font-medium">Theme</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Dark Theme Card */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleThemeChange('dark')}
                    className={cn(
                      'relative group p-4 rounded-2xl border-2 transition-all duration-300 text-left overflow-hidden',
                      mounted && theme === 'dark'
                        ? 'border-cyan bg-cyan/10 shadow-[0_0_20px_rgba(0,200,200,0.3)]'
                        : 'border-border/50 hover:border-border bg-muted/30'
                    )}
                  >
                    {/* Preview thumbnail */}
                    <div className="relative h-24 rounded-xl mb-3 overflow-hidden bg-[#0a0a0f] border border-[#1a1a2e]">
                      <div className="absolute inset-0 p-2">
                        <div className="flex gap-1 mb-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-red-500/70" />
                          <div className="w-1.5 h-1.5 rounded-full bg-yellow-500/70" />
                          <div className="w-1.5 h-1.5 rounded-full bg-green-500/70" />
                        </div>
                        <div className="flex gap-2 h-full">
                          <div className="w-1/4 bg-[#12121a] rounded" />
                          <div className="flex-1 space-y-1.5">
                            <div className="h-2 w-3/4 bg-[#1a1a2e] rounded" />
                            <div className="h-2 w-1/2 bg-[#1a1a2e] rounded" />
                            <div className="h-6 w-full bg-gradient-to-r from-cyan/20 to-teal/20 rounded mt-2" />
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        'p-2 rounded-xl transition-colors',
                        mounted && theme === 'dark' ? 'bg-cyan/20 text-cyan' : 'bg-muted text-muted-foreground'
                      )}>
                        <Moon className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">Dark</p>
                        <p className="text-xs text-muted-foreground">Deep space theme</p>
                      </div>
                      <AnimatePresence>
                        {mounted && theme === 'dark' && (
                          <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            className="w-5 h-5 rounded-full bg-cyan flex items-center justify-center"
                          >
                            <Check className="w-3 h-3 text-background" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    
                    {/* Glow effect when active */}
                    {mounted && theme === 'dark' && (
                      <motion.div
                        layoutId="theme-glow"
                        className="absolute inset-0 -z-10 rounded-2xl bg-cyan/5"
                        transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                      />
                    )}
                  </motion.button>

                  {/* Light Theme Card */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleThemeChange('light')}
                    className={cn(
                      'relative group p-4 rounded-2xl border-2 transition-all duration-300 text-left overflow-hidden',
                      mounted && theme === 'light'
                        ? 'border-cyan bg-cyan/10 shadow-[0_0_20px_rgba(0,200,200,0.3)]'
                        : 'border-border/50 hover:border-border bg-muted/30'
                    )}
                  >
                    {/* Preview thumbnail */}
                    <div className="relative h-24 rounded-xl mb-3 overflow-hidden bg-[#fafafa] border border-[#e5e5e5]">
                      <div className="absolute inset-0 p-2">
                        <div className="flex gap-1 mb-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-red-500/70" />
                          <div className="w-1.5 h-1.5 rounded-full bg-yellow-500/70" />
                          <div className="w-1.5 h-1.5 rounded-full bg-green-500/70" />
                        </div>
                        <div className="flex gap-2 h-full">
                          <div className="w-1/4 bg-[#f0f0f0] rounded" />
                          <div className="flex-1 space-y-1.5">
                            <div className="h-2 w-3/4 bg-[#e0e0e0] rounded" />
                            <div className="h-2 w-1/2 bg-[#e0e0e0] rounded" />
                            <div className="h-6 w-full bg-gradient-to-r from-cyan/30 to-teal/30 rounded mt-2" />
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        'p-2 rounded-xl transition-colors',
                        mounted && theme === 'light' ? 'bg-cyan/20 text-cyan' : 'bg-muted text-muted-foreground'
                      )}>
                        <Sun className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">Light</p>
                        <p className="text-xs text-muted-foreground">Clean & bright</p>
                      </div>
                      <AnimatePresence>
                        {mounted && theme === 'light' && (
                          <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            className="w-5 h-5 rounded-full bg-cyan flex items-center justify-center"
                          >
                            <Check className="w-3 h-3 text-background" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    
                    {/* Glow effect when active */}
                    {mounted && theme === 'light' && (
                      <motion.div
                        layoutId="theme-glow"
                        className="absolute inset-0 -z-10 rounded-2xl bg-cyan/5"
                        transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                      />
                    )}
                  </motion.button>

                  {/* System Theme Card */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleThemeChange('system')}
                    className={cn(
                      'relative group p-4 rounded-2xl border-2 transition-all duration-300 text-left overflow-hidden',
                      mounted && theme === 'system'
                        ? 'border-cyan bg-cyan/10 shadow-[0_0_20px_rgba(0,200,200,0.3)]'
                        : 'border-border/50 hover:border-border bg-muted/30'
                    )}
                  >
                    {/* Preview thumbnail - split view */}
                    <div className="relative h-24 rounded-xl mb-3 overflow-hidden border border-border/50">
                      <div className="absolute inset-0 flex">
                        {/* Dark half */}
                        <div className="w-1/2 bg-[#0a0a0f] p-1.5">
                          <div className="flex gap-0.5 mb-1">
                            <div className="w-1 h-1 rounded-full bg-red-500/70" />
                            <div className="w-1 h-1 rounded-full bg-yellow-500/70" />
                            <div className="w-1 h-1 rounded-full bg-green-500/70" />
                          </div>
                          <div className="space-y-1">
                            <div className="h-1.5 w-3/4 bg-[#1a1a2e] rounded" />
                            <div className="h-1.5 w-1/2 bg-[#1a1a2e] rounded" />
                            <div className="h-4 w-full bg-cyan/20 rounded mt-1" />
                          </div>
                        </div>
                        {/* Light half */}
                        <div className="w-1/2 bg-[#fafafa] p-1.5">
                          <div className="flex gap-0.5 mb-1">
                            <div className="w-1 h-1 rounded-full bg-red-500/70" />
                            <div className="w-1 h-1 rounded-full bg-yellow-500/70" />
                            <div className="w-1 h-1 rounded-full bg-green-500/70" />
                          </div>
                          <div className="space-y-1">
                            <div className="h-1.5 w-3/4 bg-[#e0e0e0] rounded" />
                            <div className="h-1.5 w-1/2 bg-[#e0e0e0] rounded" />
                            <div className="h-4 w-full bg-cyan/30 rounded mt-1" />
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        'p-2 rounded-xl transition-colors',
                        mounted && theme === 'system' ? 'bg-cyan/20 text-cyan' : 'bg-muted text-muted-foreground'
                      )}>
                        <Monitor className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">System</p>
                        <p className="text-xs text-muted-foreground">Match device</p>
                      </div>
                      <AnimatePresence>
                        {mounted && theme === 'system' && (
                          <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            className="w-5 h-5 rounded-full bg-cyan flex items-center justify-center"
                          >
                            <Check className="w-3 h-3 text-background" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    
                    {/* Glow effect when active */}
                    {mounted && theme === 'system' && (
                      <motion.div
                        layoutId="theme-glow"
                        className="absolute inset-0 -z-10 rounded-2xl bg-cyan/5"
                        transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                      />
                    )}
                  </motion.button>
                </div>
                
                {/* Current theme indicator */}
                {mounted && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 p-3 rounded-xl bg-muted/30 border border-border/50"
                  >
                    <p className="text-sm text-muted-foreground">
                      Currently using{' '}
                      <span className="text-foreground font-medium">
                        {theme === 'system' 
                          ? `System (${resolvedTheme === 'dark' ? 'Dark' : 'Light'})` 
                          : theme === 'dark' ? 'Dark' : 'Light'}
                      </span>{' '}
                      theme
                    </p>
                  </motion.div>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
