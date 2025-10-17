/**
 * Real-Time Grid Dashboard Component
 * Displays live grid data with WebSocket updates
 */

import { useState, useEffect } from 'react'
import { useGridWebSocket } from '../hooks/useGridWebSocket'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'
import { Activity, Zap, Wind, AlertCircle, CheckCircle } from 'lucide-react'

interface DataPoint {
  timestamp: string
  carbon: number
  demand: number
  renewable: number
}

export function RealTimeGridDashboard() {
  const { data, isConnected, error, connect } = useGridWebSocket()
  const [history, setHistory] = useState<DataPoint[]>([])
  const [maxHistoryLength] = useState(20) // Keep last 20 data points

  // Update history when new data arrives
  useEffect(() => {
    if (data) {
      setHistory(prev => {
        const newPoint: DataPoint = {
          timestamp: new Date(data.timestamp).toLocaleTimeString(),
          carbon: data.carbon_intensity.actual,
          demand: data.demand_mw,
          renewable: data.renewable_pct
        }

        const updated = [...prev, newPoint]

        // Keep only last N points
        if (updated.length > maxHistoryLength) {
          return updated.slice(-maxHistoryLength)
        }

        return updated
      })
    }
  }, [data, maxHistoryLength])

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
        <div className="flex items-center gap-2 text-red-700">
          <AlertCircle className="w-5 h-5" />
          <h3 className="font-semibold">Connection Error</h3>
        </div>
        <p className="mt-2 text-sm text-red-600">{error}</p>
        <button
          onClick={connect}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        >
          Retry Connection
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Connection Status */}
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-2">
          {isConnected ? (
            <>
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span className="text-green-700 font-medium">Live Data Connected</span>
            </>
          ) : (
            <>
              <Activity className="w-5 h-5 text-gray-400 animate-pulse" />
              <span className="text-gray-500">Connecting...</span>
            </>
          )}
        </div>

        {data && (
          <span className="text-sm text-gray-500">
            Last update: {new Date(data.timestamp).toLocaleTimeString()}
          </span>
        )}
      </div>

      {/* Current Metrics */}
      {data && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Carbon Intensity */}
          <div className="p-6 bg-white border rounded-lg shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Carbon Intensity</h3>
              <AlertCircle className={`w-5 h-5 ${
                data.carbon_intensity.index === 'very high' ? 'text-red-500' :
                data.carbon_intensity.index === 'high' ? 'text-orange-500' :
                data.carbon_intensity.index === 'moderate' ? 'text-yellow-500' :
                'text-green-500'
              }`} />
            </div>
            <div className="text-3xl font-bold">
              {data.carbon_intensity.actual}
              <span className="text-lg font-normal text-gray-500"> gCO₂/kWh</span>
            </div>
            <div className="mt-2 text-sm text-gray-500">
              Index: <span className="font-medium capitalize">{data.carbon_intensity.index}</span>
            </div>
          </div>

          {/* Demand */}
          <div className="p-6 bg-white border rounded-lg shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Grid Demand</h3>
              <Zap className="w-5 h-5 text-blue-500" />
            </div>
            <div className="text-3xl font-bold">
              {data.demand_mw}
              <span className="text-lg font-normal text-gray-500"> MW</span>
            </div>
            <div className="mt-2 text-sm text-gray-500">
              Real-time load
            </div>
          </div>

          {/* Renewable */}
          <div className="p-6 bg-white border rounded-lg shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Renewable Mix</h3>
              <Wind className="w-5 h-5 text-green-500" />
            </div>
            <div className="text-3xl font-bold">
              {data.renewable_pct}
              <span className="text-lg font-normal text-gray-500"> %</span>
            </div>
            <div className="mt-2 text-sm text-gray-500">
              Wind + Solar
            </div>
          </div>
        </div>
      )}

      {/* Real-Time Chart */}
      {history.length > 0 && (
        <div className="p-6 bg-white border rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold mb-4">Real-Time Trends</h3>

          {/* Carbon Intensity Chart */}
          <div className="mb-8">
            <h4 className="text-sm font-medium text-gray-600 mb-2">Carbon Intensity (Last {history.length} updates)</h4>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={history}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="timestamp"
                  tick={{ fontSize: 12 }}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="carbon"
                  stroke="#ef4444"
                  fill="#ef4444"
                  fillOpacity={0.3}
                  name="Carbon (gCO₂/kWh)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Demand and Renewable Chart */}
          <div>
            <h4 className="text-sm font-medium text-gray-600 mb-2">Demand & Renewable Generation</h4>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={history}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="timestamp"
                  tick={{ fontSize: 12 }}
                />
                <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="demand"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={false}
                  name="Demand (MW)"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="renewable"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={false}
                  name="Renewable (%)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Loading State */}
      {!data && isConnected && (
        <div className="p-12 text-center text-gray-500">
          <Activity className="w-8 h-8 mx-auto mb-2 animate-pulse" />
          <p>Waiting for live data...</p>
        </div>
      )}
    </div>
  )
}
