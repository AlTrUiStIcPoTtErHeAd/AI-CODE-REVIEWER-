'use client'

import { motion } from 'framer-motion'
import { 
  GitBranch, 
  ScanLine, 
  Lightbulb, 
  Rocket,
  ArrowRight
} from 'lucide-react'

const steps = [
  {
    step: '01',
    title: 'Connect Repository',
    description: 'Link your GitHub repository or paste code directly. Support for all major languages.',
    icon: GitBranch,
    color: 'cyan',
  },
  {
    step: '02',
    title: 'AI Analysis',
    description: 'Our AI scans your code for issues, security vulnerabilities, and improvement opportunities.',
    icon: ScanLine,
    color: 'violet',
  },
  {
    step: '03',
    title: 'Get Insights',
    description: 'Receive detailed reports with actionable suggestions, explanations, and best practices.',
    icon: Lightbulb,
    color: 'amber',
  },
  {
    step: '04',
    title: 'Ship Confidently',
    description: 'Apply fixes, learn from AI mentor, and deploy with confidence knowing your code is solid.',
    icon: Rocket,
    color: 'emerald',
  },
]

const colorStyles = {
  cyan: {
    bg: 'bg-cyan/10',
    border: 'border-cyan/30',
    text: 'text-cyan',
    glow: 'shadow-[0_0_30px_rgba(34,211,238,0.2)]',
  },
  violet: {
    bg: 'bg-violet/10',
    border: 'border-violet/30',
    text: 'text-violet',
    glow: 'shadow-[0_0_30px_rgba(167,139,250,0.2)]',
  },
  amber: {
    bg: 'bg-amber/10',
    border: 'border-amber/30',
    text: 'text-amber',
    glow: 'shadow-[0_0_30px_rgba(251,191,36,0.2)]',
  },
  emerald: {
    bg: 'bg-emerald/10',
    border: 'border-emerald/30',
    text: 'text-emerald',
    glow: 'shadow-[0_0_30px_rgba(52,211,153,0.2)]',
  },
}

export function HowItWorksSection() {
  return (
    <section className="relative py-24 lg:py-32 overflow-hidden">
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
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6 font-[family-name:var(--font-space-grotesk)]">
            <span className="text-foreground">How It</span>{' '}
            <span className="gradient-text">Works</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Get started in minutes. Our streamlined workflow integrates seamlessly 
            with your existing development process.
          </p>
        </motion.div>

        {/* Timeline */}
        <div className="relative">
          {/* Connection Line */}
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-cyan via-violet via-amber to-emerald opacity-30" />
          
          {/* Steps */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => {
              const styles = colorStyles[step.color as keyof typeof colorStyles]
              
              return (
                <motion.div
                  key={step.step}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.15 }}
                  className="relative"
                >
                  {/* Arrow (hidden on last item) */}
                  {index < steps.length - 1 && (
                    <div className="hidden lg:block absolute top-12 -right-4 z-10">
                      <ArrowRight className={`w-6 h-6 ${styles.text} opacity-50`} />
                    </div>
                  )}
                  
                  <div className="text-center lg:text-left">
                    {/* Step Number & Icon */}
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      className={`
                        relative inline-flex items-center justify-center 
                        w-24 h-24 rounded-2xl mb-6
                        ${styles.bg} ${styles.border} border
                        ${styles.glow}
                      `}
                    >
                      <step.icon className={`w-10 h-10 ${styles.text}`} />
                      <span className={`absolute -top-3 -right-3 w-8 h-8 rounded-lg ${styles.bg} ${styles.border} border flex items-center justify-center text-sm font-bold ${styles.text}`}>
                        {step.step}
                      </span>
                    </motion.div>
                    
                    {/* Content */}
                    <h3 className="text-xl font-semibold mb-3 font-[family-name:var(--font-space-grotesk)]">
                      {step.title}
                    </h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
