/**
 * React Hook for Real-Time Grid Data WebSocket
 * Connects to unified backend WebSocket endpoint
 */

import { useState, useEffect, useCallback, useRef } from 'react'

export interface GridData {
  timestamp: string
  carbon_intensity: {
    actual: number
    forecast: number
    index: string
  }
  weather: any
  demand_mw: number
  renewable_pct: number
  generation_mix: any
}

export interface UseGridWebSocketOptions {
  url?: string
  autoConnect?: boolean
  reconnectInterval?: number
  maxReconnectAttempts?: number
}

export interface UseGridWebSocketReturn {
  data: GridData | null
  isConnected: boolean
  error: string | null
  connect: () => void
  disconnect: () => void
}

export function useGridWebSocket(options: UseGridWebSocketOptions = {}): UseGridWebSocketReturn {
  const {
    url = 'ws://localhost:8200/ws/live-grid',
    autoConnect = true,
    reconnectInterval = 5000,
    maxReconnectAttempts = 10
  } = options

  const [data, setData] = useState<GridData | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const wsRef = useRef<WebSocket | null>(null)
  const reconnectAttemptsRef = useRef(0)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const connect = useCallback(() => {
    // Don't connect if already connected
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      return
    }

    try {
      console.log('📡 Connecting to grid WebSocket:', url)
      const ws = new WebSocket(url)

      ws.onopen = () => {
        console.log('✅ Grid WebSocket connected')
        setIsConnected(true)
        setError(null)
        reconnectAttemptsRef.current = 0
      }

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data)

          // Handle different message types
          if (message.data) {
            // Live grid data message
            setData(message.data)
          } else if (message.type === 'error') {
            console.error('WebSocket error message:', message.message)
            setError(message.message)
          }
        } catch (err) {
          console.error('Failed to parse WebSocket message:', err)
        }
      }

      ws.onerror = (event) => {
        console.error('WebSocket error:', event)
        setError('WebSocket connection error')
        setIsConnected(false)
      }

      ws.onclose = () => {
        console.log('WebSocket disconnected')
        setIsConnected(false)

        // Attempt to reconnect
        if (reconnectAttemptsRef.current < maxReconnectAttempts) {
          reconnectAttemptsRef.current++
          console.log(`🔄 Reconnecting in ${reconnectInterval}ms (attempt ${reconnectAttemptsRef.current}/${maxReconnectAttempts})`)

          reconnectTimeoutRef.current = setTimeout(() => {
            connect()
          }, reconnectInterval)
        } else {
          setError(`Failed to connect after ${maxReconnectAttempts} attempts`)
        }
      }

      wsRef.current = ws
    } catch (err) {
      console.error('Failed to create WebSocket:', err)
      setError(err instanceof Error ? err.message : 'Unknown error')
      setIsConnected(false)
    }
  }, [url, reconnectInterval, maxReconnectAttempts])

  const disconnect = useCallback(() => {
    // Clear reconnect timeout
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
      reconnectTimeoutRef.current = null
    }

    // Close WebSocket
    if (wsRef.current) {
      wsRef.current.close()
      wsRef.current = null
    }

    setIsConnected(false)
  }, [])

  // Auto-connect on mount if enabled
  useEffect(() => {
    if (autoConnect) {
      connect()
    }

    // Cleanup on unmount
    return () => {
      disconnect()
    }
  }, [autoConnect, connect, disconnect])

  return {
    data,
    isConnected,
    error,
    connect,
    disconnect
  }
}
