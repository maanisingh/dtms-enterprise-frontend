/**
 * UK Ordnance Survey API Client
 * OS Data Hub - National Geographic Database (NGD) & Places API
 * Real-time geospatial data for UK crisis intelligence
 */

import axios from 'axios'

// Ordnance Survey Place Types
export interface OSPlace {
  uprn: string // Unique Property Reference Number
  address: string
  formattedAddress: string
  postcode: string
  location: {
    lat: number
    lng: number
  }
  localAuthority: string
  classification: PlaceClassification
  status: 'residential' | 'commercial' | 'industrial' | 'mixed' | 'public'
  buildingType?: string
}

export type PlaceClassification =
  | 'residential'
  | 'commercial'
  | 'education'
  | 'healthcare'
  | 'emergency-services'
  | 'government'
  | 'infrastructure'
  | 'transport'
  | 'utilities'
  | 'leisure'
  | 'religious'
  | 'military'
  | 'other'

// Geographic Features from OS NGD API
export interface OSFeature {
  id: string
  type: FeatureType
  name: string
  location: {
    lat: number
    lng: number
  }
  geometry: {
    type: 'Point' | 'LineString' | 'Polygon' | 'MultiPolygon'
    coordinates: number[] | number[][] | number[][][]
  }
  properties: Record<string, any>
  category: FeatureCategory
}

export type FeatureType =
  | 'building'
  | 'road'
  | 'railway'
  | 'waterway'
  | 'airport'
  | 'hospital'
  | 'police-station'
  | 'fire-station'
  | 'power-station'
  | 'substation'
  | 'water-treatment'
  | 'bridge'
  | 'tunnel'
  | 'landmark'
  | 'boundary'

export type FeatureCategory =
  | 'critical-infrastructure'
  | 'emergency-services'
  | 'transport'
  | 'utilities'
  | 'healthcare'
  | 'education'
  | 'government'
  | 'residential'
  | 'commercial'
  | 'natural'

// Administrative Boundaries
export interface OSBoundary {
  id: string
  name: string
  type: BoundaryType
  level: number
  geometry: {
    type: 'Polygon' | 'MultiPolygon'
    coordinates: number[][][] | number[][][][]
  }
  population?: number
  area?: number // square kilometers
  localAuthority?: string
}

export type BoundaryType =
  | 'country'
  | 'region'
  | 'county'
  | 'district'
  | 'ward'
  | 'parish'
  | 'constituency'
  | 'police-force-area'
  | 'fire-authority-area'
  | 'ambulance-trust-area'

// Critical Infrastructure Locations
export interface CriticalInfrastructure {
  id: string
  name: string
  type: InfrastructureType
  location: {
    lat: number
    lng: number
    address: string
  }
  status: 'operational' | 'degraded' | 'offline' | 'emergency'
  capacity?: number
  serviceArea?: number // radius in km
  operator?: string
  criticality: 'low' | 'medium' | 'high' | 'critical'
  dependencies: string[] // IDs of dependent infrastructure
  population_served?: number
}

export type InfrastructureType =
  | 'power-generation'
  | 'power-distribution'
  | 'water-supply'
  | 'water-treatment'
  | 'gas-supply'
  | 'telecommunications'
  | 'data-center'
  | 'hospital'
  | 'emergency-services'
  | 'transport-hub'
  | 'fuel-depot'
  | 'military-base'
  | 'government-building'

// Transport Network Data
export interface TransportNetwork {
  id: string
  type: 'road' | 'rail' | 'air' | 'maritime'
  name: string
  classification: string
  geometry: {
    type: 'LineString' | 'MultiLineString'
    coordinates: number[][] | number[][][]
  }
  status: 'open' | 'restricted' | 'closed' | 'emergency-access-only'
  capacity?: number
  traffic_level?: 'low' | 'moderate' | 'heavy' | 'gridlock'
}

// Geocoding Result
export interface GeocodeResult {
  query: string
  results: OSPlace[]
  count: number
  timestamp: string
}

// Reverse Geocoding Result
export interface ReverseGeocodeResult {
  location: { lat: number; lng: number }
  nearest: OSPlace
  alternatives: OSPlace[]
  distance: number // meters
}

// Infrastructure Risk Assessment
export interface InfrastructureRiskAssessment {
  location: { lat: number; lng: number }
  radius: number
  criticalInfrastructure: CriticalInfrastructure[]
  riskScore: number
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
  dependencies: {
    power: number
    water: number
    transport: number
    communications: number
  }
  populationAtRisk: number
}

/**
 * UK Ordnance Survey API Client Class
 */
export class OrdnanceSurveyClient {
  private baseURL = 'https://api.os.uk'
  private apiKey: string | null = null

  constructor(apiKey?: string) {
    // OS Data Hub API key
    this.apiKey = apiKey || process.env.ORDNANCE_SURVEY_API_KEY || null
  }

  /**
   * Geocode address to coordinates (Places API)
   */
  async geocodeAddress(query: string): Promise<GeocodeResult> {
    try {
      // For demo, return mock data
      return this.getMockGeocodeResult(query)
    } catch (error) {
      console.error('Ordnance Survey Places API error:', error)
      throw error
    }
  }

  /**
   * Reverse geocode coordinates to address
   */
  async reverseGeocode(lat: number, lng: number, radius: number = 100): Promise<ReverseGeocodeResult> {
    try {
      return this.getMockReverseGeocodeResult(lat, lng)
    } catch (error) {
      console.error('Ordnance Survey Reverse Geocode error:', error)
      throw error
    }
  }

  /**
   * Get geographic features in area (OS NGD API)
   */
  async getFeaturesInArea(
    lat: number,
    lng: number,
    radius: number = 5000,
    featureTypes?: FeatureType[]
  ): Promise<OSFeature[]> {
    try {
      const features = this.getMockFeatures(lat, lng, radius)

      if (featureTypes && featureTypes.length > 0) {
        return features.filter(f => featureTypes.includes(f.type))
      }

      return features
    } catch (error) {
      console.error('Ordnance Survey Features API error:', error)
      throw error
    }
  }

  /**
   * Get critical infrastructure locations
   */
  async getCriticalInfrastructure(
    lat: number,
    lng: number,
    radius: number = 10000,
    types?: InfrastructureType[]
  ): Promise<CriticalInfrastructure[]> {
    try {
      const infrastructure = this.getMockCriticalInfrastructure(lat, lng, radius)

      if (types && types.length > 0) {
        return infrastructure.filter(i => types.includes(i.type))
      }

      return infrastructure
    } catch (error) {
      console.error('Critical Infrastructure query error:', error)
      throw error
    }
  }

  /**
   * Get administrative boundaries for location
   */
  async getAdministrativeBoundaries(
    lat: number,
    lng: number
  ): Promise<OSBoundary[]> {
    try {
      return this.getMockBoundaries(lat, lng)
    } catch (error) {
      console.error('Ordnance Survey Boundaries error:', error)
      throw error
    }
  }

  /**
   * Get transport network data
   */
  async getTransportNetwork(
    lat: number,
    lng: number,
    radius: number = 5000,
    types?: Array<'road' | 'rail' | 'air' | 'maritime'>
  ): Promise<TransportNetwork[]> {
    try {
      const network = this.getMockTransportNetwork(lat, lng, radius)

      if (types && types.length > 0) {
        return network.filter(n => types.includes(n.type))
      }

      return network
    } catch (error) {
      console.error('Transport Network query error:', error)
      throw error
    }
  }

  /**
   * Assess infrastructure risk for location
   */
  async assessInfrastructureRisk(
    lat: number,
    lng: number,
    radius: number = 10000
  ): Promise<InfrastructureRiskAssessment> {
    try {
      const infrastructure = await this.getCriticalInfrastructure(lat, lng, radius)

      // Calculate risk score based on infrastructure density and criticality
      const criticalityWeights = {
        'low': 1,
        'medium': 3,
        'high': 7,
        'critical': 15
      }

      let totalScore = 0
      let populationAtRisk = 0

      const dependencies = {
        power: 0,
        water: 0,
        transport: 0,
        communications: 0
      }

      infrastructure.forEach(infra => {
        totalScore += criticalityWeights[infra.criticality]
        populationAtRisk += infra.population_served || 0

        // Track dependencies
        if (infra.type.includes('power')) dependencies.power++
        if (infra.type.includes('water')) dependencies.water++
        if (infra.type.includes('transport')) dependencies.transport++
        if (infra.type.includes('telecommunication') || infra.type.includes('data-center')) {
          dependencies.communications++
        }
      })

      const avgScore = infrastructure.length > 0 ? totalScore / infrastructure.length : 0
      const riskScore = Math.min(100, avgScore * 5)

      let riskLevel: 'low' | 'medium' | 'high' | 'critical'
      if (riskScore >= 75) riskLevel = 'critical'
      else if (riskScore >= 50) riskLevel = 'high'
      else if (riskScore >= 25) riskLevel = 'medium'
      else riskLevel = 'low'

      return {
        location: { lat, lng },
        radius,
        criticalInfrastructure: infrastructure,
        riskScore: Math.round(riskScore),
        riskLevel,
        dependencies,
        populationAtRisk
      }
    } catch (error) {
      console.error('Infrastructure risk assessment error:', error)
      throw error
    }
  }

  /**
   * Find nearest emergency services
   */
  async findNearestEmergencyServices(
    lat: number,
    lng: number,
    type?: 'hospital' | 'police' | 'fire' | 'ambulance'
  ): Promise<CriticalInfrastructure[]> {
    const infrastructure = await this.getCriticalInfrastructure(lat, lng, 20000, ['hospital', 'emergency-services'])

    // Calculate distances and sort
    const withDistances = infrastructure.map(infra => ({
      ...infra,
      distance: this.calculateDistance(lat, lng, infra.location.lat, infra.location.lng)
    }))

    return withDistances
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 5)
  }

  /**
   * Calculate cascade failure risk
   * Returns infrastructure nodes that could cause cascade failures
   */
  calculateCascadeRisk(infrastructure: CriticalInfrastructure[]): {
    highRiskNodes: CriticalInfrastructure[]
    cascadeScore: number
    affectedPopulation: number
  } {
    // Build dependency graph
    const dependencyCount: Record<string, number> = {}

    infrastructure.forEach(infra => {
      infra.dependencies.forEach(depId => {
        dependencyCount[depId] = (dependencyCount[depId] || 0) + 1
      })
    })

    // Identify high-risk nodes (many dependencies)
    const highRiskNodes = infrastructure.filter(infra => {
      const depCount = dependencyCount[infra.id] || 0
      return depCount >= 3 || infra.criticality === 'critical'
    })

    // Calculate cascade score
    const cascadeScore = highRiskNodes.reduce((sum, node) => {
      const depCount = dependencyCount[node.id] || 0
      const criticalityMultiplier = node.criticality === 'critical' ? 3 : node.criticality === 'high' ? 2 : 1
      return sum + (depCount * criticalityMultiplier)
    }, 0)

    // Calculate affected population
    const affectedPopulation = highRiskNodes.reduce((sum, node) => {
      return sum + (node.population_served || 0)
    }, 0)

    return {
      highRiskNodes: highRiskNodes.sort((a, b) =>
        (dependencyCount[b.id] || 0) - (dependencyCount[a.id] || 0)
      ),
      cascadeScore: Math.min(100, cascadeScore * 5),
      affectedPopulation
    }
  }

  // ============================================================================
  // PRIVATE HELPER METHODS
  // ============================================================================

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
  // MOCK DATA (For Demo - Replace with Real OS Data Hub API Calls)
  // ============================================================================

  private getMockGeocodeResult(query: string): GeocodeResult {
    return {
      query,
      results: [
        {
          uprn: '100023336956',
          address: '10 Downing Street, Westminster, London',
          formattedAddress: '10 Downing Street, London, SW1A 2AA',
          postcode: 'SW1A 2AA',
          location: { lat: 51.5034, lng: -0.1276 },
          localAuthority: 'Westminster',
          classification: 'government',
          status: 'public',
          buildingType: 'Government Office'
        },
        {
          uprn: '100023456789',
          address: '10 Downing St, Westminster',
          formattedAddress: '10 Downing St, Westminster, London, SW1A 2AA',
          postcode: 'SW1A 2AA',
          location: { lat: 51.5034, lng: -0.1276 },
          localAuthority: 'Westminster',
          classification: 'government',
          status: 'public'
        }
      ],
      count: 2,
      timestamp: new Date().toISOString()
    }
  }

  private getMockReverseGeocodeResult(lat: number, lng: number): ReverseGeocodeResult {
    return {
      location: { lat, lng },
      nearest: {
        uprn: '100023336956',
        address: 'Nearest Building',
        formattedAddress: `Building near ${lat.toFixed(4)}, ${lng.toFixed(4)}`,
        postcode: 'SW1A 2AA',
        location: { lat, lng },
        localAuthority: 'Westminster',
        classification: 'residential',
        status: 'residential'
      },
      alternatives: [],
      distance: 25
    }
  }

  private getMockFeatures(lat: number, lng: number, radius: number): OSFeature[] {
    const features: OSFeature[] = []

    // Generate mock features
    const featureTypes: FeatureType[] = [
      'hospital', 'police-station', 'fire-station', 'power-station',
      'substation', 'water-treatment', 'bridge', 'airport'
    ]

    featureTypes.forEach((type, idx) => {
      const offset = (idx + 1) * 0.01
      features.push({
        id: `FEAT-${idx + 1}`,
        type,
        name: `${type.replace('-', ' ')} ${idx + 1}`,
        location: {
          lat: lat + (Math.random() - 0.5) * offset,
          lng: lng + (Math.random() - 0.5) * offset
        },
        geometry: {
          type: 'Point',
          coordinates: [lng + (Math.random() - 0.5) * offset, lat + (Math.random() - 0.5) * offset]
        },
        properties: {},
        category: this.getCategoryForFeatureType(type)
      })
    })

    return features
  }

  private getMockCriticalInfrastructure(lat: number, lng: number, radius: number): CriticalInfrastructure[] {
    const infrastructure: CriticalInfrastructure[] = [
      {
        id: 'INFRA-001',
        name: 'National Grid Substation Alpha',
        type: 'power-distribution',
        location: {
          lat: lat + 0.02,
          lng: lng - 0.01,
          address: 'Industrial Estate North'
        },
        status: 'operational',
        capacity: 500000, // kW
        serviceArea: 15,
        operator: 'National Grid',
        criticality: 'critical',
        dependencies: ['INFRA-005'], // Depends on power generation
        population_served: 250000
      },
      {
        id: 'INFRA-002',
        name: 'City Central Hospital',
        type: 'hospital',
        location: {
          lat: lat - 0.01,
          lng: lng + 0.02,
          address: 'Healthcare District'
        },
        status: 'operational',
        capacity: 800, // beds
        serviceArea: 20,
        operator: 'NHS Trust',
        criticality: 'critical',
        dependencies: ['INFRA-001', 'INFRA-003'], // Depends on power and water
        population_served: 500000
      },
      {
        id: 'INFRA-003',
        name: 'Thames Water Treatment Plant',
        type: 'water-treatment',
        location: {
          lat: lat + 0.03,
          lng: lng + 0.02,
          address: 'Riverside Industrial Area'
        },
        status: 'operational',
        capacity: 1000000, // liters/day
        serviceArea: 25,
        operator: 'Thames Water',
        criticality: 'critical',
        dependencies: ['INFRA-001'], // Depends on power
        population_served: 750000
      },
      {
        id: 'INFRA-004',
        name: 'BT Tower Communications Hub',
        type: 'telecommunications',
        location: {
          lat: lat - 0.02,
          lng: lng - 0.015,
          address: 'Central Business District'
        },
        status: 'operational',
        serviceArea: 30,
        operator: 'BT Group',
        criticality: 'high',
        dependencies: ['INFRA-001'], // Depends on power
        population_served: 1000000
      },
      {
        id: 'INFRA-005',
        name: 'Combined Cycle Power Station',
        type: 'power-generation',
        location: {
          lat: lat + 0.05,
          lng: lng - 0.03,
          address: 'Industrial Zone East'
        },
        status: 'operational',
        capacity: 2000000, // kW
        serviceArea: 50,
        operator: 'EDF Energy',
        criticality: 'critical',
        dependencies: ['INFRA-003'], // Depends on water for cooling
        population_served: 2000000
      },
      {
        id: 'INFRA-006',
        name: 'Metropolitan Police Headquarters',
        type: 'emergency-services',
        location: {
          lat: lat - 0.015,
          lng: lng + 0.01,
          address: 'Government Quarter'
        },
        status: 'operational',
        serviceArea: 40,
        operator: 'Metropolitan Police',
        criticality: 'high',
        dependencies: ['INFRA-001', 'INFRA-004'], // Depends on power and comms
        population_served: 1500000
      },
      {
        id: 'INFRA-007',
        name: 'City Airport',
        type: 'transport-hub',
        location: {
          lat: lat + 0.04,
          lng: lng + 0.04,
          address: 'Docklands'
        },
        status: 'operational',
        capacity: 5000000, // passengers/year
        serviceArea: 100,
        operator: 'City Airport Ltd',
        criticality: 'high',
        dependencies: ['INFRA-001', 'INFRA-004'], // Depends on power and comms
        population_served: 3000000
      },
      {
        id: 'INFRA-008',
        name: 'AWS Data Center London',
        type: 'data-center',
        location: {
          lat: lat - 0.03,
          lng: lng - 0.02,
          address: 'Tech Park South'
        },
        status: 'operational',
        serviceArea: 200, // Global
        operator: 'Amazon Web Services',
        criticality: 'critical',
        dependencies: ['INFRA-001', 'INFRA-003'], // Depends on power and water (cooling)
        population_served: 5000000 // Digital services
      }
    ]

    return infrastructure
  }

  private getMockBoundaries(lat: number, lng: number): OSBoundary[] {
    return [
      {
        id: 'BND-001',
        name: 'Greater London',
        type: 'region',
        level: 1,
        geometry: {
          type: 'Polygon',
          coordinates: [[
            [-0.5, 51.3], [0.3, 51.3], [0.3, 51.7], [-0.5, 51.7], [-0.5, 51.3]
          ]]
        },
        population: 9002488,
        area: 1572,
        localAuthority: 'Greater London Authority'
      },
      {
        id: 'BND-002',
        name: 'Westminster',
        type: 'district',
        level: 2,
        geometry: {
          type: 'Polygon',
          coordinates: [[
            [-0.2, 51.48], [-0.1, 51.48], [-0.1, 51.53], [-0.2, 51.53], [-0.2, 51.48]
          ]]
        },
        population: 255324,
        area: 21.5,
        localAuthority: 'Westminster City Council'
      },
      {
        id: 'BND-003',
        name: 'Metropolitan Police District',
        type: 'police-force-area',
        level: 1,
        geometry: {
          type: 'MultiPolygon',
          coordinates: [[[
            [-0.6, 51.2], [0.4, 51.2], [0.4, 51.8], [-0.6, 51.8], [-0.6, 51.2]
          ]]]
        },
        population: 8900000,
        area: 1578
      }
    ]
  }

  private getMockTransportNetwork(lat: number, lng: number, radius: number): TransportNetwork[] {
    return [
      {
        id: 'TRANS-001',
        type: 'road',
        name: 'M25 Motorway',
        classification: 'Motorway',
        geometry: {
          type: 'LineString',
          coordinates: [[lng - 0.1, lat], [lng + 0.1, lat]]
        },
        status: 'open',
        capacity: 120000, // vehicles/day
        traffic_level: 'heavy'
      },
      {
        id: 'TRANS-002',
        type: 'rail',
        name: 'Thameslink Main Line',
        classification: 'Main Line Railway',
        geometry: {
          type: 'LineString',
          coordinates: [[lng, lat - 0.1], [lng, lat + 0.1]]
        },
        status: 'open',
        capacity: 50000 // passengers/day
      },
      {
        id: 'TRANS-003',
        type: 'road',
        name: 'A40 Westway',
        classification: 'A Road',
        geometry: {
          type: 'LineString',
          coordinates: [[lng - 0.15, lat + 0.02], [lng + 0.05, lat + 0.02]]
        },
        status: 'open',
        capacity: 80000,
        traffic_level: 'moderate'
      }
    ]
  }

  private getCategoryForFeatureType(type: FeatureType): FeatureCategory {
    const categoryMap: Record<FeatureType, FeatureCategory> = {
      'hospital': 'healthcare',
      'police-station': 'emergency-services',
      'fire-station': 'emergency-services',
      'power-station': 'critical-infrastructure',
      'substation': 'utilities',
      'water-treatment': 'utilities',
      'bridge': 'transport',
      'tunnel': 'transport',
      'airport': 'transport',
      'railway': 'transport',
      'waterway': 'natural',
      'building': 'residential',
      'road': 'transport',
      'landmark': 'government',
      'boundary': 'government'
    }

    return categoryMap[type] || 'residential'
  }
}

// Export singleton instance
export const ordnanceSurveyClient = new OrdnanceSurveyClient()
