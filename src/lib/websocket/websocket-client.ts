/**
 * WebSocket Client for DTMS Enterprise Platform
 * Real-time event streaming from Redis Streams
 */

import type { DTMSEvent, EventType } from './redis-streams'

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error'

export interface WebSocketClientConfig {
  url: string
  reconnectInterval?: number
  maxReconnectAttempts?: number
  heartbeatInterval?: number
}

export class DTMSWebSocketClient {
  private ws: WebSocket | null = null
  private config: Required<WebSocketClientConfig>
  private status: ConnectionStatus = 'disconnected'
  private reconnectAttempts = 0
  private eventHandlers: Map<EventType, Array<(event: DTMSEvent) => void>> = new Map()
  private globalHandlers: Array<(event: DTMSEvent) => void> = []
  private statusHandlers: Array<(status: ConnectionStatus) => void> = []
  private heartbeatTimer: NodeJS.Timeout | null = null
  private reconnectTimer: NodeJS.Timeout | null = null

  constructor(config: WebSocketClientConfig) {
    this.config = {
      url: config.url,
      reconnectInterval: config.reconnectInterval || 5000,
      maxReconnectAttempts: config.maxReconnectAttempts || 10,
      heartbeatInterval: config.heartbeatInterval || 30000
    }
  }

  connect(): void {
    if (this.ws && this.status === 'connected') {
      console.log('WebSocket already connected')
      return
    }

    this.setStatus('connecting')

    try {
      this.ws = new WebSocket(this.config.url)

      this.ws.onopen = () => {
        console.log('✓ WebSocket connected')
        this.setStatus('connected')
        this.reconnectAttempts = 0
        this.startHeartbeat()
      }

      this.ws.onmessage = (event) => {
        this.handleMessage(event.data)
      }

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error)
        this.setStatus('error')
      }

      this.ws.onclose = () => {
        console.log('WebSocket disconnected')
        this.setStatus('disconnected')
        this.stopHeartbeat()
        this.attemptReconnect()
      }
    } catch (error) {
      console.error('Failed to create WebSocket:', error)
      this.setStatus('error')
      this.attemptReconnect()
    }
  }

  disconnect(): void {
    this.stopHeartbeat()
    this.clearReconnectTimer()

    if (this.ws) {
      this.ws.close()
      this.ws = null
    }

    this.setStatus('disconnected')
  }

  on(eventType: EventType, handler: (event: DTMSEvent) => void): void {
    if (!this.eventHandlers.has(eventType)) {
      this.eventHandlers.set(eventType, [])
    }
    this.eventHandlers.get(eventType)!.push(handler)
  }

  onAll(handler: (event: DTMSEvent) => void): void {
    this.globalHandlers.push(handler)
  }

  onStatus(handler: (status: ConnectionStatus) => void): void {
    this.statusHandlers.push(handler)
  }

  off(eventType: EventType, handler: (event: DTMSEvent) => void): void {
    const handlers = this.eventHandlers.get(eventType)
    if (handlers) {
      const index = handlers.indexOf(handler)
      if (index > -1) {
        handlers.splice(index, 1)
      }
    }
  }

  send(data: any): void {
    if (this.ws && this.status === 'connected') {
      this.ws.send(JSON.stringify(data))
    } else {
      console.warn('Cannot send message - WebSocket not connected')
    }
  }

  getStatus(): ConnectionStatus {
    return this.status
  }

  private handleMessage(data: string): void {
    try {
      const event: DTMSEvent = JSON.parse(data)

      // Call global handlers
      this.globalHandlers.forEach(handler => {
        try {
          handler(event)
        } catch (error) {
          console.error('Error in global handler:', error)
        }
      })

      // Call specific event handlers
      const handlers = this.eventHandlers.get(event.type)
      if (handlers) {
        handlers.forEach(handler => {
          try {
            handler(event)
          } catch (error) {
            console.error(`Error in ${event.type} handler:`, error)
          }
        })
      }
    } catch (error) {
      console.error('Failed to parse WebSocket message:', error)
    }
  }

  private setStatus(status: ConnectionStatus): void {
    this.status = status
    this.statusHandlers.forEach(handler => {
      try {
        handler(status)
      } catch (error) {
        console.error('Error in status handler:', error)
      }
    })
  }

  private startHeartbeat(): void {
    this.stopHeartbeat()

    this.heartbeatTimer = setInterval(() => {
      if (this.ws && this.status === 'connected') {
        this.send({ type: 'ping', timestamp: new Date().toISOString() })
      }
    }, this.config.heartbeatInterval)
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.config.maxReconnectAttempts) {
      console.error('Max reconnect attempts reached')
      return
    }

    this.reconnectAttempts++
    console.log(`Reconnecting in ${this.config.reconnectInterval}ms (attempt ${this.reconnectAttempts})`)

    this.reconnectTimer = setTimeout(() => {
      this.connect()
    }, this.config.reconnectInterval)
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
  }
}

// Browser-compatible WebSocket client factory
export function createWebSocketClient(url?: string): DTMSWebSocketClient {
  const wsUrl = url || `wss://${window.location.host}/ws/dtms-events`

  return new DTMSWebSocketClient({
    url: wsUrl,
    reconnectInterval: 5000,
    maxReconnectAttempts: 10,
    heartbeatInterval: 30000
  })
}
