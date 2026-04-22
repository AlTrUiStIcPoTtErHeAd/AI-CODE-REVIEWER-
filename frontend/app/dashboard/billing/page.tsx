'use client'

import { motion } from 'framer-motion'
import {
  CreditCard,
  Check,
  Download,
  Zap,
} from 'lucide-react'
import { AnimatedButton } from '@/components/animated-button'
import { cn } from '@/lib/utils'
import {
  useSubscriptionQuery,
  useSubscriptionUsageQuery,
  useUpgradeSubscriptionMutation,
} from '@/src/hooks/api/useSubscriptions'
import { toast } from 'sonner'

const invoices = [
  { id: '1', date: 'Mar 1, 2024', amount: '$29.00', status: 'Paid' },
  { id: '2', date: 'Feb 1, 2024', amount: '$29.00', status: 'Paid' },
  { id: '3', date: 'Jan 1, 2024', amount: '$29.00', status: 'Paid' },
]

const pricingPlans = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    features: ['Basic reviews', 'Limited repositories', 'Community support'],
    cta: 'Downgrade',
  },
  {
    name: 'Pro',
    price: '$29',
    period: 'month',
    features: ['Unlimited reviews', '20 repositories', 'Advanced scanning'],
    cta: 'Current Plan',
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: 'month',
    features: ['Everything in Pro', 'Unlimited repositories', 'Dedicated support'],
    cta: 'Upgrade',
  },
]

export default function BillingPage() {
  const subscriptionQuery = useSubscriptionQuery()
  const usageQuery = useSubscriptionUsageQuery()
  const upgradeMutation = useUpgradeSubscriptionMutation()
  const subscription = subscriptionQuery.data
  const usage = usageQuery.data

  if (subscriptionQuery.isLoading || usageQuery.isLoading) {
    return <div className="h-64 rounded-2xl bg-muted/30 animate-pulse" />
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl lg:text-3xl font-bold font-[family-name:var(--font-space-grotesk)]">
          Billing
        </h1>
        <p className="text-muted-foreground mt-1">
          Manage your subscription and billing information
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Current Plan */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 glass rounded-2xl p-6 border border-cyan/30"
        >
          <div className="flex items-start justify-between mb-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-5 h-5 text-cyan" />
                <h2 className="text-lg font-semibold font-[family-name:var(--font-space-grotesk)]">
                  {subscription?.plan ?? 'FREE'} Plan
                </h2>
              </div>
              <p className="text-muted-foreground">Your current subscription</p>
            </div>
            <span className="text-3xl font-bold text-cyan font-[family-name:var(--font-space-grotesk)]">
              {subscription?.plan === 'PRO' ? '$29' : subscription?.plan === 'ENTERPRISE' ? 'Custom' : '$0'}
              <span className="text-lg font-normal text-muted-foreground">/mo</span>
            </span>
          </div>

          {/* Usage Stats */}
          <div className="grid sm:grid-cols-3 gap-4 mb-6">
            <div className="p-4 rounded-xl bg-muted/30">
              <p className="text-sm text-muted-foreground mb-1">Reviews Used</p>
              <p className="text-2xl font-bold">
                {usage?.reviewsUsed ?? 0}
                <span className="text-muted-foreground text-sm font-normal"> / Plan limit</span>
              </p>
            </div>
            <div className="p-4 rounded-xl bg-muted/30">
              <p className="text-sm text-muted-foreground mb-1">Repositories</p>
              <p className="text-2xl font-bold">
                {usage?.reposUsed ?? 0}
                <span className="text-muted-foreground text-sm font-normal"> / Plan limit</span>
              </p>
              <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
                <div className="h-full w-[50%] bg-cyan rounded-full" />
              </div>
            </div>
            <div className="p-4 rounded-xl bg-muted/30">
              <p className="text-sm text-muted-foreground mb-1">Team Members</p>
              <p className="text-2xl font-bold">0<span className="text-muted-foreground text-sm font-normal"> / 10</span></p>
              <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
                <div className="h-full w-[40%] bg-emerald rounded-full" />
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <AnimatedButton variant="outline">
              Change Plan
            </AnimatedButton>
            <AnimatedButton variant="ghost" className="text-destructive hover:text-destructive">
              Cancel Subscription
            </AnimatedButton>
          </div>
        </motion.div>

        {/* Payment Method */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-2xl p-6 border border-border/50"
        >
          <h2 className="text-lg font-semibold mb-4 font-[family-name:var(--font-space-grotesk)]">
            Payment Method
          </h2>
          
          <div className="p-4 rounded-xl bg-muted/30 flex items-center gap-4 mb-4">
            <div className="w-12 h-8 rounded bg-gradient-to-r from-[#1a1f71] to-[#5b4dc7] flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-medium">•••• •••• •••• 4242</p>
              <p className="text-sm text-muted-foreground">Expires 12/25</p>
            </div>
          </div>

          <AnimatedButton variant="outline" className="w-full">
            Update Payment Method
          </AnimatedButton>
        </motion.div>
      </div>

      {/* Pricing Plans */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h2 className="text-lg font-semibold mb-4 font-[family-name:var(--font-space-grotesk)]">
          Available Plans
        </h2>
        <div className="grid md:grid-cols-3 gap-4">
          {pricingPlans.map((plan) => (
            <div
              key={plan.name}
              className={cn(
                'glass rounded-2xl p-6 border transition-all',
                plan.name === 'Pro' 
                  ? 'border-cyan/50 ring-1 ring-cyan/20' 
                  : 'border-border/50 hover:border-border'
              )}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">{plan.name}</h3>
                {plan.name === 'Pro' && (
                  <span className="px-2 py-1 rounded-lg bg-cyan/20 text-cyan text-xs font-medium">
                    Current
                  </span>
                )}
              </div>
              <p className="text-2xl font-bold mb-4">
                {plan.price}
                <span className="text-sm font-normal text-muted-foreground">/{plan.period}</span>
              </p>
              <ul className="space-y-2 mb-6">
                {plan.features.slice(0, 4).map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Check className="w-4 h-4 text-emerald" />
                    {feature}
                  </li>
                ))}
              </ul>
              <AnimatedButton
                variant={plan.name === 'Pro' ? 'secondary' : 'outline'}
                className="w-full"
                disabled={plan.name === 'Pro'}
                onClick={async () => {
                  if (plan.name === 'Free') {
                    await upgradeMutation.mutateAsync('FREE')
                    toast.success('Plan updated')
                  } else if (plan.name === 'Pro') {
                    await upgradeMutation.mutateAsync('PRO')
                    toast.success('Plan updated')
                  } else {
                    await upgradeMutation.mutateAsync('ENTERPRISE')
                    toast.success('Plan updated')
                  }
                }}
              >
                {plan.name === 'Pro' ? 'Current Plan' : plan.cta}
              </AnimatedButton>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Billing History */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass rounded-2xl border border-border/50 overflow-hidden"
      >
        <div className="p-6 border-b border-border/50">
          <h2 className="text-lg font-semibold font-[family-name:var(--font-space-grotesk)]">
            Billing History
          </h2>
        </div>
        <div className="divide-y divide-border/50">
          {invoices.map((invoice) => (
            <div key={invoice.id} className="flex items-center justify-between p-4 hover:bg-accent/30 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-muted/50 flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-medium">{invoice.date}</p>
                  <p className="text-sm text-muted-foreground">Invoice #{invoice.id}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-semibold">{invoice.amount}</span>
                <span className="px-2 py-1 rounded-lg bg-emerald/20 text-emerald text-xs font-medium">
                  {invoice.status}
                </span>
                <button className="p-2 rounded-lg hover:bg-accent transition-colors">
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
