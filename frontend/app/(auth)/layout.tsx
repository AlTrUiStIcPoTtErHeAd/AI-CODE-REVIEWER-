'use client'

import Link from 'next/link'
import { Sparkles } from 'lucide-react'
import { ParticleBackground } from '@/components/particle-background'
import { GlowingOrb } from '@/components/glowing-orb'
import type { ReactNode } from 'react'

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex">
      {/* Left Side - Illustration */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-card/30">
        <ParticleBackground variant="constellation" />
        <GlowingOrb color="cyan" size="xl" className="absolute top-1/4 left-1/4 opacity-40" />
        <GlowingOrb color="violet" size="lg" className="absolute bottom-1/4 right-1/4 opacity-30" />
        
        <div className="absolute inset-0 grid-pattern opacity-30" />
        
        <div className="relative z-10 flex flex-col justify-center items-center p-12 text-center">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 mb-12">
            <div className="relative">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan to-teal flex items-center justify-center">
                <Sparkles className="w-7 h-7 text-background" />
              </div>
              <div className="absolute inset-0 w-12 h-12 rounded-xl bg-gradient-to-br from-cyan to-teal blur-xl opacity-50" />
            </div>
            <span className="text-2xl font-bold font-[family-name:var(--font-space-grotesk)] tracking-tight">
              Code<span className="text-cyan">Sage</span>
            </span>
          </Link>
          
          <h1 className="text-3xl lg:text-4xl font-bold mb-4 font-[family-name:var(--font-space-grotesk)]">
            <span className="gradient-text">Intelligent</span> Code Reviews
          </h1>
          <p className="text-lg text-muted-foreground max-w-md mb-12">
            AI-powered code analysis, security scanning, and developer mentorship 
            for modern development teams.
          </p>
          
          {/* Feature Highlights */}
          <div className="space-y-4 text-left">
            {[
              'AI-powered code reviews in seconds',
              'Security vulnerability detection',
              'Personalized learning recommendations',
            ].map((feature, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-cyan" />
                <span className="text-muted-foreground">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-12 relative">
        <div className="absolute inset-0 grid-pattern opacity-10" />
        
        {/* Mobile Logo */}
        <Link href="/" className="lg:hidden absolute top-6 left-6 flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan to-teal flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-background" />
          </div>
          <span className="text-xl font-bold font-[family-name:var(--font-space-grotesk)]">
            Code<span className="text-cyan">Sage</span>
          </span>
        </Link>
        
        <div className="relative z-10 w-full max-w-md">
          {children}
        </div>
      </div>
    </div>
  )
}
