import { useState } from 'react'
import { Search, Loader2, AlertTriangle, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useSimulation } from '@/hooks/useSimulation'
import UKMap from '../digital-twin/UKMap'
import AIAgentsPanel from '../ai-agents/AIAgentsPanel'
import ResultsPanel from './ResultsPanel'

const EXAMPLE_SCENARIOS = [
  'Storm Barra approaching Glasgow at Category 3 - what is the impact?',
  'Thames flood warning level 3 - evacuate which areas?',
  'Major incident Manchester city centre - multi-casualty event',
  'M25 closure due to severe snow - traffic management plan',
  'National Grid power outage affecting 500,000 homes',
]

export default function MissionControl() {
  const [scenario, setScenario] = useState('')
  const {
    isSimulating,
    results,
    startSimulation,
    status,
    aiThinking
  } = useSimulation()

  const handleSubmit = async () => {
    if (!scenario.trim()) return
    await startSimulation(scenario)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/50 backdrop-blur">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center">
                <span className="text-2xl font-bold">🇬🇧</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">
                  DTMS Crisis Intelligence Platform
                </h1>
                <p className="text-sm text-slate-400">
                  UK Government Emergency Management System
                </p>
              </div>
            </div>
            <Badge variant="outline" className="border-green-600 text-green-500">
              <CheckCircle className="mr-2 h-4 w-4" />
              All Systems Operational
            </Badge>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        {/* Mission Control Input */}
        <Card className="mb-8 border-slate-800 bg-slate-900/50 backdrop-blur p-8">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-white mb-2">
              Mission Control
            </h2>
            <p className="text-slate-400 text-lg">
              Describe any crisis scenario. AI will build a complete simulation and analysis automatically.
            </p>
          </div>

          <div className="relative mb-4">
            <Textarea
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              placeholder="Describe the crisis scenario in natural language...

Example: 'Storm approaching Cornwall, 90mph winds, what happens?'"
              className="min-h-[120px] text-lg bg-slate-950 border-slate-700 text-white placeholder:text-slate-500"
              disabled={isSimulating}
            />
            {isSimulating && (
              <div className="absolute top-4 right-4">
                <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex gap-2 flex-wrap">
              {EXAMPLE_SCENARIOS.slice(0, 3).map((example, i) => (
                <Button
                  key={i}
                  variant="outline"
                  size="sm"
                  onClick={() => setScenario(example)}
                  disabled={isSimulating}
                  className="text-xs"
                >
                  {example.split(' - ')[0].substring(0, 30)}...
                </Button>
              ))}
            </div>
            <Button
              onClick={handleSubmit}
              disabled={!scenario.trim() || isSimulating}
              size="lg"
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isSimulating ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Building Simulation...
                </>
              ) : (
                <>
                  <Search className="mr-2 h-5 w-5" />
                  Analyze Scenario
                </>
              )}
            </Button>
          </div>

          {/* Status Indicator */}
          {status && (
            <div className="mt-4 flex items-center gap-2 text-sm">
              <div className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
              <span className="text-slate-300">{status}</span>
            </div>
          )}

          {/* AI Thinking */}
          {aiThinking && (
            <Card className="mt-4 border-blue-900 bg-blue-950/30 p-4">
              <div className="flex items-start gap-3">
                <Loader2 className="h-5 w-5 animate-spin text-blue-400 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-blue-300 mb-1">
                    AI Orchestrator
                  </p>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {aiThinking}
                  </p>
                </div>
              </div>
            </Card>
          )}
        </Card>

        {/* Results Grid */}
        {results && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column: Map & Visualization */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="border-slate-800 bg-slate-900/50 backdrop-blur p-6">
                <h3 className="text-xl font-semibold text-white mb-4">
                  Digital Twin - UK Geographic Analysis
                </h3>
                <UKMap
                  center={results.location}
                  incidents={results.incidents}
                  weatherOverlay={results.weather}
                />
              </Card>

              <ResultsPanel results={results} />
            </div>

            {/* Right Column: AI Agents & Analysis */}
            <div className="space-y-6">
              <AIAgentsPanel
                scenario={scenario}
                results={results}
              />
            </div>
          </div>
        )}

        {/* Empty State */}
        {!results && !isSimulating && (
          <Card className="border-slate-800 bg-slate-900/30 backdrop-blur p-12 text-center">
            <AlertTriangle className="h-16 w-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-2xl font-semibold text-slate-300 mb-2">
              Ready for Crisis Analysis
            </h3>
            <p className="text-slate-500 max-w-2xl mx-auto">
              Describe any emergency scenario above. The AI will automatically build a complete
              simulation using real UK government data, predict outcomes, optimize resources,
              and generate multi-agency response plans.
            </p>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto text-left">
              {[
                { title: 'Real UK Data', desc: 'Met Office, Police, NHS, Ordnance Survey' },
                { title: 'AI Predictions', desc: 'ML models, causal inference, explainable AI' },
                { title: 'Autonomous Planning', desc: '5 specialist AI agents collaborate' },
              ].map((feature, i) => (
                <Card key={i} className="border-slate-800 bg-slate-900/50 p-4">
                  <h4 className="font-semibold text-white mb-1">{feature.title}</h4>
                  <p className="text-sm text-slate-400">{feature.desc}</p>
                </Card>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
