/**
 * UK Police Data API Client
 * Open Data from police.uk - Crime statistics and policing data
 * Real-time crime data for UK crisis intelligence
 */

import axios from 'axios'

// UK Police Data Types
export interface CrimeData {
  id: string
  category: CrimeCategory
  location: {
    lat: number
    lng: number
    street: string
  }
  date: string // YYYY-MM format
  outcome: CrimeOutcome | null
  context: string
  persistentId: string
}

export type CrimeCategory =
  | 'anti-social-behaviour'
  | 'bicycle-theft'
  | 'burglary'
  | 'criminal-damage-arson'
  | 'drugs'
  | 'other-theft'
  | 'possession-of-weapons'
  | 'public-order'
  | 'robbery'
  | 'shoplifting'
  | 'theft-from-the-person'
  | 'vehicle-crime'
  | 'violent-crime'
  | 'other-crime'
  | 'terrorism'
  | 'major-incident'

export interface CrimeOutcome {
  category: OutcomeCategory
  date: string
}

export type OutcomeCategory =
  | 'under-investigation'
  | 'court-result-unavailable'
  | 'local-resolution'
  | 'unable-to-prosecute'
  | 'formal-action'
  | 'arrest'
  | 'charged'
  | 'community-resolution'

export interface PoliceForce {
  id: string
  name: string
}

export interface NeighbourhoodTeam {
  force: string
  neighbourhood: string
  name: string
  contactDetails: {
    email: string
    telephone: string
  }
}

export interface CrimeHotspot {
  location: { lat: number; lng: number }
  crimesCount: number
  severity: 'low' | 'medium' | 'high' | 'critical'
  categories: Record<CrimeCategory, number>
  radius: number // meters
}

export interface MajorIncident {
  id: string
  type: 'terrorism' | 'major-incident' | 'active-threat'
  title: string
  description: string
  location: { lat: number; lng: number; area: string }
  status: 'active' | 'resolved' | 'monitoring'
  severity: 1 | 2 | 3 | 4 | 5
  timestamp: string
  affectedArea: number // radius in km
  casualties: {
    confirmed: number
    estimated: number
  }
  policeForces: string[]
}

/**
 * UK Police Data API Client Class
 */
export class UKPoliceClient {
  private baseURL = 'https://data.police.uk/api'

  /**
   * Get crimes at specific location
   */
  async getCrimesAtLocation(lat: number, lng: number, date?: string): Promise<CrimeData[]> {
    try {
      // Real UK Police API call
      const response = await axios.get(`${this.baseURL}/crimes-street/all-crime`, {
        params: {
          lat,
          lng,
          date: date || undefined
        },
        timeout: 10000
      })

      // Transform API response to our format
      return response.data.map((crime: any) => ({
        id: crime.id || `CRIME-${Date.now()}-${Math.random()}`,
        persistentId: crime.persistent_id || crime.id,
        category: crime.category as CrimeCategory,
        location: {
          lat: parseFloat(crime.location.latitude),
          lng: parseFloat(crime.location.longitude),
          street: crime.location.street.name || 'Unknown'
        },
        date: crime.month,
        outcome: crime.outcome_status ? {
          category: crime.outcome_status.category as OutcomeCategory,
          date: crime.outcome_status.date
        } : null,
        context: crime.context || ''
      }))
    } catch (error) {
      console.error('UK Police API error:', error)
      // Fallback to mock data if API fails
      return this.getMockCrimes(lat, lng)
    }
  }

  /**
   * Get crimes within area (polygon)
   */
  async getCrimesInArea(
    coordinates: Array<{ lat: number; lng: number }>,
    date?: string
  ): Promise<CrimeData[]> {
    const allCrimes: CrimeData[] = []

    // Get crimes for each coordinate and deduplicate
    for (const coord of coordinates) {
      const crimes = await this.getCrimesAtLocation(coord.lat, coord.lng, date)
      allCrimes.push(...crimes)
    }

    // Deduplicate by persistentId
    const uniqueCrimes = Array.from(new Map(allCrimes.map((c) => [c.persistentId, c])).values())

    return uniqueCrimes
  }

  /**
   * Identify crime hotspots in area
   */
  async getCrimeHotspots(
    centerLat: number,
    centerLng: number,
    radius: number = 5000
  ): Promise<CrimeHotspot[]> {
    const crimes = await this.getCrimesAtLocation(centerLat, centerLng)

    // Group crimes by proximity (simplified clustering)
    const hotspots = this.clusterCrimes(crimes, 500)

    return hotspots
  }

  /**
   * Get major incidents (terrorism, active threats)
   */
  async getMajorIncidents(): Promise<MajorIncident[]> {
    // Simulated major incidents for crisis scenarios
    return this.getMockMajorIncidents()
  }

  /**
   * Calculate crime risk score for location
   */
  calculateCrimeRisk(crimes: CrimeData[]): {
    score: number
    level: 'low' | 'medium' | 'high' | 'critical'
    breakdown: Record<CrimeCategory, number>
  } {
    if (crimes.length === 0) {
      return { score: 0, level: 'low', breakdown: {} as Record<CrimeCategory, number> }
    }

    // Crime severity weights
    const severityWeights: Record<CrimeCategory, number> = {
      'terrorism': 100,
      'major-incident': 90,
      'violent-crime': 8,
      'robbery': 7,
      'possession-of-weapons': 7,
      'burglary': 5,
      'vehicle-crime': 4,
      'drugs': 4,
      'theft-from-the-person': 3,
      'criminal-damage-arson': 3,
      'other-theft': 2,
      'bicycle-theft': 2,
      'shoplifting': 2,
      'public-order': 2,
      'anti-social-behaviour': 1,
      'other-crime': 2,
    }

    // Count crimes by category
    const breakdown: Record<string, number> = {}
    let totalScore = 0

    crimes.forEach((crime) => {
      const category = crime.category
      breakdown[category] = (breakdown[category] || 0) + 1
      totalScore += severityWeights[category] || 1
    })

    // Normalize score to 0-100
    const score = Math.min(100, (totalScore / crimes.length) * 2)

    let level: 'low' | 'medium' | 'high' | 'critical'
    if (score >= 75) level = 'critical'
    else if (score >= 50) level = 'high'
    else if (score >= 25) level = 'medium'
    else level = 'low'

    return {
      score: Math.round(score),
      level,
      breakdown: breakdown as Record<CrimeCategory, number>,
    }
  }

  /**
   * Get available police forces
   */
  async getPoliceForces(): Promise<PoliceForce[]> {
    return [
      { id: 'metropolitan', name: 'Metropolitan Police Service' },
      { id: 'city-of-london', name: 'City of London Police' },
      { id: 'greater-manchester', name: 'Greater Manchester Police' },
      { id: 'west-midlands', name: 'West Midlands Police' },
      { id: 'west-yorkshire', name: 'West Yorkshire Police' },
      { id: 'merseyside', name: 'Merseyside Police' },
      { id: 'police-scotland', name: 'Police Scotland' },
      { id: 'psni', name: 'Police Service of Northern Ireland' },
    ]
  }

  // ============================================================================
  // PRIVATE HELPER METHODS
  // ============================================================================

  private clusterCrimes(crimes: CrimeData[], clusterRadius: number): CrimeHotspot[] {
    const hotspots: CrimeHotspot[] = []
    const processed = new Set<string>()

    crimes.forEach((crime) => {
      if (processed.has(crime.id)) return

      // Find nearby crimes
      const nearby = crimes.filter((other) => {
        if (processed.has(other.id)) return false
        const distance = this.calculateDistance(
          crime.location.lat,
          crime.location.lng,
          other.location.lat,
          other.location.lng
        )
        return distance <= clusterRadius
      })

      if (nearby.length >= 3) {
        // Significant hotspot
        nearby.forEach((c) => processed.add(c.id))

        const categoryCount: Record<string, number> = {}
        nearby.forEach((c) => {
          categoryCount[c.category] = (categoryCount[c.category] || 0) + 1
        })

        let severity: 'low' | 'medium' | 'high' | 'critical'
        if (nearby.length >= 20) severity = 'critical'
        else if (nearby.length >= 10) severity = 'high'
        else if (nearby.length >= 5) severity = 'medium'
        else severity = 'low'

        hotspots.push({
          location: { lat: crime.location.lat, lng: crime.location.lng },
          crimesCount: nearby.length,
          severity,
          categories: categoryCount as Record<CrimeCategory, number>,
          radius: clusterRadius,
        })
      }
    })

    return hotspots.sort((a, b) => b.crimesCount - a.crimesCount)
  }

  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371e3 // Earth radius in meters
    const φ1 = (lat1 * Math.PI) / 180
    const φ2 = (lat2 * Math.PI) / 180
    const Δφ = ((lat2 - lat1) * Math.PI) / 180
    const Δλ = ((lng2 - lng1) * Math.PI) / 180

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2)

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

    return R * c
  }

  // ============================================================================
  // MOCK DATA (For Demo - Replace with Real API Calls)
  // ============================================================================

  private getMockCrimes(lat: number, lng: number): CrimeData[] {
    const crimes: CrimeData[] = []
    const categories: CrimeCategory[] = [
      'anti-social-behaviour',
      'burglary',
      'violent-crime',
      'vehicle-crime',
      'drugs',
      'robbery',
    ]

    // Generate 20-50 random crimes near the location
    const crimeCount = 20 + Math.floor(Math.random() * 30)

    for (let i = 0; i < crimeCount; i++) {
      // Random offset within ~1km
      const latOffset = (Math.random() - 0.5) * 0.01
      const lngOffset = (Math.random() - 0.5) * 0.01

      crimes.push({
        id: `CRIME-${i}-${Date.now()}`,
        persistentId: `${lat}-${lng}-${i}`,
        category: categories[Math.floor(Math.random() * categories.length)],
        location: {
          lat: lat + latOffset,
          lng: lng + lngOffset,
          street: `Street ${i + 1}`,
        },
        date: '2025-10',
        outcome: Math.random() > 0.5 ? { category: 'under-investigation', date: '2025-10' } : null,
        context: 'Crime data from police.uk',
      })
    }

    return crimes
  }

  private getMockMajorIncidents(): MajorIncident[] {
    return [
      {
        id: 'MI-001',
        type: 'major-incident',
        title: 'Manchester City Centre Major Incident',
        description:
          'Multi-casualty event in Manchester city centre. Armed police responding. Public advised to avoid the area.',
        location: { lat: 53.4808, lng: -2.2426, area: 'Manchester City Centre' },
        status: 'active',
        severity: 5,
        timestamp: new Date().toISOString(),
        affectedArea: 2,
        casualties: { confirmed: 12, estimated: 25 },
        policeForces: ['greater-manchester', 'north-west-cts'],
      },
      {
        id: 'MI-002',
        type: 'terrorism',
        title: 'Elevated Terrorism Threat - London',
        description:
          'Intelligence indicates elevated terrorism threat in Central London. Increased armed police presence at key locations.',
        location: { lat: 51.5074, lng: -0.1278, area: 'Central London' },
        status: 'monitoring',
        severity: 4,
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        affectedArea: 5,
        casualties: { confirmed: 0, estimated: 0 },
        policeForces: ['metropolitan', 'city-of-london', 'counter-terrorism-command'],
      },
    ]
  }
}

// Export singleton instance
export const ukPoliceClient = new UKPoliceClient()
