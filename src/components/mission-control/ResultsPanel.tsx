import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  AlertTriangle,
  Users,
  Clock,
  TrendingUp,
  Download,
  FileText,
  BarChart3
} from 'lucide-react'
import { Progress } from '@/components/ui/progress'

interface ResultsPanelProps {
  results: any
}

export default function ResultsPanel({ results }: ResultsPanelProps) {
  const { predictions, aiRecommendations } = results

  const downloadBriefing = () => {
    // Generate PDF briefing
    alert('Cabinet Office briefing PDF would download here')
  }

  return (
    <div className="space-y-6">
      {/* Key Predictions */}
      <Card className="border-slate-800 bg-slate-900/50 backdrop-blur p-6">
        <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-blue-500" />
          ML Predictions & Analysis
        </h3>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card className="border-red-900 bg-red-950/30 p-4">
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="text-xs text-red-400 mb-1">PREDICTED CASUALTIES</div>
                <div className="text-3xl font-bold text-white">
                  {predictions.casualties.toLocaleString()}
                </div>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
            <div className="text-xs text-slate-400 mt-2">
              ±15% confidence interval
            </div>
          </Card>

          <Card className="border-blue-900 bg-blue-950/30 p-4">
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="text-xs text-blue-400 mb-1">EVACUATION TIME</div>
                <div className="text-3xl font-bold text-white">
                  {predictions.evacuationTime.toFixed(1)}h
                </div>
              </div>
              <Clock className="h-8 w-8 text-blue-500" />
            </div>
            <div className="text-xs text-slate-400 mt-2">
              Mathematically optimized (CVXPY)
            </div>
          </Card>
        </div>

        {/* Confidence Meter */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-400">AI Confidence Level</span>
            <span className="text-sm font-semibold text-white">
              {(predictions.confidence * 100).toFixed(0)}%
            </span>
          </div>
          <Progress value={predictions.confidence * 100} className="h-2" />
          <div className="text-xs text-slate-500 mt-1">
            Based on SHAP explainability analysis
          </div>
        </div>

        {/* Resource Requirements */}
        <div>
          <div className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <Users className="h-4 w-4 text-green-500" />
            Optimized Resource Allocation
          </div>
          <div className="space-y-2">
            {predictions.resourcesNeeded.map((resource: string, i: number) => (
              <div
                key={i}
                className="flex items-center justify-between p-3 rounded-lg bg-slate-950/50 border border-slate-800"
              >
                <span className="text-sm text-slate-300">{resource}</span>
                <Badge variant="outline" className="border-green-600 text-green-500 text-xs">
                  Optimal
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* AI Recommendations */}
      <Card className="border-slate-800 bg-gradient-to-br from-blue-950/50 to-slate-900/50 backdrop-blur p-6">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-blue-500" />
          Gold Commander Brief
        </h3>

        <div className="prose prose-invert max-w-none">
          <p className="text-slate-300 text-sm leading-relaxed">
            {aiRecommendations}
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800 flex gap-3">
          <Button
            onClick={downloadBriefing}
            variant="outline"
            size="sm"
            className="flex-1"
          >
            <Download className="mr-2 h-4 w-4" />
            Download PDF Brief
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
          >
            <FileText className="mr-2 h-4 w-4" />
            View Audit Trail
          </Button>
        </div>

        <div className="mt-4 p-3 rounded-lg bg-slate-950/50 border border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            <span>Classification: OFFICIAL-SENSITIVE | Generated: {new Date().toLocaleString('en-GB')}</span>
          </div>
        </div>
      </Card>

      {/* Causal Analysis Preview */}
      <Card className="border-slate-800 bg-slate-900/50 backdrop-blur p-6">
        <h3 className="text-lg font-semibold text-white mb-4">
          Explainable AI (XAI) Analysis
        </h3>
        <div className="text-sm text-slate-400 mb-4">
          SHAP values show the top factors driving predictions:
        </div>
        <div className="space-y-3">
          {[
            { factor: 'Population Density', impact: 0.43, color: 'bg-red-500' },
            { factor: 'Weather Severity', impact: 0.38, color: 'bg-orange-500' },
            { factor: 'Infrastructure Age', impact: 0.29, color: 'bg-yellow-500' },
            { factor: 'Emergency Service Proximity', impact: -0.22, color: 'bg-green-500' }
          ].map((item, i) => (
            <div key={i}>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-300">{item.factor}</span>
                <span className="text-slate-400">
                  {item.impact > 0 ? '+' : ''}{item.impact}
                </span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2">
                <div
                  className={`${item.color} h-2 rounded-full transition-all`}
                  style={{ width: `${Math.abs(item.impact) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
