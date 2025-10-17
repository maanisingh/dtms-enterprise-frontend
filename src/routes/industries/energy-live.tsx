import { createFileRoute } from '@tanstack/react-router'
import { RealTimeGridDashboard } from '@/components/RealTimeGridDashboard'
import { AlertsPanel } from '@/components/AlertsPanel'
import { Activity } from 'lucide-react'

function EnergyLiveDashboard() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Activity className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold">Real-Time Energy Grid Monitor</h1>
        </div>
        <p className="text-gray-600">
          Live data from UK National Grid • Updates every 5 seconds via WebSocket
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Dashboard - Takes up 2/3 */}
        <div className="lg:col-span-2">
          <RealTimeGridDashboard />
        </div>

        {/* Alerts Panel - Takes up 1/3 */}
        <div className="lg:col-span-1">
          <div className="sticky top-4">
            <AlertsPanel />
          </div>
        </div>
      </div>

      {/* Info Footer */}
      <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="font-semibold text-blue-900 mb-2">About This Dashboard</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• <strong>Real-time data</strong>: WebSocket connection to unified backend</li>
          <li>• <strong>Carbon intensity</strong>: Live UK grid carbon emissions (gCO₂/kWh)</li>
          <li>• <strong>Demand monitoring</strong>: Current grid load in megawatts</li>
          <li>• <strong>Renewable mix</strong>: Percentage of wind and solar generation</li>
          <li>• <strong>Alerts</strong>: Automated detection of grid anomalies</li>
        </ul>
      </div>
    </div>
  )
}

export const Route = createFileRoute('/industries/energy-live')({
  component: EnergyLiveDashboard,
})
