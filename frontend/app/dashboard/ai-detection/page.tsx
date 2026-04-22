'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Brain, Play } from 'lucide-react'
import { AnimatedButton } from '@/components/animated-button'
import { aiDetectionApi } from '@/src/lib/api/aiDetection.api'
import { toast } from 'sonner'
import { useAppStore } from '@/stores/app-store'

export default function AiDetectionPage() {
  const { reviewMode } = useAppStore()
  const [code, setCode] = useState('')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold font-[family-name:var(--font-space-grotesk)]">AI Detection</h1>
        <p className="text-muted-foreground">Analyze AI vs human-generated code distribution ({reviewMode} mode)</p>
      </motion.div>
      <div className="glass rounded-2xl p-6 border border-border/50 space-y-4">
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="w-full h-48 p-4 rounded-xl bg-muted/40 border border-border/50"
          placeholder="Paste code to analyze..."
        />
        <AnimatedButton
          glow
          disabled={loading || !code.trim()}
          onClick={async () => {
            setLoading(true)
            try {
              const response = await aiDetectionApi.analyze({ code })
              setResult(response)
            } catch (error: any) {
              toast.error(error?.message ?? 'AI detection failed')
            } finally {
              setLoading(false)
            }
          }}
        >
          <Play className="w-4 h-4" />
          Analyze
        </AnimatedButton>
      </div>
      {result && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="glass rounded-xl p-4 border border-border/50">
            <p className="text-sm text-muted-foreground">AI Percentage</p>
            <p className="text-2xl font-bold text-cyan">{Math.round(result.aiPercentage ?? 0)}%</p>
          </div>
          <div className="glass rounded-xl p-4 border border-border/50">
            <p className="text-sm text-muted-foreground">Human Percentage</p>
            <p className="text-2xl font-bold text-emerald">{Math.round(result.humanPercentage ?? 0)}%</p>
          </div>
          <div className="glass rounded-xl p-4 border border-border/50">
            <p className="text-sm text-muted-foreground">Summary</p>
            <p className="text-sm">{result.summary ?? 'No summary available'}</p>
          </div>
        </div>
      )}
    </div>
  )
}
