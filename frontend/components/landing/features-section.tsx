'use client'

import { motion } from 'framer-motion'
import { 
  Brain, 
  Shield, 
  GitPullRequest, 
  FolderGit2, 
  GraduationCap, 
  BarChart3,
  Code2,
  Zap,
  Lock
} from 'lucide-react'
import { cn } from '@/lib/utils'

const features = [
  {
    title: 'AI Code Review',
    description: 'Intelligent analysis powered by advanced AI models that understand context, patterns, and intent.',
    icon: Brain,
    color: 'cyan',
    gradient: 'from-cyan/20 to-teal/10',
  },
  {
    title: 'Security Scanning',
    description: 'Detect vulnerabilities, injection risks, and security anti-patterns in real-time before they reach production.',
    icon: Shield,
    color: 'emerald',
    gradient: 'from-emerald/20 to-green-500/10',
  },
  {
    title: 'PR Analysis',
    description: 'Automated pull request reviews with merge readiness scoring, complexity analysis, and actionable suggestions.',
    icon: GitPullRequest,
    color: 'violet',
    gradient: 'from-violet/20 to-indigo/10',
  },
  {
    title: 'Repository Insights',
    description: 'Deep analysis of your codebase health, architecture patterns, and improvement opportunities.',
    icon: FolderGit2,
    color: 'teal',
    gradient: 'from-teal/20 to-cyan/10',
  },
  {
    title: 'Developer Mentorship',
    description: 'Learn best practices with contextual explanations and tutorials tailored to your skill level.',
    icon: GraduationCap,
    color: 'amber',
    gradient: 'from-amber/20 to-orange-500/10',
  },
  {
    title: 'Team Analytics',
    description: 'Track team performance, code quality trends, collaboration metrics, and productivity insights.',
    icon: BarChart3,
    color: 'indigo',
    gradient: 'from-indigo/20 to-violet/10',
  },
]

const additionalFeatures = [
  { icon: Code2, label: 'Multi-language Support' },
  { icon: Zap, label: 'Real-time Analysis' },
  { icon: Lock, label: 'Enterprise Security' },
]

const colorMap = {
  cyan: 'text-cyan border-cyan/30 bg-cyan/10',
  emerald: 'text-emerald border-emerald/30 bg-emerald/10',
  violet: 'text-violet border-violet/30 bg-violet/10',
  teal: 'text-teal border-teal/30 bg-teal/10',
  amber: 'text-amber border-amber/30 bg-amber/10',
  indigo: 'text-indigo border-indigo/30 bg-indigo/10',
}

export function FeaturesSection() {
  return (
    <section id="features" className="relative py-24 lg:py-32 overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 grid-pattern opacity-20" />
      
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
            <Zap className="w-4 h-4 text-cyan" />
            <span className="text-sm font-medium text-cyan">Powerful Features</span>
          </motion.div>
          
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6 font-[family-name:var(--font-space-grotesk)]">
            <span className="text-foreground">Everything You Need to</span>
            <br />
            <span className="gradient-text">Ship Better Code</span>
          </h2>
          
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            A comprehensive suite of AI-powered tools designed to elevate your development workflow
            and ensure code quality at every stage.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ scale: 1.02, y: -5 }}
              className="group"
            >
              <div className={cn(
                'relative h-full glass rounded-2xl p-6 border border-border/50',
                'transition-all duration-300',
                'hover:border-opacity-100',
                `hover:border-${feature.color}/50`,
                'hover:shadow-[0_0_30px_rgba(34,211,238,0.1)]'
              )}>
                {/* Gradient Background on Hover */}
                <div className={cn(
                  'absolute inset-0 rounded-2xl bg-gradient-to-br opacity-0 transition-opacity duration-300',
                  feature.gradient,
                  'group-hover:opacity-100'
                )} />
                
                <div className="relative">
                  {/* Icon */}
                  <div className={cn(
                    'w-12 h-12 rounded-xl flex items-center justify-center mb-4 border',
                    colorMap[feature.color as keyof typeof colorMap]
                  )}>
                    <feature.icon className="w-6 h-6" />
                  </div>
                  
                  {/* Content */}
                  <h3 className="text-xl font-semibold mb-3 font-[family-name:var(--font-space-grotesk)]">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Additional Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex flex-wrap justify-center gap-6 mt-16"
        >
          {additionalFeatures.map((feature) => (
            <div
              key={feature.label}
              className="flex items-center gap-3 px-5 py-3 glass rounded-full border border-border/50"
            >
              <feature.icon className="w-5 h-5 text-cyan" />
              <span className="text-sm font-medium">{feature.label}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
