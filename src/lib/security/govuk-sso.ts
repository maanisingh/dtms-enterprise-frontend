/**
 * GOV.UK Single Sign-On (SSO) Integration
 * OAuth 2.0 / SAML 2.0 authentication for UK government personnel
 */

export interface GovUKUser {
  id: string
  email: string
  name: string
  organisation: string
  roles: UserRole[]
  permissions: Permission[]
  securityClearance: 'SC' | 'DV' | 'CTC' | 'BPSS' | 'None'
  department: string
  lastLogin: string
}

export type UserRole =
  | 'super-admin'
  | 'crisis-commander'
  | 'senior-analyst'
  | 'analyst'
  | 'specialist'
  | 'observer'
  | 'auditor'

export type Permission =
  | 'view_all_crises'
  | 'create_crisis'
  | 'modify_crisis'
  | 'delete_crisis'
  | 'execute_commands'
  | 'view_intelligence'
  | 'export_reports'
  | 'manage_users'
  | 'view_audit_logs'
  | 'system_admin'

// Role-Based Access Control (RBAC) Matrix
const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  'super-admin': [
    'view_all_crises',
    'create_crisis',
    'modify_crisis',
    'delete_crisis',
    'execute_commands',
    'view_intelligence',
    'export_reports',
    'manage_users',
    'view_audit_logs',
    'system_admin'
  ],
  'crisis-commander': [
    'view_all_crises',
    'create_crisis',
    'modify_crisis',
    'execute_commands',
    'view_intelligence',
    'export_reports'
  ],
  'senior-analyst': [
    'view_all_crises',
    'create_crisis',
    'modify_crisis',
    'view_intelligence',
    'export_reports'
  ],
  'analyst': [
    'view_all_crises',
    'create_crisis',
    'view_intelligence',
    'export_reports'
  ],
  'specialist': [
    'view_all_crises',
    'view_intelligence',
    'export_reports'
  ],
  'observer': [
    'view_all_crises'
  ],
  'auditor': [
    'view_all_crises',
    'view_audit_logs',
    'export_reports'
  ]
}

export class GovUKSSOClient {
  private baseURL = process.env.GOVUK_SSO_URL || 'https://signon.service.gov.uk'
  private clientId = process.env.GOVUK_CLIENT_ID || ''
  private clientSecret = process.env.GOVUK_CLIENT_SECRET || ''
  private redirectUri = process.env.GOVUK_REDIRECT_URI || ''

  /**
   * Initiate GOV.UK SSO authentication flow
   */
  initiateLogin(): string {
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      response_type: 'code',
      scope: 'openid profile email',
      state: this.generateState()
    })

    return `${this.baseURL}/oauth/authorize?${params.toString()}`
  }

  /**
   * Exchange authorization code for access token
   */
  async exchangeCode(code: string): Promise<{
    access_token: string
    id_token: string
    refresh_token: string
    expires_in: number
  }> {
    const response = await fetch(`${this.baseURL}/oauth/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        client_id: this.clientId,
        client_secret: this.clientSecret,
        redirect_uri: this.redirectUri
      })
    })

    if (!response.ok) {
      throw new Error('Failed to exchange authorization code')
    }

    return response.json()
  }

  /**
   * Get user information from access token
   */
  async getUserInfo(accessToken: string): Promise<GovUKUser> {
    const response = await fetch(`${this.baseURL}/user.json`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    })

    if (!response.ok) {
      throw new Error('Failed to fetch user information')
    }

    const data = await response.json()

    // Map GOV.UK user data to our user model
    const user: GovUKUser = {
      id: data.id,
      email: data.email,
      name: data.name,
      organisation: data.organisation_slug || 'cabinet-office',
      roles: this.mapGovUKRoles(data.roles),
      permissions: [],
      securityClearance: data.security_clearance || 'None',
      department: data.organisation_slug || 'cabinet-office',
      lastLogin: new Date().toISOString()
    }

    // Assign permissions based on roles
    user.permissions = this.getPermissionsForRoles(user.roles)

    return user
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string): Promise<{
    access_token: string
    refresh_token: string
    expires_in: number
  }> {
    const response = await fetch(`${this.baseURL}/oauth/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
        client_id: this.clientId,
        client_secret: this.clientSecret
      })
    })

    if (!response.ok) {
      throw new Error('Failed to refresh token')
    }

    return response.json()
  }

  /**
   * Logout user
   */
  async logout(accessToken: string): Promise<void> {
    await fetch(`${this.baseURL}/oauth/revoke`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        token: accessToken,
        client_id: this.clientId,
        client_secret: this.clientSecret
      })
    })
  }

  /**
   * Check if user has permission
   */
  hasPermission(user: GovUKUser, permission: Permission): boolean {
    return user.permissions.includes(permission)
  }

  /**
   * Check if user has any of the specified permissions
   */
  hasAnyPermission(user: GovUKUser, permissions: Permission[]): boolean {
    return permissions.some(p => user.permissions.includes(p))
  }

  /**
   * Check if user has all specified permissions
   */
  hasAllPermissions(user: GovUKUser, permissions: Permission[]): boolean {
    return permissions.every(p => user.permissions.includes(p))
  }

  /**
   * Check if user has role
   */
  hasRole(user: GovUKUser, role: UserRole): boolean {
    return user.roles.includes(role)
  }

  /**
   * Get permissions for roles
   */
  getPermissionsForRoles(roles: UserRole[]): Permission[] {
    const permissions = new Set<Permission>()

    roles.forEach(role => {
      ROLE_PERMISSIONS[role]?.forEach(permission => {
        permissions.add(permission)
      })
    })

    return Array.from(permissions)
  }

  /**
   * Map GOV.UK roles to internal roles
   */
  private mapGovUKRoles(govukRoles: string[]): UserRole[] {
    const roleMap: Record<string, UserRole> = {
      'admin': 'super-admin',
      'crisis_commander': 'crisis-commander',
      'senior_analyst': 'senior-analyst',
      'analyst': 'analyst',
      'specialist': 'specialist',
      'observer': 'observer',
      'auditor': 'auditor'
    }

    return govukRoles
      .map(role => roleMap[role])
      .filter(Boolean) as UserRole[]
  }

  /**
   * Generate random state parameter for CSRF protection
   */
  private generateState(): string {
    const array = new Uint8Array(32)
    crypto.getRandomValues(array)
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('')
  }

  /**
   * Verify security clearance level
   */
  hasRequiredClearance(
    user: GovUKUser,
    required: 'SC' | 'DV' | 'CTC' | 'BPSS'
  ): boolean {
    const clearanceLevels = ['None', 'BPSS', 'CTC', 'SC', 'DV']
    const userLevel = clearanceLevels.indexOf(user.securityClearance)
    const requiredLevel = clearanceLevels.indexOf(required)
    return userLevel >= requiredLevel
  }
}

/**
 * Authentication middleware for protected routes
 */
export function requireAuth(requiredPermissions?: Permission[]) {
  return (user: GovUKUser | null): boolean => {
    if (!user) return false

    if (requiredPermissions && requiredPermissions.length > 0) {
      const ssoClient = new GovUKSSOClient()
      return ssoClient.hasAllPermissions(user, requiredPermissions)
    }

    return true
  }
}

/**
 * Authorization middleware for role-based access
 */
export function requireRole(requiredRoles: UserRole[]) {
  return (user: GovUKUser | null): boolean => {
    if (!user) return false
    return requiredRoles.some(role => user.roles.includes(role))
  }
}

/**
 * Security clearance middleware
 */
export function requireClearance(level: 'SC' | 'DV' | 'CTC' | 'BPSS') {
  return (user: GovUKUser | null): boolean => {
    if (!user) return false
    const ssoClient = new GovUKSSOClient()
    return ssoClient.hasRequiredClearance(user, level)
  }
}

// Export singleton
export const govukSSO = new GovUKSSOClient()
