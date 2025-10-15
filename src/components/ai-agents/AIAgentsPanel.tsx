import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Users, Brain, Truck, Megaphone, Scale, CheckCircle } from 'lucide-react'

interface AIAgentsPanelProps {
  scenario?: string
  results: any
}

const AGENTS = [
  {
    id: 'goldCommander',
    name: 'Gold Commander',
    icon: Users,
    color: 'from-amber-500 to-orange-600',
    role: 'Strategic Decision Making'
  },
  {
    id: 'scientific',
    name: 'Scientific Advisor',
    icon: Brain,
    color: 'from-blue-500 to-indigo-600',
    role: 'Evidence & Analysis'
  },
  {
    id: 'logistics',
    name: 'Logistics Manager',
    icon: Truck,
    color: 'from-green-500 to-emerald-600',
    role: 'Resource Optimization'
  },
  {
    id: 'media',
    name: 'Media Coordinator',
    icon: Megaphone,
    color: 'from-purple-500 to-violet-600',
    role: 'Public Communication'
  },
  {
    id: 'legal',
    name: 'Legal Advisor',
    icon: Scale,
    color: 'from-slate-500 to-slate-700',
    role: 'Compliance & Powers'
  }
]

export default function AIAgentsPanel({ scenario, results }: AIAgentsPanelProps) {
  return (
    <Card className="border-slate-800 bg-slate-900/50 backdrop-blur p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-xl font-semibold text-white">
          Multi-Agent AI System
        </h3>
        <Badge variant="outline" className="border-green-600 text-green-500">
          <CheckCircle className="mr-1 h-3 w-3" />
          Consensus Reached
        </Badge>
      </div>

      <p className="text-sm text-slate-400 mb-6">
        5 specialist AI agents collaborating on response strategy
      </p>

      <div className="space-y-4">
        {AGENTS.map((agent) => {
          const AgentIcon = agent.icon
          const agentMessage = results?.agents?.[agent.id] || 'Analyzing scenario...'

          return (
            <Card key={agent.id} className="border-slate-700 bg-slate-950/50 p-4">
              <div className="flex items-start gap-3">
                <div className={`rounded-lg bg-gradient-to-br ${agent.color} p-2 flex-shrink-0`}>
                  <AgentIcon className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-semibold text-white text-sm">
                      {agent.name}
                    </h4>
                    <Badge variant="outline" className="text-xs border-slate-600 text-slate-400">
                      {agent.role}
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {agentMessage}
                  </p>
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      <div className="mt-6 pt-4 border-t border-slate-800">
        <div className="text-xs text-slate-500 mb-2">Collaboration Metrics</div>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-lg font-bold text-white">92%</div>
            <div className="text-xs text-slate-400">Consensus</div>
          </div>
          <div>
            <div className="text-lg font-bold text-white">2.3s</div>
            <div className="text-xs text-slate-400">Response Time</div>
          </div>
          <div>
            <div className="text-lg font-bold text-white">5/5</div>
            <div className="text-xs text-slate-400">Agents Active</div>
          </div>
        </div>
      </div>
    </Card>
  )
}
