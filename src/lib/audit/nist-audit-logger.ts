/**
 * NIST 800-53 Compliant Audit Logging System
 * Comprehensive audit trail for UK government security compliance
 */

import { createHash } from 'crypto'

export interface AuditEvent {
  id: string
  timestamp: string
  eventType: AuditEventType
  severity: 'low' | 'medium' | 'high' | 'critical'
  user: {
    id: string
    username: string
    role: string
    ipAddress: string
    userAgent: string
  }
  action: string
  resource: {
    type: string
    id: string
    name: string
  }
  outcome: 'success' | 'failure' | 'partial'
  details: Record<string, any>
  classification: 'OFFICIAL' | 'OFFICIAL-SENSITIVE' | 'SECRET'
  nistControls: string[] // NIST 800-53 control references
  hash: string // Tamper-detection hash
  previousHash?: string // Blockchain-style linking
}

export type AuditEventType =
  | 'authentication'
  | 'authorization'
  | 'data_access'
  | 'data_modification'
  | 'data_deletion'
  | 'system_access'
  | 'configuration_change'
  | 'security_event'
  | 'crisis_action'
  | 'report_generation'
  | 'user_management'
  | 'audit_review'

// NIST 800-53 Control Mapping
const NIST_CONTROL_MAP: Record<AuditEventType, string[]> = {
  'authentication': ['IA-2', 'IA-3', 'IA-4', 'AC-2'],
  'authorization': ['AC-3', 'AC-6', 'AC-17'],
  'data_access': ['AC-4', 'AU-2', 'AU-3', 'AU-12'],
  'data_modification': ['AU-2', 'AU-3', 'AU-12', 'CM-3'],
  'data_deletion': ['AU-2', 'AU-3', 'AU-12', 'MP-6'],
  'system_access': ['AC-2', 'AC-7', 'AC-17', 'AU-2'],
  'configuration_change': ['CM-3', 'CM-5', 'CM-6', 'AU-2'],
  'security_event': ['AU-2', 'AU-6', 'SI-4', 'IR-4'],
  'crisis_action': ['AU-2', 'AU-3', 'AU-12', 'IR-4'],
  'report_generation': ['AU-2', 'AU-7', 'AU-16'],
  'user_management': ['AC-2', 'AC-5', 'AU-2', 'IA-4'],
  'audit_review': ['AU-6', 'AU-7', 'AU-11']
}

export class NISTAuditLogger {
  private baseURL = process.env.AUDIT_API_URL || 'http://localhost:3000/api/audit'
  private lastEventHash: string | null = null

  /**
   * Log an audit event with NIST 800-53 compliance
   */
  async logEvent(event: Omit<AuditEvent, 'id' | 'timestamp' | 'hash' | 'previousHash' | 'nistControls'>): Promise<string> {
    // Generate event ID
    const eventId = `AUDIT-${Date.now()}-${this.generateRandomString(8)}`

    // Add NIST controls based on event type
    const nistControls = NIST_CONTROL_MAP[event.eventType] || []

    // Create complete event
    const completeEvent: AuditEvent = {
      id: eventId,
      timestamp: new Date().toISOString(),
      ...event,
      nistControls,
      previousHash: this.lastEventHash || undefined,
      hash: '' // Will be computed below
    }

    // Compute tamper-detection hash
    completeEvent.hash = this.computeEventHash(completeEvent)
    this.lastEventHash = completeEvent.hash

    // Store event (in production, this would go to secure audit database)
    await this.storeEvent(completeEvent)

    // If critical severity, send alert
    if (event.severity === 'critical') {
      await this.sendCriticalAlert(completeEvent)
    }

    return eventId
  }

  /**
   * Log authentication attempt
   */
  async logAuthentication(
    user: { id: string; username: string; role: string },
    outcome: 'success' | 'failure',
    details: Record<string, any>
  ): Promise<string> {
    return this.logEvent({
      eventType: 'authentication',
      severity: outcome === 'failure' ? 'high' : 'low',
      user: {
        ...user,
        ipAddress: details.ipAddress || 'unknown',
        userAgent: details.userAgent || 'unknown'
      },
      action: outcome === 'success' ? 'User logged in successfully' : 'Login attempt failed',
      resource: {
        type: 'authentication',
        id: 'auth-system',
        name: 'Authentication System'
      },
      outcome,
      details,
      classification: 'OFFICIAL'
    })
  }

  /**
   * Log data access
   */
  async logDataAccess(
    user: { id: string; username: string; role: string; ipAddress: string; userAgent: string },
    resource: { type: string; id: string; name: string },
    details: Record<string, any>
  ): Promise<string> {
    return this.logEvent({
      eventType: 'data_access',
      severity: resource.type === 'classified' ? 'high' : 'low',
      user,
      action: `Accessed ${resource.type}: ${resource.name}`,
      resource,
      outcome: 'success',
      details,
      classification: details.classification || 'OFFICIAL'
    })
  }

  /**
   * Log data modification
   */
  async logDataModification(
    user: { id: string; username: string; role: string; ipAddress: string; userAgent: string },
    resource: { type: string; id: string; name: string },
    changes: Record<string, { old: any; new: any }>,
    outcome: 'success' | 'failure'
  ): Promise<string> {
    return this.logEvent({
      eventType: 'data_modification',
      severity: 'medium',
      user,
      action: `Modified ${resource.type}: ${resource.name}`,
      resource,
      outcome,
      details: { changes },
      classification: 'OFFICIAL'
    })
  }

  /**
   * Log crisis action
   */
  async logCrisisAction(
    user: { id: string; username: string; role: string; ipAddress: string; userAgent: string },
    action: string,
    crisisId: string,
    outcome: 'success' | 'failure',
    details: Record<string, any>
  ): Promise<string> {
    return this.logEvent({
      eventType: 'crisis_action',
      severity: 'high',
      user,
      action,
      resource: {
        type: 'crisis',
        id: crisisId,
        name: details.crisisName || crisisId
      },
      outcome,
      details,
      classification: 'OFFICIAL-SENSITIVE'
    })
  }

  /**
   * Log security event
   */
  async logSecurityEvent(
    eventDescription: string,
    severity: 'low' | 'medium' | 'high' | 'critical',
    details: Record<string, any>
  ): Promise<string> {
    return this.logEvent({
      eventType: 'security_event',
      severity,
      user: {
        id: 'system',
        username: 'System',
        role: 'system',
        ipAddress: 'internal',
        userAgent: 'DTMS Security Monitor'
      },
      action: eventDescription,
      resource: {
        type: 'security',
        id: 'sec-monitor',
        name: 'Security Monitoring System'
      },
      outcome: 'success',
      details,
      classification: 'OFFICIAL-SENSITIVE'
    })
  }

  /**
   * Query audit logs with filters
   */
  async queryLogs(filters: {
    startDate?: string
    endDate?: string
    eventTypes?: AuditEventType[]
    userIds?: string[]
    severity?: ('low' | 'medium' | 'high' | 'critical')[]
    outcome?: ('success' | 'failure' | 'partial')[]
    limit?: number
  }): Promise<AuditEvent[]> {
    try {
      const params = new URLSearchParams()

      if (filters.startDate) params.append('startDate', filters.startDate)
      if (filters.endDate) params.append('endDate', filters.endDate)
      if (filters.eventTypes) params.append('eventTypes', filters.eventTypes.join(','))
      if (filters.userIds) params.append('userIds', filters.userIds.join(','))
      if (filters.severity) params.append('severity', filters.severity.join(','))
      if (filters.outcome) params.append('outcome', filters.outcome.join(','))
      if (filters.limit) params.append('limit', filters.limit.toString())

      const response = await fetch(`${this.baseURL}/query?${params.toString()}`)

      if (!response.ok) {
        throw new Error('Failed to query audit logs')
      }

      return response.json()
    } catch (error) {
      console.error('Error querying audit logs:', error)
      return []
    }
  }

  /**
   * Verify audit log integrity (blockchain verification)
   */
  verifyLogIntegrity(events: AuditEvent[]): {
    valid: boolean
    tamperedEvents: string[]
  } {
    const tamperedEvents: string[] = []

    for (let i = 0; i < events.length; i++) {
      const event = events[i]

      // Verify event hash
      const computedHash = this.computeEventHash(event)
      if (computedHash !== event.hash) {
        tamperedEvents.push(event.id)
      }

      // Verify chain link
      if (i > 0) {
        const previousEvent = events[i - 1]
        if (event.previousHash !== previousEvent.hash) {
          tamperedEvents.push(event.id)
        }
      }
    }

    return {
      valid: tamperedEvents.length === 0,
      tamperedEvents
    }
  }

  /**
   * Generate compliance report
   */
  async generateComplianceReport(
    startDate: string,
    endDate: string
  ): Promise<{
    period: { start: string; end: string }
    totalEvents: number
    eventsByType: Record<string, number>
    eventsBySeverity: Record<string, number>
    nistControlCoverage: Record<string, number>
    criticalEvents: number
    failedActions: number
    complianceScore: number
  }> {
    const events = await this.queryLogs({ startDate, endDate })

    const eventsByType: Record<string, number> = {}
    const eventsBySeverity: Record<string, number> = {}
    const nistControlCoverage: Record<string, number> = {}
    let criticalEvents = 0
    let failedActions = 0

    events.forEach(event => {
      // Count by type
      eventsByType[event.eventType] = (eventsByType[event.eventType] || 0) + 1

      // Count by severity
      eventsBySeverity[event.severity] = (eventsBySeverity[event.severity] || 0) + 1

      // Count NIST controls
      event.nistControls.forEach(control => {
        nistControlCoverage[control] = (nistControlCoverage[control] || 0) + 1
      })

      // Count critical events
      if (event.severity === 'critical') criticalEvents++

      // Count failures
      if (event.outcome === 'failure') failedActions++
    })

    // Calculate compliance score (0-100)
    const requiredControls = [
      'AC-2', 'AC-3', 'AU-2', 'AU-3', 'AU-6', 'AU-12', 'IA-2', 'IA-3'
    ]
    const coveredControls = requiredControls.filter(
      control => nistControlCoverage[control] && nistControlCoverage[control] > 0
    )
    const complianceScore = (coveredControls.length / requiredControls.length) * 100

    return {
      period: { start: startDate, end: endDate },
      totalEvents: events.length,
      eventsByType,
      eventsBySeverity,
      nistControlCoverage,
      criticalEvents,
      failedActions,
      complianceScore: Math.round(complianceScore)
    }
  }

  /**
   * Export audit logs for archival (NIST AU-11)
   */
  async exportLogs(
    startDate: string,
    endDate: string,
    format: 'json' | 'csv' | 'syslog'
  ): Promise<Blob> {
    const events = await this.queryLogs({ startDate, endDate })

    let content: string

    switch (format) {
      case 'json':
        content = JSON.stringify(events, null, 2)
        break
      case 'csv':
        content = this.convertToCSV(events)
        break
      case 'syslog':
        content = this.convertToSyslog(events)
        break
    }

    return new Blob([content], { type: `text/${format}` })
  }

  // ============================================================================
  // PRIVATE HELPER METHODS
  // ============================================================================

  private computeEventHash(event: AuditEvent): string {
    // Create deterministic string representation (excluding hash field)
    const hashInput = JSON.stringify({
      id: event.id,
      timestamp: event.timestamp,
      eventType: event.eventType,
      severity: event.severity,
      user: event.user,
      action: event.action,
      resource: event.resource,
      outcome: event.outcome,
      details: event.details,
      classification: event.classification,
      nistControls: event.nistControls,
      previousHash: event.previousHash
    })

    // SHA-256 hash
    return createHash('sha256').update(hashInput).digest('hex')
  }

  private async storeEvent(event: AuditEvent): Promise<void> {
    try {
      // In production, this would write to secure audit database
      // For demo, we'll log to console
      console.log(`[AUDIT] ${event.severity.toUpperCase()} | ${event.eventType} | ${event.action}`)

      // Store in audit database
      await fetch(`${this.baseURL}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event)
      })
    } catch (error) {
      console.error('Failed to store audit event:', error)
      // In production, this would trigger failsafe logging
    }
  }

  private async sendCriticalAlert(event: AuditEvent): Promise<void> {
    console.warn(`[CRITICAL AUDIT EVENT] ${event.action}`)
    // In production, send alerts to security team
  }

  private generateRandomString(length: number): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let result = ''
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return result
  }

  private convertToCSV(events: AuditEvent[]): string {
    const headers = [
      'ID', 'Timestamp', 'Event Type', 'Severity', 'User ID', 'Username',
      'Action', 'Resource Type', 'Resource ID', 'Outcome', 'Classification'
    ]

    const rows = events.map(e => [
      e.id,
      e.timestamp,
      e.eventType,
      e.severity,
      e.user.id,
      e.user.username,
      e.action,
      e.resource.type,
      e.resource.id,
      e.outcome,
      e.classification
    ])

    return [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n')
  }

  private convertToSyslog(events: AuditEvent[]): string {
    return events.map(e => {
      const priority = this.getSyslogPriority(e.severity)
      return `<${priority}>1 ${e.timestamp} dtms-enterprise ${e.eventType} - - [user="${e.user.username}" action="${e.action}" outcome="${e.outcome}"] ${JSON.stringify(e.details)}`
    }).join('\n')
  }

  private getSyslogPriority(severity: string): number {
    // Facility: 16 (local0), Severity: mapped
    const severityMap = { low: 6, medium: 5, high: 4, critical: 2 }
    return (16 * 8) + (severityMap[severity as keyof typeof severityMap] || 6)
  }
}

// Export singleton
export const auditLogger = new NISTAuditLogger()
