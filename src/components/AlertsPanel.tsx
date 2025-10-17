/**
 * Alerts Panel Component
 * Displays grid alerts from the unified backend
 */

import { useState, useEffect } from 'react'
import { AlertCircle, AlertTriangle, Info, X, RefreshCw } from 'lucide-react'

export interface Alert {
  id: string
  type: string
  severity: 'critical' | 'warning' | 'info'
  message: string
  timestamp: string
  rule_name: string
  value: number
  threshold: number
  action?: string
}

interface AlertsPanelProps {
  apiUrl?: string
  refreshInterval?: number
}

export function AlertsPanel({
  apiUrl = 'http://localhost:8200/api/alerts',
  refreshInterval = 30000 // 30 seconds
}: AlertsPanelProps) {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [dismissed, setDismissed] = useState<Set<string>>(new Set())

  const fetchAlerts = async () => {
    try {
      const response = await fetch(`${apiUrl}/`)
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }
      const data = await response.json()
      setAlerts(data)
      setError(null)
    } catch (err) {
      console.error('Failed to fetch alerts:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch alerts')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAlerts()

    // Set up polling
    const interval = setInterval(fetchAlerts, refreshInterval)

    return () => clearInterval(interval)
  }, [apiUrl, refreshInterval])

  const handleDismiss = (alertId: string) => {
    setDismissed(prev => new Set(prev).add(alertId))
  }

  const handleRefresh = () => {
    setLoading(true)
    fetchAlerts()
  }

  const getAlertIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <AlertCircle className="w-5 h-5 text-red-500" />
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-orange-500" />
      case 'info':
        return <Info className="w-5 h-5 text-blue-500" />
      default:
        return <AlertCircle className="w-5 h-5 text-gray-500" />
    }
  }

  const getAlertBorderColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'border-l-4 border-red-500 bg-red-50'
      case 'warning':
        return 'border-l-4 border-orange-500 bg-orange-50'
      case 'info':
        return 'border-l-4 border-blue-500 bg-blue-50'
      default:
        return 'border-l-4 border-gray-500 bg-gray-50'
    }
  }

  const visibleAlerts = alerts.filter(alert => !dismissed.has(alert.id))

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Grid Alerts</h2>
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
          title="Refresh alerts"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Error State */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center gap-2 text-red-700">
            <AlertCircle className="w-5 h-5" />
            <span className="font-medium">Error loading alerts</span>
          </div>
          <p className="mt-1 text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Alerts List */}
      {visibleAlerts.length === 0 ? (
        <div className="p-8 text-center text-gray-500 bg-gray-50 rounded-lg">
          {loading ? (
            <div className="flex items-center justify-center gap-2">
              <RefreshCw className="w-5 h-5 animate-spin" />
              <span>Loading alerts...</span>
            </div>
          ) : (
            <div>
              <Info className="w-12 h-12 mx-auto mb-2 text-gray-400" />
              <p>No active alerts</p>
              <p className="text-sm mt-1">Grid is operating normally</p>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {visibleAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-4 rounded-lg ${getAlertBorderColor(alert.severity)}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  {getAlertIcon(alert.severity)}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">
                        {alert.rule_name || alert.type}
                      </h3>
                      <span className="text-xs px-2 py-0.5 bg-white rounded uppercase">
                        {alert.severity}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 mb-2">
                      {alert.message}
                    </p>
                    {alert.action && (
                      <p className="text-sm text-gray-600 italic">
                        <strong>Recommended action:</strong> {alert.action}
                      </p>
                    )}
                    <div className="mt-2 text-xs text-gray-500">
                      {new Date(alert.timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleDismiss(alert.id)}
                  className="p-1 rounded hover:bg-white/50"
                  title="Dismiss alert"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Summary */}
      {visibleAlerts.length > 0 && (
        <div className="text-sm text-gray-500">
          {visibleAlerts.length} active alert{visibleAlerts.length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  )
}
