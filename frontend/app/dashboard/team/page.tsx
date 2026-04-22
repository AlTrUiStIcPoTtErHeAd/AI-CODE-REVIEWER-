'use client'

import { motion } from 'framer-motion'
import {
  Plus,
  Mail,
  MoreVertical,
  Trophy,
  MessageSquare,
  GitPullRequest,
  Clock,
} from 'lucide-react'
import Image from 'next/image'
import { AnimatedButton } from '@/components/animated-button'
import { ScoreRing } from '@/components/score-ring'
import { cn } from '@/lib/utils'
import { useCreateTeamMutation, useInviteMemberMutation, useTeamMembersQuery } from '@/src/hooks/api/useTeams'
import { useState } from 'react'
import { toast } from 'sonner'

export default function TeamPage() {
  const [teamId, setTeamId] = useState<string | undefined>(undefined)
  const membersQuery = useTeamMembersQuery(teamId)
  const createTeamMutation = useCreateTeamMutation()
  const inviteMutation = useInviteMemberMutation()
  const members = (membersQuery.data ?? []).map((member, index) => ({
    id: member.user.id,
    name: member.user.name ?? member.user.email,
    role: member.role,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${member.user.id}`,
    reviews: 0,
    score: 0,
    status: 'online',
  }))
  const leaderboard = members.map((member, index) => ({
    name: member.name,
    score: Math.max(0, 100 - index * 5),
    change: index % 2 === 0 ? 3 : -1,
  }))
  const activityFeed = members.slice(0, 4).map((member, index) => ({
    user: member.name,
    action: 'updated team activity',
    target: member.role,
    time: `${index + 1} hour${index === 0 ? '' : 's'} ago`,
  }))

  if (teamId && membersQuery.isLoading) {
    return <div className="h-64 rounded-2xl bg-muted/30 animate-pulse" />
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
            Team
          </h1>
          <p className="text-muted-foreground mt-1">
            Collaborate with your team and track performance
          </p>
        </div>
        <AnimatedButton
          glow
          onClick={async () => {
            if (!teamId) {
              try {
                const team = await createTeamMutation.mutateAsync('My Team')
                setTeamId(team.id)
                toast.success('Team created')
              } catch (error: any) {
                toast.error(error?.message ?? 'Failed to create team')
              }
              return
            }
            const email = window.prompt('Invite member email')
            if (!email) return
            try {
              await inviteMutation.mutateAsync({ teamId, email })
              toast.success('Invitation sent')
            } catch (error: any) {
              toast.error(error?.message ?? 'Failed to invite member')
            }
          }}
        >
          <Plus className="w-4 h-4" />
          Invite Member
        </AnimatedButton>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Team Members */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 space-y-4"
        >
          <h2 className="text-lg font-semibold font-[family-name:var(--font-space-grotesk)]">
            Team Members
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {members.map((member, index) => (
              <motion.div
                key={member.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.1 }}
                whileHover={{ scale: 1.01 }}
                className="glass rounded-2xl p-6 border border-border/50 hover:border-cyan/30 transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Image
                        src={member.avatar}
                        alt={member.name}
                        width={48}
                        height={48}
                        className="rounded-xl"
                      />
                      <div className={cn(
                        'absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-background',
                        member.status === 'online' && 'bg-emerald',
                        member.status === 'away' && 'bg-amber',
                        member.status === 'offline' && 'bg-muted-foreground',
                      )} />
                    </div>
                    <div>
                      <h3 className="font-semibold">{member.name}</h3>
                      <p className="text-sm text-muted-foreground">{member.role}</p>
                    </div>
                  </div>
                  <button className="p-2 rounded-lg hover:bg-accent transition-colors">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="p-3 rounded-xl bg-muted/30 text-center">
                    <p className="text-2xl font-bold text-cyan">{member.reviews}</p>
                    <p className="text-xs text-muted-foreground">Reviews</p>
                  </div>
                  <div className="flex items-center justify-center">
                    <ScoreRing score={member.score} size="sm" label="Avg Score" />
                  </div>
                </div>

                <div className="flex gap-2">
                  <button className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-accent/50 hover:bg-accent transition-colors text-sm">
                    <Mail className="w-4 h-4" />
                    Message
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-accent/50 hover:bg-accent transition-colors text-sm">
                    <GitPullRequest className="w-4 h-4" />
                    Assign
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Leaderboard */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass rounded-2xl p-6 border border-border/50"
          >
            <div className="flex items-center gap-2 mb-4">
              <Trophy className="w-5 h-5 text-amber" />
              <h3 className="font-semibold font-[family-name:var(--font-space-grotesk)]">
                Leaderboard
              </h3>
            </div>
            <div className="space-y-3">
              {leaderboard.map((item, index) => (
                <div key={item.name} className="flex items-center gap-3">
                  <span className={cn(
                    'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold',
                    index === 0 && 'bg-amber/20 text-amber',
                    index === 1 && 'bg-muted text-muted-foreground',
                    index === 2 && 'bg-orange-500/20 text-orange-500',
                    index > 2 && 'bg-muted/50 text-muted-foreground',
                  )}>
                    {index + 1}
                  </span>
                  <span className="flex-1 text-sm">{item.name}</span>
                  <span className="font-semibold text-cyan">{item.score}</span>
                  <span className={cn(
                    'text-xs',
                    item.change > 0 ? 'text-emerald' : 'text-destructive'
                  )}>
                    {item.change > 0 ? '+' : ''}{item.change}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Activity Feed */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="glass rounded-2xl p-6 border border-border/50"
          >
            <div className="flex items-center gap-2 mb-4">
              <MessageSquare className="w-5 h-5 text-cyan" />
              <h3 className="font-semibold font-[family-name:var(--font-space-grotesk)]">
                Activity
              </h3>
            </div>
            <div className="space-y-4">
              {activityFeed.map((activity, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan to-teal flex items-center justify-center text-background text-xs font-bold shrink-0">
                    {activity.user.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">
                      <span className="font-medium">{activity.user}</span>{' '}
                      <span className="text-muted-foreground">{activity.action}</span>{' '}
                      <span className="text-cyan">{activity.target}</span>
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                      <Clock className="w-3 h-3" />
                      {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
