'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Shield, Play } from 'lucide-react'
import { AnimatedButton } from '@/components/animated-button'
import { securityApi } from '@/src/lib/api/security.api'
import { toast } from 'sonner'
import { useAppStore } from '@/stores/app-store'

export default function SecurityPage() {
  const { reviewMode } = useAppStore()
  const [code, setCode] = useState('')
  const [report, setReport] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold font-[family-name:var(--font-space-grotesk)]">Security Scan</h1>
        <p className="text-muted-foreground">Run backend security scanning on code snippets ({reviewMode} mode)</p>
      </motion.div>
      <div className="glass rounded-2xl p-6 border border-border/50 space-y-4">
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="w-full h-48 p-4 rounded-xl bg-muted/40 border border-border/50"
          placeholder="Paste code to scan..."
        />
        <AnimatedButton
          glow
          disabled={loading || !code.trim()}
          onClick={async () => {
            setLoading(true)
            try {
              const next = await securityApi.scan({ code })
              setReport(next)
            } catch (error: any) {
              toast.error(error?.message ?? 'Security scan failed')
            } finally {
              setLoading(false)
            }
          }}
        >
          <Play className="w-4 h-4" />
          Scan
        </AnimatedButton>
      </div>
      {report && (
        <div className="glass rounded-xl p-4 border border-border/50 space-y-3">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald" />
            <p className="font-medium">Overall Score: {Math.round(report.overallScore ?? 0)}</p>
          </div>
          {(report.issues ?? []).map((issue: any, index: number) => (
            <div key={issue.id ?? index} className="p-3 rounded-lg bg-muted/30 border border-border/40">
              <p className="font-medium">{issue.title ?? issue.type ?? 'Issue'}</p>
              <p className="text-sm text-muted-foreground">{issue.message ?? issue.recommendation ?? 'No details'}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
