'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Play,
  Upload,
  FileCode,
  Folder,
  ChevronRight,
  ChevronDown,
  AlertTriangle,
  Shield,
  Zap,
  BookOpen,
  Lightbulb,
  Check,
  X,
  Copy,
  RotateCcw,
  Download,
  Share2,
  Code2,
  GitBranch,
  GitPullRequest,
  History,
  Link as LinkIcon,
  Clock,
  Trash2,
  Plus,
  ArrowRight,
  FileUp,
  Globe,
  RefreshCw,
  ExternalLink,
  Search,
  Star,
  FolderGit2,
  CheckCircle2,
  AlertCircle,
  Info,
} from 'lucide-react'
import Editor from '@monaco-editor/react'
import { AnimatedButton } from '@/components/animated-button'
import { ScoreRing } from '@/components/score-ring'
import { useAppStore } from '@/stores/app-store'
import { getModeConfig } from '@/lib/mode-config'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { useGenerateReviewMutation, useReviewHistoryQuery } from '@/src/hooks/api/useReviews'
import { useRepositoriesQuery } from '@/src/hooks/api/useRepositories'
import { useDashboardAnalyticsQuery } from '@/src/hooks/api/useAnalytics'
import { aiDetectionApi } from '@/src/lib/api/aiDetection.api'
import { securityApi } from '@/src/lib/api/security.api'
import { Review, ReviewIssue } from '@/src/lib/api/reviews.api'

type InputMode = 'paste' | 'upload' | 'repository' | 'pull-request' | 'gist' | 'history' | 'continue'

const sampleCode = `// Paste your code here or select another input method
// Supports JavaScript, TypeScript, Java, and more!

// === JAVASCRIPT/TYPESCRIPT EXAMPLE ===
function processUserInput(input) {
  eval(input); // Security vulnerability
  document.body.innerHTML = input; // XSS vulnerability
  const query = "SELECT * FROM users WHERE id='" + input + "'"; // SQL injection
  const API_KEY = "sk-1234567890abcdef"; // Hardcoded secret
}

// === JAVA EXAMPLE (paste this to test Java analysis) ===
/*
public class UserService {
    public String password = "admin123"; // Public sensitive field
    private String apiKey = "sk-secret-key-12345"; // Hardcoded secret
    
    public User findUser(String userId) {
        // SQL Injection vulnerability
        String query = "SELECT * FROM users WHERE id = '" + userId + "'";
        Statement stmt = connection.createStatement();
        ResultSet rs = stmt.executeQuery(query);
        
        // String comparison with ==
        String name = "test";
        if (name == "test") { // Should use .equals()
            System.out.println("Found!"); // System.out in production
        }
        
        // Potential division by zero
        int result = 100 / count;
        
        // Missing null check - potential NPE
        return userRepo.findById(userId).getName();
    }
    
    // Too many parameters
    public void createUser(String name, String email, String phone, String address, String city, String country, String zip) {
        // Empty catch block
        try {
            // do something
        } catch (Exception e) { }
    }
}
*/
`

const inputModes: { id: InputMode; label: string; icon: typeof Code2; color: string }[] = [
  { id: 'paste', label: 'Paste Code', icon: Code2, color: 'cyan' },
  { id: 'upload', label: 'Upload Files', icon: Upload, color: 'amber' },
  { id: 'repository', label: 'Connect Repo', icon: GitBranch, color: 'violet' },
  { id: 'pull-request', label: 'Pull Request', icon: GitPullRequest, color: 'teal' },
  { id: 'gist', label: 'GitHub Gist', icon: LinkIcon, color: 'indigo' },
  { id: 'history', label: 'History', icon: History, color: 'emerald' },
  { id: 'continue', label: 'Continue Last', icon: RefreshCw, color: 'orange' },
]

const analysisSteps = [
  'Parsing code structure...',
  'Running AI review...',
  'Scanning for security issues...',
  'Calculating quality metrics...',
  'Preparing recommendations...',
]

const toSeverity = (value?: string): 'critical' | 'warning' | 'info' | 'suggestion' => {
  if (!value) return 'info'
  if (value === 'CRITICAL' || value === 'HIGH') return 'critical'
  if (value === 'MEDIUM') return 'warning'
  if (value === 'LOW') return 'info'
  return 'suggestion'
}

const severityConfig = {
  critical: { 
    bg: 'bg-destructive/20', 
    text: 'text-destructive', 
    border: 'border-destructive/30',
    icon: AlertCircle,
  },
  warning: { 
    bg: 'bg-amber/20', 
    text: 'text-amber', 
    border: 'border-amber/30',
    icon: AlertTriangle,
  },
  info: { 
    bg: 'bg-cyan/20', 
    text: 'text-cyan', 
    border: 'border-cyan/30',
    icon: Info,
  },
  suggestion: { 
    bg: 'bg-violet/20', 
    text: 'text-violet', 
    border: 'border-violet/30',
    icon: Lightbulb,
  },
}

interface FileNode {
  name: string
  type: 'file' | 'folder'
  active?: boolean
  expanded?: boolean
  children?: FileNode[]
  content?: string
}

interface UploadedFile {
  id: string
  name: string
  content: string
  language: string
  size: number
}

interface AnalysisResult {
  overallScore: number
  summary: string
  issues: Array<{
    id: string
    title: string
    description: string
    severity: 'critical' | 'warning' | 'info' | 'suggestion'
    category: 'security' | 'performance' | 'style' | 'logic' | 'dsa'
    lineNumber: number
    lineContent: string
    suggestedFix: string
    fixedCode: string
    whyItMatters?: string
  }>
  securityScore: number
  maintainabilityScore: number
  performanceScore: number
  complexityScore: number
  modeSpecificMetrics: Record<string, string | number>
  recommendations: string[]
  modeSpecificSuggestions: string[]
}

function FileTreeItem({ 
  node, 
  depth = 0,
  onSelect,
}: { 
  node: FileNode
  depth?: number
  onSelect: (node: FileNode) => void
}) {
  const [expanded, setExpanded] = useState(node.expanded)
  const isFolder = node.type === 'folder'

  return (
    <div>
      <button
        onClick={() => {
          if (isFolder) {
            setExpanded(!expanded)
          } else {
            onSelect(node)
          }
        }}
        className={cn(
          'w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-sm transition-colors',
          'hover:bg-accent/50',
          node.active && 'bg-accent text-cyan'
        )}
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
      >
        {isFolder ? (
          expanded ? (
            <ChevronDown className="w-4 h-4 shrink-0" />
          ) : (
            <ChevronRight className="w-4 h-4 shrink-0" />
          )
        ) : (
          <FileCode className="w-4 h-4 shrink-0 text-muted-foreground" />
        )}
        {isFolder && <Folder className="w-4 h-4 shrink-0 text-amber" />}
        <span className="truncate">{node.name}</span>
      </button>
      {isFolder && expanded && node.children && (
        <div>
          {node.children.map((child, i) => (
            <FileTreeItem key={i} node={child} depth={depth + 1} onSelect={onSelect} />
          ))}
        </div>
      )}
    </div>
  )
}

export default function ReviewWorkspacePage() {
  const searchParams = useSearchParams()
  const initialMode = (searchParams.get('mode') as InputMode) || 'paste'
  
  const [inputMode, setInputMode] = useState<InputMode>(initialMode)
  const [activeTab, setActiveTab] = useState('issues')
  const [code, setCode] = useState(sampleCode)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisProgress, setAnalysisProgress] = useState(0)
  const [currentStep, setCurrentStep] = useState('')
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null)
  const [showResults, setShowResults] = useState(false)
  const [dismissedIssues, setDismissedIssues] = useState<Set<string>>(new Set())
  
  const { reviewMode } = useAppStore()
  const modeConfig = getModeConfig(reviewMode)
  const repositoriesQuery = useRepositoriesQuery()
  const reviewHistoryQuery = useReviewHistoryQuery()
  const generateReviewMutation = useGenerateReviewMutation()
  
  // Upload state
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [selectedFile, setSelectedFile] = useState<UploadedFile | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [dragActive, setDragActive] = useState(false)
  
  // Repository state
  const [repoUrl, setRepoUrl] = useState('')
  const [connectedRepos, setConnectedRepos] = useState<any[]>([])
  const [selectedRepo, setSelectedRepo] = useState<any | null>(null)
  
  // PR state
  const [prUrl, setPrUrl] = useState('')
  const [selectedPR, setSelectedPR] = useState<any | null>(null)
  
  // Gist state
  const [gistUrl, setGistUrl] = useState('')
  const [loadingGist, setLoadingGist] = useState(false)
  
  // History state
  const reviewHistory = reviewHistoryQuery.data ?? []
  
  // Last review state
  const [lastReview] = useState({
    code: `// Last reviewed code from 2 hours ago
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}`,
    name: 'fibonacci.js',
    mode: 'interview' as const,
    timestamp: '2 hours ago',
  })

  const availableRepos = [...connectedRepos, ...(repositoriesQuery.data ?? [])]
  const prCandidates = (reviewHistoryQuery.data ?? []).map((review) => ({
    id: review.id,
    number: 0,
    title: review.repository?.name ? `Review for ${review.repository.name}` : `Review ${review.id}`,
    author: 'CodeSage',
    authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=codesage',
    repository: review.repository?.name ?? 'Repository',
    additions: 0,
    deletions: 0,
    changedFiles: (review.issues?.length ?? 0) || 1,
    createdAt: new Date(review.createdAt).toLocaleString(),
  }))

  // Tab configuration based on analysis
  const tabs = [
    { id: 'summary', label: 'Summary', icon: BookOpen },
    { 
      id: 'issues', 
      label: 'Issues', 
      icon: AlertTriangle, 
      count: analysisResult ? analysisResult.issues.filter(i => !dismissedIssues.has(i.id)).length : 0 
    },
    { 
      id: 'security', 
      label: 'Security', 
      icon: Shield, 
      count: analysisResult ? analysisResult.issues.filter(i => i.category === 'security' && !dismissedIssues.has(i.id)).length : 0 
    },
    { id: 'performance', label: 'Performance', icon: Zap },
    { id: 'learning', label: 'Learning', icon: Lightbulb },
  ]

  const handleAnalyze = async () => {
    if (!code.trim()) {
      toast.error('Please enter some code to analyze')
      return
    }
    
    setIsAnalyzing(true)
    setAnalysisProgress(0)
    setShowResults(false)
    setDismissedIssues(new Set())
    
    // Animate through analysis steps
    for (let i = 0; i < analysisSteps.length; i++) {
      setCurrentStep(analysisSteps[i])
      setAnalysisProgress(((i + 1) / analysisSteps.length) * 100)
      await new Promise(resolve => setTimeout(resolve, 300))
    }
    
    const backendMode = reviewMode.toUpperCase()
    let finalResult: AnalysisResult | null = null
    try {
      const review = await generateReviewMutation.mutateAsync({
        code,
        mode: backendMode,
        repositoryId: selectedRepo?.id,
        fileName: selectedFile?.name,
      })
      const aiResult = await aiDetectionApi.analyze({ code, repositoryId: selectedRepo?.id }).catch(() => null)
      const securityResult = await securityApi.scan({ code, repositoryId: selectedRepo?.id }).catch(() => null)

      const mapped: AnalysisResult = {
        overallScore: Math.round(review.overallScore ?? 0),
        summary: review.summary ?? 'Review completed successfully.',
        issues: (review.issues ?? []).map((issue) => ({
          id: issue.id,
          title: issue.type,
          description: issue.message,
          severity: toSeverity(issue.severity),
          category: issue.type?.toLowerCase().includes('security') ? 'security' : 'logic',
          lineNumber: issue.line || 1,
          lineContent: issue.message,
          suggestedFix: issue.suggestedFix ?? 'Review suggested fix',
          fixedCode: issue.correctedCode ?? '// Suggested fix not available',
          whyItMatters: issue.message,
        })),
        securityScore: Math.round(review.securityScore ?? securityResult?.overallScore ?? 0),
        maintainabilityScore: Math.round(review.maintainabilityScore ?? 0),
        performanceScore: Math.round(review.qualityScore ?? 0),
        complexityScore: Math.round(100 - (review.bugProbability ?? 0)),
        modeSpecificMetrics: {
          Verdict: review.verdict ?? 'N/A',
          'AI Dependency': `${Math.round(aiResult?.aiPercentage ?? 0)}%`,
          'Human-Written': `${Math.round(aiResult?.humanPercentage ?? 0)}%`,
        },
        recommendations: [
          'Review identified issues and apply suggested fixes.',
          'Prioritize critical and high-severity items first.',
        ],
        modeSpecificSuggestions: [
          'Use the security and performance tabs to triage findings.',
          'Re-run analysis after applying fixes.',
        ],
      }
      finalResult = mapped
      setAnalysisResult(mapped)
    } catch (error: any) {
      toast.error(error?.message ?? 'Review generation failed')
      setIsAnalyzing(false)
      return
    }
    
    setIsAnalyzing(false)
    setShowResults(true)
    
    // Show toast with summary
    if (finalResult && finalResult.issues.length > 0) {
      const criticalCount = finalResult.issues.filter(i => i.severity === 'critical').length
      if (criticalCount > 0) {
        toast.error(`Found ${criticalCount} critical issue${criticalCount > 1 ? 's' : ''} that need attention`)
      } else {
        toast.warning('Review completed with suggestions')
      }
    } else {
      toast.success('Code looks good! No major issues found.')
    }
  }

  const handleApplyFix = (issue: AnalysisResult['issues'][number]) => {
    // Replace the problematic line with the fixed code
    const lines = code.split('\n')
    const lineIndex = issue.lineNumber - 1
    
    if (lineIndex >= 0 && lineIndex < lines.length) {
      // Simple replacement - in a real app, this would be more sophisticated
      lines[lineIndex] = issue.fixedCode.split('\n')[0] || `// Fixed: ${issue.title}`
      setCode(lines.join('\n'))
      setDismissedIssues(prev => new Set([...prev, issue.id]))
      
      toast.success(`Applied fix for: ${issue.title}`)
      
    }
  }

  const handleCopyFix = (issue: AnalysisResult['issues'][number]) => {
    navigator.clipboard.writeText(issue.fixedCode)
    toast.success('Fixed code copied to clipboard')
  }

  const handleDismissIssue = (issueId: string) => {
    setDismissedIssues(prev => new Set([...prev, issueId]))
    toast.info('Issue dismissed')
  }

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files)
    }
  }, [])

  const handleFiles = async (files: FileList) => {
    const newFiles: UploadedFile[] = []
    
    for (const file of Array.from(files)) {
      if (file.type.includes('text') || 
          file.name.match(/\.(js|jsx|ts|tsx|py|java|go|rs|cpp|c|css|html|json|md)$/)) {
        const content = await file.text()
        const ext = file.name.split('.').pop() || 'txt'
        const languageMap: Record<string, string> = {
          js: 'javascript',
          jsx: 'javascript',
          ts: 'typescript',
          tsx: 'typescript',
          py: 'python',
          java: 'java',
          go: 'go',
          rs: 'rust',
          cpp: 'cpp',
          c: 'c',
          css: 'css',
          html: 'html',
          json: 'json',
          md: 'markdown',
        }
        
        newFiles.push({
          id: Math.random().toString(36).substring(7),
          name: file.name,
          content,
          language: languageMap[ext] || 'plaintext',
          size: file.size,
        })
      }
    }
    
    setUploadedFiles(prev => [...prev, ...newFiles])
    if (newFiles.length > 0 && !selectedFile) {
      setSelectedFile(newFiles[0])
      setCode(newFiles[0].content)
      setAnalysisResult(null)
      setShowResults(false)
    }
  }

  const handleFileSelect = (file: UploadedFile) => {
    setSelectedFile(file)
    setCode(file.content)
    setAnalysisResult(null)
    setShowResults(false)
  }

  const handleRemoveFile = (id: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== id))
    if (selectedFile?.id === id) {
      setSelectedFile(null)
      setCode(sampleCode)
    }
  }

  const handleConnectRepo = () => {
    if (repoUrl.trim()) {
      const newRepo = {
        id: Math.random().toString(36).substring(7),
        name: repoUrl.split('/').pop() || 'new-repo',
        githubUrl: repoUrl,
        description: 'Connected repository',
        mainLanguage: 'Unknown',
      }
      setConnectedRepos(prev => [...prev, newRepo])
      setRepoUrl('')
      toast.success('Repository connected!')
    }
  }

  const handleLoadGist = async () => {
    if (!gistUrl.trim()) return
    setLoadingGist(true)
    await new Promise(resolve => setTimeout(resolve, 1500))
    setCode(`// Loaded from GitHub Gist: ${gistUrl}
// This is simulated gist content

export function calculateSum(arr: number[]): number {
  return arr.reduce((acc, curr) => acc + curr, 0);
}

export function filterEven(arr: number[]): number[] {
  return arr.filter(n => n % 2 === 0);
}`)
    setInputMode('paste')
    setLoadingGist(false)
    setAnalysisResult(null)
    setShowResults(false)
    toast.success('Gist loaded!')
  }

  const handleContinueLast = () => {
    setCode(lastReview.code)
    setInputMode('paste')
    setAnalysisResult(null)
    setShowResults(false)
  }

  const handleSelectHistoryItem = (review: Review) => {
    setCode(`// Loaded from history review
// Original review score: ${Math.round(review.overallScore)}
// Reviewed: ${new Date(review.createdAt).toLocaleString()}

function example() {
  return 'Restored review ${review.id}';
}`)
    setInputMode('paste')
    setAnalysisResult(null)
    setShowResults(false)
  }

  const handleReset = () => {
    setCode(sampleCode)
    setAnalysisResult(null)
    setShowResults(false)
    setDismissedIssues(new Set())
  }

  // Build file tree from uploaded files
  const buildFileTree = (): FileNode[] => {
    if (uploadedFiles.length === 0) return []
    
    return [{
      name: 'Uploaded Files',
      type: 'folder',
      expanded: true,
      children: uploadedFiles.map(file => ({
        name: file.name,
        type: 'file' as const,
        active: selectedFile?.id === file.id,
        content: file.content,
      })),
    }]
  }

  // Get filtered issues based on active tab
  const getFilteredIssues = () => {
    if (!analysisResult) return []
    
    let filtered = analysisResult.issues.filter(i => !dismissedIssues.has(i.id))
    
    if (activeTab === 'security') {
      filtered = filtered.filter(i => i.category === 'security')
    } else if (activeTab === 'performance') {
      filtered = filtered.filter(i => i.category === 'performance' || i.category === 'dsa')
    }
    
    return filtered
  }

  const renderInputPanel = () => {
    switch (inputMode) {
      case 'paste':
        return (
          <div className="flex-1 flex flex-col">
            <div className="flex items-center justify-between p-3 border-b border-border/50">
              <div className="flex items-center gap-2">
                <FileCode className="w-4 h-4 text-cyan" />
                <span className="text-sm font-medium">Code Editor</span>
              </div>
              <div className="flex items-center gap-2">
                <select className="px-3 py-1.5 rounded-lg bg-muted/50 border border-border/50 text-sm">
                  <option>TypeScript</option>
                  <option>JavaScript</option>
                  <option>Python</option>
                  <option>Java</option>
                  <option>Go</option>
                  <option>Rust</option>
                </select>
              </div>
            </div>
            <div className="flex-1 relative">
              {/* Scanning overlay during analysis */}
              <AnimatePresence>
                {isAnalyzing && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 z-10 pointer-events-none"
                  >
                    {/* Scan line */}
                    <motion.div
                      initial={{ top: 0 }}
                      animate={{ top: '100%' }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                      className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan to-transparent opacity-50"
                    />
                  </motion.div>
                )}
              </AnimatePresence>
              
              <Editor
                height="100%"
                defaultLanguage="typescript"
                theme="vs-dark"
                value={code}
                onChange={(value) => {
                  setCode(value || '')
                  // Clear previous analysis when code changes
                  if (analysisResult) {
                    setAnalysisResult(null)
                    setShowResults(false)
                  }
                }}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  padding: { top: 16 },
                }}
              />
            </div>
          </div>
        )

      case 'upload':
        return (
          <div className="flex-1 flex flex-col">
            <div className="p-4 border-b border-border/50">
              <h3 className="font-medium mb-1">Upload Code Files</h3>
              <p className="text-sm text-muted-foreground">Drag and drop files or click to browse</p>
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto">
              {/* Drop Zone */}
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  'relative flex flex-col items-center justify-center p-8 rounded-xl border-2 border-dashed transition-all cursor-pointer mb-4',
                  dragActive
                    ? 'border-cyan bg-cyan/5'
                    : 'border-border/50 hover:border-cyan/50 hover:bg-accent/30'
                )}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".js,.jsx,.ts,.tsx,.py,.java,.go,.rs,.cpp,.c,.css,.html,.json,.md,.txt"
                  onChange={(e) => e.target.files && handleFiles(e.target.files)}
                  className="hidden"
                />
                <FileUp className={cn('w-12 h-12 mb-3', dragActive ? 'text-cyan' : 'text-muted-foreground')} />
                <p className="font-medium mb-1">Drop files here</p>
                <p className="text-sm text-muted-foreground text-center">
                  Supports .js, .ts, .tsx, .py, .java, .go, .rs, .cpp, and more
                </p>
              </div>

              {/* Uploaded Files List */}
              {uploadedFiles.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground mb-2">
                    Uploaded Files ({uploadedFiles.length})
                  </p>
                  {uploadedFiles.map(file => (
                    <div
                      key={file.id}
                      onClick={() => handleFileSelect(file)}
                      className={cn(
                        'flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all',
                        selectedFile?.id === file.id
                          ? 'border-cyan/50 bg-cyan/5'
                          : 'border-border/50 hover:border-border'
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <FileCode className={cn(
                          'w-5 h-5',
                          selectedFile?.id === file.id ? 'text-cyan' : 'text-muted-foreground'
                        )} />
                        <div>
                          <p className="text-sm font-medium">{file.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {(file.size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleRemoveFile(file.id)
                        }}
                        className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Show selected file in editor */}
            {selectedFile && (
              <div className="flex-1 border-t border-border/50">
                <div className="flex items-center justify-between p-3 border-b border-border/50">
                  <div className="flex items-center gap-2">
                    <FileCode className="w-4 h-4 text-cyan" />
                    <span className="text-sm font-medium">{selectedFile.name}</span>
                  </div>
                </div>
                <div className="h-[300px]">
                  <Editor
                    height="100%"
                    language={selectedFile.language}
                    theme="vs-dark"
                    value={code}
                    onChange={(value) => setCode(value || '')}
                    options={{
                      minimap: { enabled: false },
                      fontSize: 14,
                      readOnly: false,
                      automaticLayout: true,
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        )

      case 'repository':
        return (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-border/50">
              <h3 className="font-medium mb-1">Connect GitHub Repository</h3>
              <p className="text-sm text-muted-foreground">Import a repository for full codebase analysis</p>
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto">
              <div className="mb-6">
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="text"
                      value={repoUrl}
                      onChange={(e) => setRepoUrl(e.target.value)}
                      placeholder="https://github.com/owner/repo"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 focus:border-cyan/50 focus:outline-none text-sm"
                    />
                  </div>
                  <AnimatedButton onClick={handleConnectRepo} disabled={!repoUrl.trim()}>
                    <Plus className="w-4 h-4" />
                    Connect
                  </AnimatedButton>
                </div>
              </div>

              {connectedRepos.length > 0 && (
                <div className="mb-6">
                  <p className="text-sm font-medium text-muted-foreground mb-3">Connected Repositories</p>
                  <div className="space-y-2">
                    {connectedRepos.map(repo => (
                      <div
                        key={repo.id}
                        onClick={() => setSelectedRepo(repo)}
                        className={cn(
                          'p-4 rounded-xl border cursor-pointer transition-all',
                          selectedRepo?.id === repo.id
                            ? 'border-violet/50 bg-violet/5'
                            : 'border-border/50 hover:border-border'
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-violet/10 flex items-center justify-center">
                            <FolderGit2 className="w-5 h-5 text-violet" />
                          </div>
                          <div>
                            <p className="font-medium">{repo.name}</p>
                            <p className="text-xs text-muted-foreground">{repo.fullName}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="text-sm font-medium text-muted-foreground mb-3">Your Repositories</p>
                <div className="space-y-2">
                  {availableRepos.map((repo) => (
                    <div
                      key={repo.id}
                      onClick={() => setSelectedRepo(repo)}
                      className={cn(
                        'p-4 rounded-xl border cursor-pointer transition-all',
                        selectedRepo?.id === repo.id
                          ? 'border-violet/50 bg-violet/5'
                          : 'border-border/50 hover:border-border'
                      )}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
                            <FolderGit2 className="w-5 h-5 text-muted-foreground" />
                          </div>
                          <div>
                            <p className="font-medium">{repo.name}</p>
                            <p className="text-xs text-muted-foreground">{repo.description ?? 'No description'}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Star className="w-3.5 h-3.5" />
                          <span className="text-xs">{repo.stars ?? 0}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-cyan" />
                          {repo.mainLanguage ?? 'Unknown'}
                        </span>
                        <span>Score: 70</span>
                        <span>0 PRs</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )

      case 'pull-request':
        return (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-border/50">
              <h3 className="font-medium mb-1">Review Pull Request</h3>
              <p className="text-sm text-muted-foreground">Analyze changes from a GitHub PR</p>
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto">
              <div className="mb-6">
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <GitPullRequest className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="text"
                      value={prUrl}
                      onChange={(e) => setPrUrl(e.target.value)}
                      placeholder="https://github.com/owner/repo/pull/123"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 focus:border-teal/50 focus:outline-none text-sm"
                    />
                  </div>
                  <AnimatedButton onClick={() => {}} disabled={!prUrl.trim()}>
                    <Search className="w-4 h-4" />
                    Load
                  </AnimatedButton>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground mb-3">Recent Pull Requests</p>
                <div className="space-y-2">
                  {prCandidates.map(pr => (
                    <div
                      key={pr.id}
                      onClick={() => setSelectedPR(pr)}
                      className={cn(
                        'p-4 rounded-xl border cursor-pointer transition-all',
                        selectedPR?.id === pr.id
                          ? 'border-teal/50 bg-teal/5'
                          : 'border-border/50 hover:border-border'
                      )}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-start gap-3">
                          <Image
                            src={pr.authorAvatar}
                            alt={pr.author}
                            width={32}
                            height={32}
                            className="w-8 h-8 rounded-full"
                          />
                          <div>
                            <p className="font-medium text-sm">{pr.title}</p>
                            <p className="text-xs text-muted-foreground">
                              #{pr.number} by {pr.author} - {pr.repository}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="text-emerald">+{pr.additions}</span>
                        <span className="text-destructive">-{pr.deletions}</span>
                        <span>{pr.changedFiles} files</span>
                        <span>{pr.createdAt}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )

      case 'gist':
        return (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-border/50">
              <h3 className="font-medium mb-1">Import GitHub Gist</h3>
              <p className="text-sm text-muted-foreground">Load code from a public GitHub Gist</p>
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto">
              <div className="flex gap-2 mb-6">
                <div className="flex-1 relative">
                  <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={gistUrl}
                    onChange={(e) => setGistUrl(e.target.value)}
                    placeholder="https://gist.github.com/username/gist_id"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 focus:border-indigo/50 focus:outline-none text-sm"
                  />
                </div>
                <AnimatedButton onClick={handleLoadGist} disabled={!gistUrl.trim() || loadingGist}>
                  {loadingGist ? (
                    <div className="w-4 h-4 border-2 border-background/30 border-t-background rounded-full animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  {loadingGist ? 'Loading...' : 'Import'}
                </AnimatedButton>
              </div>

              <div className="p-6 rounded-xl border border-dashed border-border/50 text-center">
                <LinkIcon className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                <p className="font-medium mb-1">Paste a Gist URL</p>
                <p className="text-sm text-muted-foreground mb-4">
                  Enter a public GitHub Gist URL to import the code for review
                </p>
                <a
                  href="https://gist.github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-indigo hover:underline inline-flex items-center gap-1"
                >
                  Create a new Gist
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        )

      case 'history':
        return (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-border/50">
              <h3 className="font-medium mb-1">Review History</h3>
              <p className="text-sm text-muted-foreground">View and restore previous reviews</p>
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto">
              <div className="space-y-2">
                {reviewHistory.map(review => (
                  <div
                    key={review.id}
                    onClick={() => handleSelectHistoryItem(review)}
                    className="p-4 rounded-xl border border-border/50 hover:border-emerald/50 cursor-pointer transition-all group"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          'w-10 h-10 rounded-xl flex items-center justify-center bg-cyan/10'
                        )}>
                          <Code2 className="w-5 h-5 text-cyan" />
                        </div>
                        <div>
                          <p className="font-medium">{review.repository?.name ?? `Review ${review.id}`}</p>
                          <p className="text-xs text-muted-foreground capitalize">{review.mode.toLowerCase()} mode</p>
                        </div>
                      </div>
                      <ScoreRing score={Math.round(review.overallScore)} size="sm" />
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(review.createdAt).toLocaleString()}
                      </span>
                      <span>{review.status}</span>
                    </div>
                    <div className="mt-2 flex items-center gap-1 text-xs text-emerald opacity-0 group-hover:opacity-100 transition-opacity">
                      <ArrowRight className="w-3.5 h-3.5" />
                      Click to restore and continue
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )

      case 'continue':
        return (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-border/50">
              <h3 className="font-medium mb-1">Continue Last Review</h3>
              <p className="text-sm text-muted-foreground">Pick up where you left off</p>
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto">
              <div className="p-6 rounded-xl border border-orange/30 bg-orange/5 mb-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-orange/10 flex items-center justify-center">
                    <RefreshCw className="w-6 h-6 text-orange" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold mb-1">{lastReview.name}</p>
                    <p className="text-sm text-muted-foreground mb-3">
                      Last reviewed {lastReview.timestamp} in {lastReview.mode} mode
                    </p>
                    <AnimatedButton onClick={handleContinueLast} size="sm">
                      <RefreshCw className="w-4 h-4" />
                      Continue Review
                    </AnimatedButton>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-muted/30 border border-border/50">
                <p className="text-sm font-medium mb-2">Preview</p>
                <pre className="text-xs text-muted-foreground overflow-x-auto">
                  {lastReview.code.slice(0, 200)}...
                </pre>
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  const renderResultsPanel = () => {
    if (!analysisResult) return null
    
    const filteredIssues = getFilteredIssues()

    return (
      <>
        {/* Score Summary */}
        <div className="p-4 border-b border-border/50 flex items-center gap-4">
          <ScoreRing score={analysisResult.overallScore} size="md" />
          <div className="flex-1">
            <p className="font-semibold">Review Score</p>
            <p className="text-sm text-muted-foreground">
              {analysisResult.issues.filter(i => !dismissedIssues.has(i.id)).length} issues found
            </p>
          </div>
          <button
            onClick={() => setShowResults(false)}
            className="p-1.5 rounded-lg hover:bg-accent transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border/50 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap',
                activeTab === tab.id
                  ? `${modeConfig.textColor} border-b-2`
                  : 'text-muted-foreground hover:text-foreground'
              )}
              style={{
                borderColor: activeTab === tab.id ? modeConfig.chartColors[0] : 'transparent'
              }}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-muted text-xs">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {activeTab === 'summary' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-muted/30 border border-border/50">
                <h4 className="font-medium mb-2">Overview</h4>
                <p className="text-sm text-muted-foreground">
                  {analysisResult.summary}
                </p>
              </div>
              
              {/* Score breakdown */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-emerald/10 border border-emerald/30 text-center">
                  <p className="text-2xl font-bold text-emerald">{analysisResult.securityScore}</p>
                  <p className="text-xs text-muted-foreground">Security Score</p>
                </div>
                <div className="p-3 rounded-xl bg-cyan/10 border border-cyan/30 text-center">
                  <p className="text-2xl font-bold text-cyan">{analysisResult.maintainabilityScore}</p>
                  <p className="text-xs text-muted-foreground">Maintainability</p>
                </div>
                <div className="p-3 rounded-xl bg-amber/10 border border-amber/30 text-center">
                  <p className="text-2xl font-bold text-amber">{analysisResult.performanceScore}</p>
                  <p className="text-xs text-muted-foreground">Performance</p>
                </div>
                <div className="p-3 rounded-xl bg-violet/10 border border-violet/30 text-center">
                  <p className="text-2xl font-bold text-violet">{analysisResult.complexityScore}</p>
                  <p className="text-xs text-muted-foreground">Complexity</p>
                </div>
              </div>

              {/* Mode-specific metrics */}
              <div className="p-4 rounded-xl border border-border/50">
                <h4 className="font-medium mb-3 flex items-center gap-2">
                  <modeConfig.icon className={cn('w-4 h-4', modeConfig.textColor)} />
                  {modeConfig.name} Insights
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(analysisResult.modeSpecificMetrics).map(([key, value]) => (
                    <div key={key} className="p-2 rounded-lg bg-muted/30">
                      <p className="text-xs text-muted-foreground">{key}</p>
                      <p className="text-sm font-medium">{value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommendations */}
              <div className="p-4 rounded-xl border border-border/50">
                <h4 className="font-medium mb-3">Recommendations</h4>
                <ul className="space-y-2">
                  {analysisResult.recommendations.map((rec, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="w-4 h-4 text-emerald shrink-0 mt-0.5" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {(activeTab === 'issues' || activeTab === 'security' || activeTab === 'performance') && (
            <div className="space-y-4">
              {filteredIssues.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-emerald" />
                  <p className="font-medium">No issues found!</p>
                  <p className="text-sm text-muted-foreground">
                    {activeTab === 'issues' 
                      ? 'Your code looks great.' 
                      : activeTab === 'security'
                      ? 'No security vulnerabilities detected.'
                      : 'No performance issues detected.'}
                  </p>
                </div>
              ) : (
                filteredIssues.map((issue) => {
                  const config = severityConfig[issue.severity]
                  const SeverityIcon = config.icon
                  
                  return (
                    <motion.div
                      key={issue.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn(
                        'p-4 rounded-xl border',
                        config.bg,
                        config.border
                      )}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <SeverityIcon className={cn('w-4 h-4 shrink-0', config.text)} />
                          <span className={cn('font-medium text-sm', config.text)}>{issue.title}</span>
                        </div>
                        <span className="text-xs px-2 py-0.5 rounded bg-background/50">
                          Line {issue.lineNumber}
                        </span>
                      </div>
                      
                      <p className="text-sm opacity-90 mb-2">{issue.description}</p>
                      
                      <div className="text-xs text-muted-foreground bg-background/30 rounded p-2 mb-3 font-mono">
                        {issue.lineContent}
                      </div>
                      
                      <div className="space-y-2 mb-3">
                        <div className="flex items-center gap-2 text-xs">
                          <Lightbulb className="w-3.5 h-3.5" />
                          <span className="font-medium">Suggested Fix:</span>
                        </div>
                        <p className="text-xs opacity-80">{issue.suggestedFix}</p>
                        <code className="block text-xs bg-background/30 rounded p-2 font-mono text-emerald">
                          {issue.fixedCode.split('\n').slice(0, 3).join('\n')}
                        </code>
                      </div>
                      
                      {issue.whyItMatters && (
                        <div className="text-xs text-muted-foreground mb-3 p-2 bg-background/20 rounded">
                          <span className="font-medium">Why it matters: </span>
                          {issue.whyItMatters}
                        </div>
                      )}
                      
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleApplyFix(issue)}
                          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald/20 hover:bg-emerald/30 text-emerald transition-colors text-xs font-medium"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Apply Fix
                        </button>
                        <button 
                          onClick={() => handleCopyFix(issue)}
                          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-background/50 hover:bg-background/80 transition-colors text-xs font-medium"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          Copy
                        </button>
                        <button 
                          onClick={() => handleDismissIssue(issue.id)}
                          className="px-3 py-1.5 rounded-lg bg-background/50 hover:bg-background/80 transition-colors text-xs font-medium"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  )
                })
              )}
            </div>
          )}

          {activeTab === 'learning' && (
            <div className="space-y-4">
              {/* Mode-specific suggestions */}
              {analysisResult.modeSpecificSuggestions.map((suggestion, i) => (
                <div key={i} className={cn(
                  'p-4 rounded-xl',
                  `bg-gradient-to-r ${modeConfig.bgGradient} border ${modeConfig.borderColor}`
                )}>
                  <div className="flex items-center gap-2 mb-2">
                    <Lightbulb className={cn('w-5 h-5', modeConfig.textColor)} />
                    <span className="font-medium">Tip #{i + 1}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{suggestion}</p>
                </div>
              ))}
              
              {/* Learning resources based on issues */}
              {analysisResult.issues.some(i => i.category === 'security') && (
                <div className="p-4 rounded-xl bg-violet/10 border border-violet/30">
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpen className="w-5 h-5 text-violet" />
                    <span className="font-medium">Learn: Security Best Practices</span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">
                    {modeConfig.analysisLanguage === 'beginner'
                      ? "Security is super important! Let's learn how to write code that hackers can't break into."
                      : "Understanding common security vulnerabilities and their mitigations is crucial for building robust applications."}
                  </p>
                  <a href="https://owasp.org/Top10/" target="_blank" rel="noopener noreferrer" className="text-sm text-violet hover:underline inline-flex items-center gap-1">
                    Read OWASP Top 10
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      </>
    )
  }

  return (
    <div className="h-[calc(100vh-7rem)] flex flex-col">
      {/* Workspace Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between pb-4 border-b border-border/50"
      >
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold font-[family-name:var(--font-space-grotesk)]">
            Code Review Workspace
          </h1>
          <div
            className={cn(
              'px-3 py-1 rounded-lg text-xs font-medium',
              `bg-gradient-to-r ${modeConfig.bgGradient} ${modeConfig.textColor}`
            )}
          >
            {modeConfig.name} Mode
          </div>
        </div>
        <div className="flex items-center gap-2">
          <AnimatedButton variant="ghost" size="sm" onClick={handleReset}>
            <RotateCcw className="w-4 h-4" />
            Reset
          </AnimatedButton>
          <AnimatedButton variant="ghost" size="sm">
            <Download className="w-4 h-4" />
            Export
          </AnimatedButton>
          <AnimatedButton variant="ghost" size="sm">
            <Share2 className="w-4 h-4" />
            Share
          </AnimatedButton>
          <AnimatedButton
            size="sm"
            glow
            onClick={handleAnalyze}
            disabled={isAnalyzing || !code.trim()}
            className="relative overflow-hidden"
          >
            {isAnalyzing ? (
              <>
                <div className="w-4 h-4 border-2 border-background/30 border-t-background rounded-full animate-spin" />
                <span className="ml-1">{Math.round(analysisProgress)}%</span>
                {/* Spinning glow */}
                <motion.div
                  className="absolute inset-0 rounded-lg"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  style={{
                    background: `conic-gradient(from 0deg, transparent, ${modeConfig.chartColors[0]}, transparent)`,
                    opacity: 0.3,
                  }}
                />
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Analyze
              </>
            )}
          </AnimatedButton>
        </div>
      </motion.div>

      {/* Analysis Progress */}
      <AnimatePresence>
        {isAnalyzing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="py-3 border-b border-border/50"
          >
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ 
                      background: `linear-gradient(90deg, ${modeConfig.chartColors[0]}, ${modeConfig.chartColors[1]})`,
                      width: `${analysisProgress}%` 
                    }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>
              <span className="text-sm text-muted-foreground min-w-[200px]">{currentStep}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Mode Tabs */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex items-center gap-1 py-3 overflow-x-auto"
      >
        {inputModes.map((mode) => (
          <button
            key={mode.id}
            onClick={() => setInputMode(mode.id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap',
              inputMode === mode.id
                ? `bg-${mode.color}/10 text-${mode.color} border border-${mode.color}/30`
                : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
            )}
          >
            <mode.icon className="w-4 h-4" />
            {mode.label}
          </button>
        ))}
      </motion.div>

      {/* Main Workspace */}
      <div className="flex-1 flex gap-4 pt-2 overflow-hidden">
        {/* Left Panel - File Explorer (only for upload mode with files) */}
        {inputMode === 'upload' && uploadedFiles.length > 0 && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-56 shrink-0 glass rounded-xl border border-border/50 overflow-hidden flex flex-col"
          >
            <div className="p-3 border-b border-border/50">
              <h3 className="text-sm font-medium">Files</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {buildFileTree().map((node, i) => (
                <FileTreeItem 
                  key={i} 
                  node={node} 
                  onSelect={(n) => {
                    const file = uploadedFiles.find(f => f.name === n.name)
                    if (file) handleFileSelect(file)
                  }} 
                />
              ))}
            </div>
          </motion.div>
        )}

        {/* Center Panel - Input Area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex-1 glass rounded-xl border border-border/50 overflow-hidden flex flex-col"
        >
          {renderInputPanel()}
        </motion.div>

        {/* Right Panel - Review Results */}
        <AnimatePresence>
          {showResults && analysisResult && (
            <motion.div
              initial={{ opacity: 0, x: 20, width: 0 }}
              animate={{ opacity: 1, x: 0, width: 400 }}
              exit={{ opacity: 0, x: 20, width: 0 }}
              className="shrink-0 glass rounded-xl border border-border/50 overflow-hidden flex flex-col"
            >
              {renderResultsPanel()}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
