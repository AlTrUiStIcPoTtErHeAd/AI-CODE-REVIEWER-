'use client'

import { motion } from 'framer-motion'
import { ArrowRight, Github, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { AnimatedButton } from '@/components/animated-button'
import { GlowingOrb } from '@/components/glowing-orb'

export function CTASection() {
  return (
    <section className="relative py-24 lg:py-32 overflow-hidden">
      {/* Background Elements */}
      <GlowingOrb color="cyan" size="xl" className="absolute top-0 left-1/4 opacity-30" />
      <GlowingOrb color="violet" size="lg" className="absolute bottom-0 right-1/4 opacity-20" />
      <div className="absolute inset-0 grid-pattern opacity-20" />
      
      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-cyan/30 mb-8"
          >
            <Sparkles className="w-4 h-4 text-cyan" />
            <span className="text-sm font-medium text-cyan">Start Today</span>
          </motion.div>
          
          {/* Heading */}
          <h2 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold mb-6 font-[family-name:var(--font-space-grotesk)]">
            <span className="text-foreground">Ready to</span>{' '}
            <span className="gradient-text">Transform</span>
            <br />
            <span className="text-foreground">Your Code Reviews?</span>
          </h2>
          
          {/* Description */}
          <p className="text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            Join thousands of developers who ship better code faster. 
            Start your free trial today - no credit card required.
          </p>
          
          {/* CTAs */}
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/signup">
              <AnimatedButton size="lg" glow className="group">
                Get Started Free
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </AnimatedButton>
            </Link>
            <AnimatedButton variant="outline" size="lg" className="group">
              <Github className="w-5 h-5" />
              View on GitHub
            </AnimatedButton>
          </div>
          
          {/* Trust Text */}
          <p className="text-sm text-muted-foreground mt-8">
            Free forever for open source. 14-day trial for Pro features.
          </p>
        </motion.div>
      </div>
    </section>
  )
}
