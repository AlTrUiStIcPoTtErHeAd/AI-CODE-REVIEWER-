'use client'

import { motion } from 'framer-motion'
import { useSubscriptionQuery, useSubscriptionUsageQuery } from '@/src/hooks/api/useSubscriptions'

export default function SubscriptionsPage() {
  const subscriptionQuery = useSubscriptionQuery()
  const usageQuery = useSubscriptionUsageQuery()
  const subscription = subscriptionQuery.data
  const usage = usageQuery.data

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold font-[family-name:var(--font-space-grotesk)]">Subscriptions</h1>
        <p className="text-muted-foreground">Current plan and usage details</p>
      </motion.div>
      <div className="glass rounded-2xl p-6 border border-border/50 space-y-3">
        <p>Plan: <span className="font-semibold">{subscription?.plan ?? 'FREE'}</span></p>
        <p>Reviews used: <span className="font-semibold">{usage?.reviewsUsed ?? 0}</span></p>
        <p>Repositories used: <span className="font-semibold">{usage?.reposUsed ?? 0}</span></p>
      </div>
    </div>
  )
}
