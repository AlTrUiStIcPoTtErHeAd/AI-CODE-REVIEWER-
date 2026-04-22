'use client'

import { motion } from 'framer-motion'
import { Check, Sparkles } from 'lucide-react'
import { AnimatedButton } from '@/components/animated-button'
import { cn } from '@/lib/utils'

const pricingPlans = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Perfect for individual developers',
    features: ['50 reviews per month', '3 repositories', 'Basic security scanning', 'Community support'],
    cta: 'Get Started',
    popular: false,
  },
  {
    name: 'Pro',
    price: '$29',
    period: 'month',
    description: 'For professional developers',
    features: ['Unlimited reviews', '20 repositories', 'Advanced security scanning', 'Priority support'],
    cta: 'Start Free Trial',
    popular: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: 'month',
    description: 'For large teams and organizations',
    features: ['Everything in Pro', 'Unlimited repositories', 'SLA guarantee', 'Dedicated support'],
    cta: 'Contact Sales',
    popular: false,
  },
]

export function PricingSection() {
  return (
    <section id="pricing" className="relative py-24 lg:py-32 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-card/30 to-background" />
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-cyan/30 mb-6"
          >
            <Sparkles className="w-4 h-4 text-cyan" />
            <span className="text-sm font-medium text-cyan">Simple Pricing</span>
          </motion.div>
          
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6 font-[family-name:var(--font-space-grotesk)]">
            <span className="text-foreground">Choose Your</span>{' '}
            <span className="gradient-text">Plan</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Start free and scale as you grow. All plans include core features with no hidden fees.
          </p>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {pricingPlans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ scale: plan.popular ? 1.02 : 1.01, y: -5 }}
              className={cn(
                'relative',
                plan.popular && 'z-10'
              )}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-cyan to-teal text-background text-sm font-medium">
                  Most Popular
                </div>
              )}
              
              <div className={cn(
                'relative h-full glass rounded-2xl p-8 border transition-all duration-300',
                plan.popular 
                  ? 'border-cyan/50 shadow-[0_0_40px_rgba(34,211,238,0.15)]' 
                  : 'border-border/50 hover:border-border'
              )}>
                {/* Plan Header */}
                <div className="mb-6">
                  <h3 className="text-xl font-bold mb-2 font-[family-name:var(--font-space-grotesk)]">
                    {plan.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">{plan.description}</p>
                </div>
                
                {/* Price */}
                <div className="mb-6">
                  <span className={cn(
                    'text-4xl font-bold font-[family-name:var(--font-space-grotesk)]',
                    plan.popular ? 'text-cyan' : 'text-foreground'
                  )}>
                    {plan.price}
                  </span>
                  <span className="text-muted-foreground">/{plan.period}</span>
                </div>
                
                {/* Features */}
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <Check className={cn(
                        'w-5 h-5 mt-0.5 shrink-0',
                        plan.popular ? 'text-cyan' : 'text-emerald'
                      )} />
                      <span className="text-sm text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
                
                {/* CTA */}
                <AnimatedButton
                  variant={plan.popular ? 'primary' : 'outline'}
                  glow={plan.popular}
                  className="w-full"
                >
                  {plan.cta}
                </AnimatedButton>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
