import {
  GraduationCap,
  Brain,
  Server,
  Rocket,
  Building2,
  type LucideIcon,
} from 'lucide-react'

export type ReviewMode = 'student' | 'interview' | 'production' | 'startup' | 'enterprise'

export interface ModeWidget {
  id: string
  title: string
  value: string | number
  change?: string
  changeType?: 'positive' | 'negative' | 'neutral'
  icon?: string
}

export interface ModeConfig {
  // Basic
  id: ReviewMode
  name: string
  title: string
  subtitle: string
  description: string
  route: string
  
  // Theme
  accentColor: string
  accentColorRgb: string
  glowColor: string
  gradient: string
  bgGradient: string
  borderColor: string
  textColor: string
  iconBg: string
  chartColors: string[]
  particleColor: string
  
  // Icon
  icon: LucideIcon
  iconName: string
  
  // Hero
  heroTitle: string
  heroDescription: string
  primaryCTA: string
  primaryCTAHref: string
  secondaryCTA: string
  secondaryCTAHref: string
  
  // Content
  widgets: ModeWidget[]
  emptyStateTitle: string
  emptyStateDescription: string
  
  // Analysis
  analysisLanguage: 'beginner' | 'technical' | 'enterprise'
  analysisFocus: string[]
  suggestionTone: 'friendly' | 'professional' | 'executive'
  
  // Testimonial style
  testimonialStyle: 'casual' | 'professional' | 'enterprise'
  
  // Dashboard preview
  dashboardPreviewStyle: 'playful' | 'focused' | 'industrial' | 'fast' | 'premium'
}

export const modeConfigs: Record<ReviewMode, ModeConfig> = {
  student: {
    id: 'student',
    name: 'Student',
    title: 'Student Mode',
    subtitle: 'Learning-focused code review',
    description: 'Beginner-friendly explanations with educational focus',
    route: '/student',
    
    accentColor: 'cyan',
    accentColorRgb: '6, 182, 212',
    glowColor: 'rgba(6, 182, 212, 0.5)',
    gradient: 'from-cyan via-teal to-emerald',
    bgGradient: 'from-cyan/20 via-teal/10 to-emerald/5',
    borderColor: 'border-cyan/30',
    textColor: 'text-cyan',
    iconBg: 'bg-cyan/10',
    chartColors: ['#06b6d4', '#14b8a6', '#10b981', '#34d399'],
    particleColor: '#06b6d4',
    
    icon: GraduationCap,
    iconName: 'GraduationCap',
    
    heroTitle: 'Learn Faster. Write Better Code.',
    heroDescription: 'Get beginner-friendly code reviews that help you understand mistakes, learn best practices, and grow your coding skills with clear explanations.',
    primaryCTA: 'Start Learning Review',
    primaryCTAHref: '/dashboard/review?mode=student',
    secondaryCTA: 'Explore Practice Problems',
    secondaryCTAHref: '/dashboard/practice',
    
    widgets: [
      { id: 'beginner-score', title: 'Beginner Error Score', value: 85, change: '+12%', changeType: 'positive' },
      { id: 'syntax-fixes', title: 'Syntax Fix Suggestions', value: 23, change: '5 new', changeType: 'neutral' },
      { id: 'learning-progress', title: 'Learning Progress', value: '68%', change: '+8%', changeType: 'positive' },
      { id: 'coding-streak', title: 'Coding Streak', value: '7 days', change: 'Best: 14', changeType: 'positive' },
      { id: 'concepts-learned', title: 'Concepts Learned', value: 42, change: '+3 this week', changeType: 'positive' },
      { id: 'practice-problems', title: 'Practice Problems', value: 156, change: '12 recommended', changeType: 'neutral' },
    ],
    
    emptyStateTitle: 'Ready to learn?',
    emptyStateDescription: 'Paste your code or upload files to get beginner-friendly feedback that helps you understand and improve.',
    
    analysisLanguage: 'beginner',
    analysisFocus: ['syntax', 'basics', 'readability', 'naming', 'structure'],
    suggestionTone: 'friendly',
    
    testimonialStyle: 'casual',
    dashboardPreviewStyle: 'playful',
  },
  
  interview: {
    id: 'interview',
    name: 'Interview',
    title: 'Interview Mode',
    subtitle: 'DSA-focused analysis',
    description: 'Competitive coding atmosphere with complexity analysis',
    route: '/interview',
    
    accentColor: 'violet',
    accentColorRgb: '139, 92, 246',
    glowColor: 'rgba(139, 92, 246, 0.5)',
    gradient: 'from-violet via-purple to-indigo',
    bgGradient: 'from-violet/20 via-purple/10 to-indigo/5',
    borderColor: 'border-violet/30',
    textColor: 'text-violet',
    iconBg: 'bg-violet/10',
    chartColors: ['#8b5cf6', '#a78bfa', '#6366f1', '#818cf8'],
    particleColor: '#8b5cf6',
    
    icon: Brain,
    iconName: 'Brain',
    
    heroTitle: 'Crack Coding Interviews Faster',
    heroDescription: 'Get DSA-optimized feedback, Big O analysis, edge case detection, and interviewer-style suggestions to ace your next coding interview.',
    primaryCTA: 'Start Interview Review',
    primaryCTAHref: '/dashboard/review?mode=interview',
    secondaryCTA: 'Practice Mock Problems',
    secondaryCTAHref: '/dashboard/practice/interview',
    
    widgets: [
      { id: 'interview-readiness', title: 'Interview Readiness', value: 78, change: '+5%', changeType: 'positive' },
      { id: 'time-complexity', title: 'Avg Time Complexity', value: 'O(n log n)', change: 'Good', changeType: 'positive' },
      { id: 'space-complexity', title: 'Avg Space Complexity', value: 'O(n)', change: 'Optimal', changeType: 'positive' },
      { id: 'brute-force', title: 'Brute Force Detected', value: 3, change: '2 optimizable', changeType: 'negative' },
      { id: 'edge-cases', title: 'Edge Cases Found', value: 12, change: '+4 detected', changeType: 'neutral' },
      { id: 'dsa-score', title: 'DSA Optimization', value: 82, change: '+7%', changeType: 'positive' },
    ],
    
    emptyStateTitle: 'Ready to practice?',
    emptyStateDescription: 'Paste your algorithm solution to get DSA analysis, complexity feedback, and interview-ready suggestions.',
    
    analysisLanguage: 'technical',
    analysisFocus: ['complexity', 'algorithms', 'edge-cases', 'optimization', 'dsa'],
    suggestionTone: 'professional',
    
    testimonialStyle: 'professional',
    dashboardPreviewStyle: 'focused',
  },
  
  production: {
    id: 'production',
    name: 'Production',
    title: 'Production Mode',
    subtitle: 'Ship-ready analysis',
    description: 'Industrial engineering focus on scalability and reliability',
    route: '/production',
    
    accentColor: 'blue',
    accentColorRgb: '59, 130, 246',
    glowColor: 'rgba(59, 130, 246, 0.5)',
    gradient: 'from-blue-500 via-slate-500 to-slate-600',
    bgGradient: 'from-blue-500/20 via-slate-500/10 to-slate-600/5',
    borderColor: 'border-blue-500/30',
    textColor: 'text-blue-500',
    iconBg: 'bg-blue-500/10',
    chartColors: ['#3b82f6', '#64748b', '#475569', '#94a3b8'],
    particleColor: '#3b82f6',
    
    icon: Server,
    iconName: 'Server',
    
    heroTitle: 'Ship Production-Ready Code',
    heroDescription: 'Get comprehensive analysis focused on scalability, reliability, deployment readiness, and maintainability for production systems.',
    primaryCTA: 'Start Production Review',
    primaryCTAHref: '/dashboard/review?mode=production',
    secondaryCTA: 'View Architecture Insights',
    secondaryCTAHref: '/dashboard/analytics/architecture',
    
    widgets: [
      { id: 'scalability', title: 'Scalability Score', value: 91, change: '+3%', changeType: 'positive' },
      { id: 'reliability', title: 'Reliability Score', value: 88, change: '+2%', changeType: 'positive' },
      { id: 'maintainability', title: 'Maintainability', value: 85, change: '+5%', changeType: 'positive' },
      { id: 'api-health', title: 'API Health Score', value: 94, change: 'Excellent', changeType: 'positive' },
      { id: 'logging', title: 'Logging Coverage', value: '78%', change: '+12%', changeType: 'positive' },
      { id: 'deploy-ready', title: 'Deploy Readiness', value: 96, change: '2 blockers', changeType: 'negative' },
    ],
    
    emptyStateTitle: 'Ready to ship?',
    emptyStateDescription: 'Paste your production code to get scalability analysis, architecture suggestions, and deployment readiness checks.',
    
    analysisLanguage: 'technical',
    analysisFocus: ['scalability', 'reliability', 'logging', 'error-handling', 'architecture'],
    suggestionTone: 'professional',
    
    testimonialStyle: 'professional',
    dashboardPreviewStyle: 'industrial',
  },
  
  startup: {
    id: 'startup',
    name: 'Startup',
    title: 'Startup Mode',
    subtitle: 'MVP-focused review',
    description: 'Fast-moving startup atmosphere focused on shipping quickly',
    route: '/startup',
    
    accentColor: 'amber',
    accentColorRgb: '245, 158, 11',
    glowColor: 'rgba(245, 158, 11, 0.5)',
    gradient: 'from-amber via-orange-500 to-yellow-500',
    bgGradient: 'from-amber/20 via-orange-500/10 to-yellow-500/5',
    borderColor: 'border-amber/30',
    textColor: 'text-amber',
    iconBg: 'bg-amber/10',
    chartColors: ['#f59e0b', '#f97316', '#eab308', '#fbbf24'],
    particleColor: '#f59e0b',
    
    icon: Rocket,
    iconName: 'Rocket',
    
    heroTitle: 'Ship Faster Without Overengineering',
    heroDescription: 'Get MVP-focused feedback that helps you ship quickly, avoid over-engineering, and build lightweight architecture that scales when needed.',
    primaryCTA: 'Start MVP Review',
    primaryCTAHref: '/dashboard/review?mode=startup',
    secondaryCTA: 'View Launch Suggestions',
    secondaryCTAHref: '/dashboard/launch',
    
    widgets: [
      { id: 'mvp-readiness', title: 'MVP Readiness', value: 89, change: '+8%', changeType: 'positive' },
      { id: 'complexity', title: 'Complexity Score', value: 'Low', change: 'Good', changeType: 'positive' },
      { id: 'ship-speed', title: 'Ship Speed Index', value: 94, change: 'Fast', changeType: 'positive' },
      { id: 'tech-debt', title: 'Tech Debt Estimate', value: '12%', change: 'Acceptable', changeType: 'neutral' },
      { id: 'overengineering', title: 'Overengineering Alerts', value: 2, change: '1 critical', changeType: 'negative' },
      { id: 'quick-wins', title: 'Quick Wins Found', value: 8, change: '3 high impact', changeType: 'positive' },
    ],
    
    emptyStateTitle: 'Ready to launch?',
    emptyStateDescription: 'Paste your MVP code to get speed-focused feedback, overengineering alerts, and quick wins for faster shipping.',
    
    analysisLanguage: 'technical',
    analysisFocus: ['simplicity', 'speed', 'pragmatism', 'mvp', 'quick-wins'],
    suggestionTone: 'friendly',
    
    testimonialStyle: 'casual',
    dashboardPreviewStyle: 'fast',
  },
  
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise',
    title: 'Enterprise Mode',
    subtitle: 'Compliance-focused review',
    description: 'Executive premium feel with governance and security focus',
    route: '/enterprise',
    
    accentColor: 'emerald',
    accentColorRgb: '16, 185, 129',
    glowColor: 'rgba(16, 185, 129, 0.5)',
    gradient: 'from-emerald via-green-600 to-teal',
    bgGradient: 'from-emerald/20 via-green-600/10 to-teal/5',
    borderColor: 'border-emerald/30',
    textColor: 'text-emerald',
    iconBg: 'bg-emerald/10',
    chartColors: ['#10b981', '#059669', '#14b8a6', '#34d399'],
    particleColor: '#10b981',
    
    icon: Building2,
    iconName: 'Building2',
    
    heroTitle: 'Build Secure, Compliant, Enterprise-Grade Systems',
    heroDescription: 'Get comprehensive analysis focused on governance, compliance, secure architecture, and large-scale engineering best practices.',
    primaryCTA: 'Start Enterprise Review',
    primaryCTAHref: '/dashboard/review?mode=enterprise',
    secondaryCTA: 'View Compliance Dashboard',
    secondaryCTAHref: '/dashboard/compliance',
    
    widgets: [
      { id: 'enterprise-readiness', title: 'Enterprise Readiness', value: 94, change: '+2%', changeType: 'positive' },
      { id: 'compliance', title: 'Compliance Score', value: 97, change: 'Excellent', changeType: 'positive' },
      { id: 'security-risk', title: 'Security Risk Level', value: 'Low', change: '2 items', changeType: 'positive' },
      { id: 'governance', title: 'Governance Check', value: '98%', change: 'Passing', changeType: 'positive' },
      { id: 'audit-logs', title: 'Audit Log Coverage', value: '95%', change: '+5%', changeType: 'positive' },
      { id: 'doc-quality', title: 'Documentation Quality', value: 88, change: '+7%', changeType: 'positive' },
    ],
    
    emptyStateTitle: 'Ready for enterprise?',
    emptyStateDescription: 'Paste your code to get compliance checks, security analysis, and enterprise-grade suggestions.',
    
    analysisLanguage: 'enterprise',
    analysisFocus: ['security', 'compliance', 'governance', 'audit', 'documentation'],
    suggestionTone: 'executive',
    
    testimonialStyle: 'enterprise',
    dashboardPreviewStyle: 'premium',
  },
}

export const reviewModes: ReviewMode[] = ['student', 'interview', 'production', 'startup', 'enterprise']

export function getModeConfig(mode: ReviewMode): ModeConfig {
  return modeConfigs[mode]
}

export function getModeByRoute(route: string): ReviewMode {
  const cleanRoute = route.replace(/^\//, '')
  if (reviewModes.includes(cleanRoute as ReviewMode)) {
    return cleanRoute as ReviewMode
  }
  return 'student' // Default
}
