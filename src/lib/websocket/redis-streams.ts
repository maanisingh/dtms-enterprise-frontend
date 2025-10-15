/**
 * Redis Streams WebSocket Integration
 * Real-time event streaming for DTMS Enterprise Platform
 * Connects to Redis Streams on port 6380
 */

import { createClient, RedisClientType } from 'redis'

export type EventType =
  | 'crisis.alert'
  | 'infrastructure.failure'
  | 'weather.warning'
  | 'police.incident'
  | 'system.status'
  | 'user.action'
  | 'analysis.complete'
  | 'cascade.detected'

export interface DTMSEvent {
  id: string
  type: EventType
  timestamp: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  source: string
  data: Record<string, any>
  metadata: {
    userId?: string
    sessionId?: string
    location?: { lat: number; lng: number }
    affectedArea?: number
  }
}

export interface StreamConfig {
  host: string
  port: number
  streamName: string
  consumerGroup: string
  consumerId: string
}

/**
 * Redis Streams Publisher
 * Publishes events to Redis Streams for real-time distribution
 */
export class RedisStreamPublisher {
  private client: RedisClientType | null = null
  private config: StreamConfig
  private connected = false

  constructor(config?: Partial<StreamConfig>) {
    this.config = {
      host: config?.host || 'localhost',
      port: config?.port || 6380,
      streamName: config?.streamName || 'dtms:events',
      consumerGroup: config?.consumerGroup || 'dtms-consumers',
      consumerId: config?.consumerId || `publisher-${Date.now()}`
    }
  }

  async connect(): Promise<void> {
    if (this.connected) return

    try {
      this.client = createClient({
        socket: {
          host: this.config.host,
          port: this.config.port
        }
      })

      this.client.on('error', (err) => {
        console.error('Redis Publisher error:', err)
      })

      await this.client.connect()
      this.connected = true

      console.log(`✓ Redis Stream Publisher connected to ${this.config.host}:${this.config.port}`)
    } catch (error) {
      console.error('Failed to connect Redis Publisher:', error)
      throw error
    }
  }

  async publish(event: DTMSEvent): Promise<string> {
    if (!this.client || !this.connected) {
      throw new Error('Redis Publisher not connected')
    }

    try {
      // Add event to stream using XADD
      const streamId = await this.client.xAdd(
        this.config.streamName,
        '*', // Auto-generate ID
        {
          id: event.id,
          type: event.type,
          timestamp: event.timestamp,
          severity: event.severity,
          source: event.source,
          data: JSON.stringify(event.data),
          metadata: JSON.stringify(event.metadata)
        }
      )

      return streamId
    } catch (error) {
      console.error('Failed to publish event:', error)
      throw error
    }
  }

  async publishBatch(events: DTMSEvent[]): Promise<string[]> {
    const streamIds: string[] = []

    for (const event of events) {
      const id = await this.publish(event)
      streamIds.push(id)
    }

    return streamIds
  }

  async disconnect(): Promise<void> {
    if (this.client && this.connected) {
      await this.client.quit()
      this.connected = false
      console.log('✓ Redis Stream Publisher disconnected')
    }
  }

  isConnected(): boolean {
    return this.connected
  }
}

/**
 * Redis Streams Subscriber
 * Subscribes to Redis Streams and processes events in real-time
 */
export class RedisStreamSubscriber {
  private client: RedisClientType | null = null
  private config: StreamConfig
  private connected = false
  private listening = false
  private eventHandlers: Map<EventType, Array<(event: DTMSEvent) => void>> = new Map()
  private globalHandlers: Array<(event: DTMSEvent) => void> = []

  constructor(config?: Partial<StreamConfig>) {
    this.config = {
      host: config?.host || 'localhost',
      port: config?.port || 6380,
      streamName: config?.streamName || 'dtms:events',
      consumerGroup: config?.consumerGroup || 'dtms-consumers',
      consumerId: config?.consumerId || `subscriber-${Date.now()}`
    }
  }

  async connect(): Promise<void> {
    if (this.connected) return

    try {
      this.client = createClient({
        socket: {
          host: this.config.host,
          port: this.config.port
        }
      })

      this.client.on('error', (err) => {
        console.error('Redis Subscriber error:', err)
      })

      await this.client.connect()
      this.connected = true

      // Create consumer group if it doesn't exist
      try {
        await this.client.xGroupCreate(this.config.streamName, this.config.consumerGroup, '0', {
          MKSTREAM: true
        })
        console.log(`✓ Created consumer group: ${this.config.consumerGroup}`)
      } catch (error: any) {
        if (error.message.includes('BUSYGROUP')) {
          console.log(`✓ Consumer group already exists: ${this.config.consumerGroup}`)
        } else {
          throw error
        }
      }

      console.log(`✓ Redis Stream Subscriber connected to ${this.config.host}:${this.config.port}`)
    } catch (error) {
      console.error('Failed to connect Redis Subscriber:', error)
      throw error
    }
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

  off(eventType: EventType, handler: (event: DTMSEvent) => void): void {
    const handlers = this.eventHandlers.get(eventType)
    if (handlers) {
      const index = handlers.indexOf(handler)
      if (index > -1) {
        handlers.splice(index, 1)
      }
    }
  }

  async startListening(): Promise<void> {
    if (!this.client || !this.connected) {
      throw new Error('Redis Subscriber not connected')
    }

    if (this.listening) {
      console.log('Already listening to stream')
      return
    }

    this.listening = true

    console.log(`✓ Started listening to stream: ${this.config.streamName}`)

    // Polling loop for reading from stream
    while (this.listening) {
      try {
        // Read messages from consumer group
        const messages = await this.client.xReadGroup(
          this.config.consumerGroup,
          this.config.consumerId,
          [
            {
              key: this.config.streamName,
              id: '>' // Read only new messages
            }
          ],
          {
            COUNT: 10,
            BLOCK: 5000 // Block for 5 seconds
          }
        )

        if (messages && messages.length > 0) {
          for (const streamData of messages) {
            for (const message of streamData.messages) {
              await this.processMessage(message)

              // Acknowledge the message
              await this.client.xAck(
                this.config.streamName,
                this.config.consumerGroup,
                message.id
              )
            }
          }
        }
      } catch (error) {
        if (this.listening) {
          console.error('Error reading from stream:', error)
        }
      }
    }
  }

  private async processMessage(message: any): Promise<void> {
    try {
      const rawData = message.message

      const event: DTMSEvent = {
        id: rawData.id,
        type: rawData.type as EventType,
        timestamp: rawData.timestamp,
        severity: rawData.severity as any,
        source: rawData.source,
        data: JSON.parse(rawData.data),
        metadata: JSON.parse(rawData.metadata)
      }

      // Call global handlers
      this.globalHandlers.forEach(handler => {
        try {
          handler(event)
        } catch (error) {
          console.error('Error in global event handler:', error)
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
      console.error('Error processing message:', error)
    }
  }

  stopListening(): void {
    this.listening = false
    console.log('✓ Stopped listening to stream')
  }

  async disconnect(): Promise<void> {
    this.stopListening()

    if (this.client && this.connected) {
      await this.client.quit()
      this.connected = false
      console.log('✓ Redis Stream Subscriber disconnected')
    }
  }

  isConnected(): boolean {
    return this.connected
  }

  isListening(): boolean {
    return this.listening
  }
}

/**
 * WebSocket Event Bridge
 * Bridges Redis Streams to WebSocket clients
 */
export class WebSocketEventBridge {
  private subscriber: RedisStreamSubscriber
  private wsClients: Set<WebSocket> = new Set()

  constructor(config?: Partial<StreamConfig>) {
    this.subscriber = new RedisStreamSubscriber(config)
  }

  async initialize(): Promise<void> {
    await this.subscriber.connect()

    // Forward all events to WebSocket clients
    this.subscriber.onAll((event) => {
      this.broadcastToClients(event)
    })

    await this.subscriber.startListening()
  }

  addClient(ws: WebSocket): void {
    this.wsClients.add(ws)

    ws.addEventListener('close', () => {
      this.wsClients.delete(ws)
    })

    console.log(`✓ WebSocket client connected (total: ${this.wsClients.size})`)
  }

  removeClient(ws: WebSocket): void {
    this.wsClients.delete(ws)
    console.log(`✓ WebSocket client disconnected (total: ${this.wsClients.size})`)
  }

  private broadcastToClients(event: DTMSEvent): void {
    const message = JSON.stringify(event)

    this.wsClients.forEach(ws => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(message)
      }
    })
  }

  async shutdown(): Promise<void> {
    this.wsClients.forEach(ws => {
      ws.close()
    })

    this.wsClients.clear()

    await this.subscriber.disconnect()
    console.log('✓ WebSocket Event Bridge shutdown')
  }
}

// Export singleton instances
export const redisPublisher = new RedisStreamPublisher()
export const redisSubscriber = new RedisStreamSubscriber()
