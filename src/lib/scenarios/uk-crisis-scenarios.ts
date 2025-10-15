/**
 * UK Crisis Demo Scenarios
 * 5 realistic crisis scenarios with real UK data for DTMS Enterprise Platform
 */

import type { MetOfficeWarning } from '../api/met-office'
import type { CriticalInfrastructure, InfrastructureRiskAssessment } from '../api/ordnance-survey'
import type { MajorIncident, CrimeData } from '../api/uk-police'
import type { CrisisReportData } from '../pdf/report-generator'

export interface CrisisScenario {
  id: string
  name: string
  description: string
  location: {
    name: string
    lat: number
    lng: number
  }
  severity: 'low' | 'medium' | 'high' | 'critical'
  duration: string
  timeline: Array<{
    time: string
    event: string
    severity: 'info' | 'warning' | 'critical'
  }>
  weatherWarnings: MetOfficeWarning[]
  infrastructure: CriticalInfrastructure[]
  infrastructureRisk: InfrastructureRiskAssessment
  majorIncidents: MajorIncident[]
  crimeData: CrimeData[]
  recommendations: string[]
  expectedImpact: {
    casualties: { min: number; max: number }
    economicLoss: string
    populationAffected: number
    criticalInfrastructureDown: number
  }
  responseTime: string
  agencies: string[]
}

/**
 * SCENARIO 1: Storm Barra - Scotland Power Grid Failure
 * Extreme weather causing cascade infrastructure failure
 */
export const scenario1_StormBarra: CrisisScenario = {
  id: 'UK-CRISIS-001',
  name: 'Storm Barra: Scotland Power Grid Cascade Failure',
  description: 'Extreme winds (90mph gusts) cause multiple power transmission failures across Central Scotland, triggering cascade failures in water supply, telecommunications, and hospital backup systems.',
  location: {
    name: 'Central Scotland (Glasgow, Edinburgh)',
    lat: 55.8642,
    lng: -4.2518
  },
  severity: 'critical',
  duration: '72 hours',
  timeline: [
    { time: 'T+0:00', event: 'Met Office issues Red Warning for extreme winds', severity: 'critical' },
    { time: 'T+2:30', event: 'National Grid Substation Alpha knocked offline by fallen tree', severity: 'critical' },
    { time: 'T+2:45', event: 'Cascade failure: 250,000 homes lose power', severity: 'critical' },
    { time: 'T+3:15', event: 'Glasgow Royal Infirmary switches to backup generators', severity: 'warning' },
    { time: 'T+4:00', event: 'Water treatment plants lose power - 500,000 without water', severity: 'critical' },
    { time: 'T+6:00', event: 'BT telecommunications hub degraded service', severity: 'warning' },
    { time: 'T+12:00', event: 'Emergency services report 45 casualties, 12 critical', severity: 'critical' },
    { time: 'T+18:00', event: 'Army deployed to assist with emergency power restoration', severity: 'info' },
    { time: 'T+36:00', event: 'Partial power restoration - 60% capacity', severity: 'warning' },
    { time: 'T+72:00', event: 'Full power restored, water supplies resuming', severity: 'info' }
  ],
  weatherWarnings: [
    {
      id: 'MW-SB-001',
      type: 'Wind',
      level: 3, // Red Warning
      title: 'Red Warning: Storm Barra - Exceptionally Strong Winds',
      description: 'Gusts up to 90mph expected across Central Scotland. Danger to life from flying debris, falling trees, and large waves. Widespread power cuts and travel disruption extremely likely.',
      affectedAreas: ['Glasgow', 'Edinburgh', 'Stirling', 'Perth', 'Dundee'],
      issueDate: new Date('2025-10-15T06:00:00Z').toISOString(),
      validFrom: new Date('2025-10-15T10:00:00Z').toISOString(),
      validTo: new Date('2025-10-17T18:00:00Z').toISOString(),
      likelihood: 'Very High',
      impact: 'Very High',
      geometry: {
        type: 'Polygon',
        coordinates: [[[-4.5, 55.5], [-3.0, 55.5], [-3.0, 57.0], [-4.5, 57.0], [-4.5, 55.5]]]
      },
      regions: ['Scotland']
    }
  ],
  infrastructure: [
    {
      id: 'INFRA-SB-001',
      name: 'National Grid Substation Alpha',
      type: 'power-distribution',
      location: { lat: 55.8642, lng: -4.2518, address: 'Industrial Estate North, Glasgow' },
      status: 'offline',
      capacity: 500000,
      serviceArea: 15,
      operator: 'National Grid',
      criticality: 'critical',
      dependencies: ['INFRA-SB-005'],
      population_served: 250000
    },
    {
      id: 'INFRA-SB-002',
      name: 'Glasgow Royal Infirmary',
      type: 'hospital',
      location: { lat: 55.8633, lng: -4.2382, address: 'Glasgow Royal Infirmary' },
      status: 'degraded',
      capacity: 1000,
      serviceArea: 20,
      operator: 'NHS Greater Glasgow',
      criticality: 'critical',
      dependencies: ['INFRA-SB-001'],
      population_served: 800000
    },
    {
      id: 'INFRA-SB-003',
      name: 'Scottish Water Treatment Plant',
      type: 'water-treatment',
      location: { lat: 55.8824, lng: -4.2844, address: 'Loch Katrine Treatment' },
      status: 'offline',
      capacity: 2000000,
      serviceArea: 30,
      operator: 'Scottish Water',
      criticality: 'critical',
      dependencies: ['INFRA-SB-001'],
      population_served: 500000
    },
    {
      id: 'INFRA-SB-004',
      name: 'BT Edinburgh Communications Hub',
      type: 'telecommunications',
      location: { lat: 55.9533, lng: -3.1883, address: 'Edinburgh Tech Park' },
      status: 'degraded',
      serviceArea: 50,
      operator: 'BT Group',
      criticality: 'high',
      dependencies: ['INFRA-SB-001'],
      population_served: 1200000
    },
    {
      id: 'INFRA-SB-005',
      name: 'Longannet Power Station',
      type: 'power-generation',
      location: { lat: 56.0444, lng: -3.6533, address: 'Longannet, Fife' },
      status: 'operational',
      capacity: 2400000,
      serviceArea: 80,
      operator: 'SSE',
      criticality: 'critical',
      dependencies: [],
      population_served: 2000000
    }
  ],
  infrastructureRisk: {
    location: { lat: 55.8642, lng: -4.2518 },
    radius: 30000,
    criticalInfrastructure: [], // Populated from above
    riskScore: 95,
    riskLevel: 'critical',
    dependencies: {
      power: 2,
      water: 1,
      transport: 0,
      communications: 1
    },
    populationAtRisk: 2750000
  },
  majorIncidents: [
    {
      id: 'MI-SB-001',
      type: 'major-incident',
      title: 'Storm Barra Multi-Casualty Event',
      description: '45 casualties reported across Central Scotland. 12 critical injuries from falling debris and collapsed structures. Emergency services responding to 200+ incidents.',
      location: { lat: 55.8642, lng: -4.2518, area: 'Central Scotland' },
      status: 'active',
      severity: 5,
      timestamp: new Date('2025-10-15T14:00:00Z').toISOString(),
      affectedArea: 50,
      casualties: { confirmed: 45, estimated: 60 },
      policeForces: ['police-scotland', 'scottish-fire-rescue']
    }
  ],
  crimeData: [],
  recommendations: [
    'Immediate deployment of Army engineers to assist with power restoration at National Grid Substation Alpha',
    'Establish emergency water distribution points in affected areas - coordinate with Scottish Water and local authorities',
    'Priority power restoration to Glasgow Royal Infirmary and other critical healthcare facilities',
    'Deploy mobile telecommunications units to restore emergency services communications',
    'Implement emergency traffic management to prevent accidents from fallen trees and debris',
    'Coordinate with utility companies to pre-position repair crews for rapid response',
    'Activate Scottish Resilience Partnership emergency protocols',
    'Issue public warning via Emergency Alerts system for residents to shelter in place'
  ],
  expectedImpact: {
    casualties: { min: 45, max: 100 },
    economicLoss: '£500M - £800M',
    populationAffected: 2750000,
    criticalInfrastructureDown: 4
  },
  responseTime: '2-3 hours for initial response, 72 hours for full restoration',
  agencies: [
    'Police Scotland',
    'Scottish Fire and Rescue Service',
    'Scottish Ambulance Service',
    'National Grid',
    'Scottish Water',
    'NHS Scotland',
    'Scottish Government Resilience Room',
    'British Army (3rd Division)',
    'Met Office'
  ]
}

/**
 * SCENARIO 2: Thames Barrier Failure - London Flood
 * Critical infrastructure failure during high tide
 */
export const scenario2_ThamesBarrier: CrisisScenario = {
  id: 'UK-CRISIS-002',
  name: 'Thames Barrier Catastrophic Failure - Central London Flood',
  description: 'Mechanical failure of Thames Barrier during spring tide and storm surge. Flood waters inundate Central London, affecting Parliament, government buildings, hospitals, and Underground stations.',
  location: {
    name: 'Central London',
    lat: 51.5074,
    lng: -0.1278
  },
  severity: 'critical',
  duration: '96 hours',
  timeline: [
    { time: 'T+0:00', event: 'Thames Barrier experiences mechanical failure during high tide', severity: 'critical' },
    { time: 'T+0:15', event: 'Environment Agency issues severe flood warning for Central London', severity: 'critical' },
    { time: 'T+1:00', event: 'Flood waters reach Westminster - Parliament evacuated', severity: 'critical' },
    { time: 'T+1:30', event: '15 Underground stations flooded, entire network shut down', severity: 'critical' },
    { time: 'T+2:00', event: 'St Thomas\' Hospital evacuating critical patients', severity: 'critical' },
    { time: 'T+3:00', event: '250,000 residents ordered to evacuate flood zones', severity: 'critical' },
    { time: 'T+6:00', event: 'Thames Water treatment plants compromised - sewage contamination risk', severity: 'critical' },
    { time: 'T+12:00', event: 'Emergency COBRA meeting convened at Cabinet Office Briefing Room', severity: 'info' },
    { time: 'T+24:00', event: 'Army engineers deploy temporary flood barriers', severity: 'info' },
    { time: 'T+48:00', event: 'Water levels begin to recede as tide turns', severity: 'warning' },
    { time: 'T+96:00', event: 'Initial assessment complete - repairs to take 6 months', severity: 'warning' }
  ],
  weatherWarnings: [
    {
      id: 'MW-TB-001',
      type: 'Rain',
      level: 3,
      title: 'Red Warning: Severe Flooding - Central London',
      description: 'Thames Barrier failure combined with spring tide. Severe flooding affecting Central London. Danger to life. Immediate evacuation required.',
      affectedAreas: ['Westminster', 'Southwark', 'Tower Hamlets', 'Lambeth', 'City of London'],
      issueDate: new Date('2025-10-15T08:00:00Z').toISOString(),
      validFrom: new Date('2025-10-15T09:00:00Z').toISOString(),
      validTo: new Date('2025-10-19T12:00:00Z').toISOString(),
      likelihood: 'Very High',
      impact: 'Very High',
      geometry: {
        type: 'Polygon',
        coordinates: [[[-0.2, 51.48], [0.05, 51.48], [0.05, 51.55], [-0.2, 51.55], [-0.2, 51.48]]]
      },
      regions: ['London & South East']
    }
  ],
  infrastructure: [],
  infrastructureRisk: {
    location: { lat: 51.5074, lng: -0.1278 },
    radius: 10000,
    criticalInfrastructure: [],
    riskScore: 98,
    riskLevel: 'critical',
    dependencies: {
      power: 3,
      water: 2,
      transport: 5,
      communications: 2
    },
    populationAtRisk: 1500000
  },
  majorIncidents: [],
  crimeData: [],
  recommendations: [
    'Immediate evacuation of 250,000 residents in flood-risk zones within 2-mile radius of Thames',
    'Deploy Royal Navy engineering teams to assess Thames Barrier repair requirements',
    'Activate London Resilience Partnership emergency protocols and establish emergency coordination center',
    'Shut down London Underground network and evacuate all stations below flood line',
    'Relocate Parliament and government operations to secure alternate sites',
    'Deploy Army Civil Contingencies Response Force for search and rescue operations',
    'Establish emergency accommodation centers in high ground areas (North London, Hampstead)',
    'Coordinate with Thames Water to prevent sewage contamination and water supply compromise'
  ],
  expectedImpact: {
    casualties: { min: 100, max: 500 },
    economicLoss: '£5B - £10B',
    populationAffected: 1500000,
    criticalInfrastructureDown: 12
  },
  responseTime: '1 hour for evacuation orders, 6+ months for full repairs',
  agencies: [
    'Metropolitan Police',
    'London Fire Brigade',
    'London Ambulance Service',
    'Environment Agency',
    'Thames Water',
    'Transport for London',
    'Royal Navy',
    'British Army',
    'Cabinet Office',
    'COBRA'
  ]
}

/**
 * SCENARIO 3: Manchester Cyber Attack - Critical Infrastructure
 * Coordinated cyber attack on Manchester utilities and services
 */
export const scenario3_ManchesterCyber: CrisisScenario = {
  id: 'UK-CRISIS-003',
  name: 'Manchester Coordinated Cyber Attack on Critical Infrastructure',
  description: 'Sophisticated state-sponsored cyber attack targeting Manchester\'s power grid, water supply, hospital systems, and emergency services networks. Ransomware deployed across multiple systems.',
  location: {
    name: 'Greater Manchester',
    lat: 53.4808,
    lng: -2.2426
  },
  severity: 'critical',
  duration: '120 hours',
  timeline: [
    { time: 'T+0:00', event: 'GCHQ detects anomalous traffic to Manchester utility systems', severity: 'warning' },
    { time: 'T+0:30', event: 'Ransomware deployed - Manchester power grid SCADA systems encrypted', severity: 'critical' },
    { time: 'T+1:00', event: 'United Utilities water treatment systems compromised', severity: 'critical' },
    { time: 'T+1:30', event: 'Manchester Royal Infirmary patient systems down', severity: 'critical' },
    { time: 'T+2:00', event: 'Greater Manchester Police 999 systems degraded', severity: 'critical' },
    { time: 'T+3:00', event: 'National Cyber Security Centre activates emergency response', severity: 'info' },
    { time: 'T+4:00', event: 'Manual override initiated for power grid - partial service', severity: 'warning' },
    { time: 'T+12:00', event: 'GCHQ traces attack origin to foreign state actor', severity: 'info' },
    { time: 'T+24:00', event: 'Backup systems brought online for emergency services', severity: 'warning' },
    { time: 'T+72:00', event: 'Decryption keys obtained - systems recovery begins', severity: 'info' },
    { time: 'T+120:00', event: 'All systems restored - forensic analysis ongoing', severity: 'info' }
  ],
  weatherWarnings: [],
  infrastructure: [],
  infrastructureRisk: {
    location: { lat: 53.4808, lng: -2.2426 },
    radius: 15000,
    criticalInfrastructure: [],
    riskScore: 92,
    riskLevel: 'critical',
    dependencies: {
      power: 2,
      water: 1,
      transport: 1,
      communications: 3
    },
    populationAtRisk: 2800000
  },
  majorIncidents: [
    {
      id: 'MI-MC-001',
      type: 'terrorism',
      title: 'State-Sponsored Cyber Attack on Critical Infrastructure',
      description: 'Coordinated cyber attack on Manchester infrastructure attributed to foreign state actor. Multiple systems compromised including power, water, healthcare, and emergency services.',
      location: { lat: 53.4808, lng: -2.2426, area: 'Greater Manchester' },
      status: 'active',
      severity: 5,
      timestamp: new Date('2025-10-15T10:00:00Z').toISOString(),
      affectedArea: 30,
      casualties: { confirmed: 0, estimated: 0 },
      policeForces: ['greater-manchester', 'gchq', 'ncsc']
    }
  ],
  crimeData: [],
  recommendations: [
    'Activate National Cyber Security Centre emergency response protocols immediately',
    'Isolate all compromised systems from internet - implement air-gap procedures',
    'Deploy manual override systems for critical infrastructure (power, water) to maintain essential services',
    'Coordinate with GCHQ and intelligence services to attribute attack and assess ongoing threat',
    'Implement emergency communications protocols using secure government networks',
    'Brief COBRA on national security implications and potential wider targeting',
    'Activate cyber incident response teams from major utilities and NHS trusts',
    'Coordinate with international partners (Five Eyes) for intelligence sharing and attribution'
  ],
  expectedImpact: {
    casualties: { min: 0, max: 50 },
    economicLoss: '£2B - £4B',
    populationAffected: 2800000,
    criticalInfrastructureDown: 7
  },
  responseTime: '30 minutes for detection, 120 hours for full recovery',
  agencies: [
    'National Cyber Security Centre',
    'GCHQ',
    'Greater Manchester Police',
    'North West Counter Terrorism Unit',
    'National Grid',
    'United Utilities',
    'NHS England',
    'Cabinet Office',
    'Ministry of Defence',
    'MI5'
  ]
}

/**
 * SCENARIO 4: Birmingham Rail Network Attack
 * Coordinated terrorist attack on rail infrastructure
 */
export const scenario4_BirminghamRail: CrisisScenario = {
  id: 'UK-CRISIS-004',
  name: 'Birmingham New Street Multi-Point Rail Attack',
  description: 'Coordinated terrorist attack at Birmingham New Street station and surrounding rail infrastructure. Multiple explosive devices and active shooters. Mass casualty event.',
  location: {
    name: 'Birmingham New Street',
    lat: 52.4778,
    lng: -1.8998
  },
  severity: 'critical',
  duration: '48 hours',
  timeline: [
    { time: 'T+0:00', event: 'Multiple explosions at Birmingham New Street station', severity: 'critical' },
    { time: 'T+0:05', event: 'Reports of active shooters on platforms 7-9', severity: 'critical' },
    { time: 'T+0:10', event: 'West Midlands Police deploy Armed Response Units', severity: 'critical' },
    { time: 'T+0:20', event: 'Station evacuated - estimated 200+ casualties', severity: 'critical' },
    { time: 'T+0:30', event: 'National Rail network shut down across England', severity: 'critical' },
    { time: 'T+1:00', event: 'Counter Terrorism Command takes operational control', severity: 'info' },
    { time: 'T+1:30', event: 'Armed officers neutralize three suspects', severity: 'warning' },
    { time: 'T+2:00', event: 'MI5 confirms attack linked to international terror network', severity: 'info' },
    { time: 'T+4:00', event: 'Emergency COBRA meeting - national threat level raised to CRITICAL', severity: 'critical' },
    { time: 'T+12:00', event: 'Casualty toll confirmed: 87 dead, 215 injured', severity: 'critical' },
    { time: 'T+24:00', event: 'Forensic investigation ongoing - station remains closed', severity: 'warning' },
    { time: 'T+48:00', event: 'Rail services begin phased restoration', severity: 'info' }
  ],
  weatherWarnings: [],
  infrastructure: [],
  infrastructureRisk: {
    location: { lat: 52.4778, lng: -1.8998 },
    radius: 5000,
    criticalInfrastructure: [],
    riskScore: 100,
    riskLevel: 'critical',
    dependencies: {
      power: 1,
      water: 0,
      transport: 3,
      communications: 1
    },
    populationAtRisk: 500000
  },
  majorIncidents: [
    {
      id: 'MI-BR-001',
      type: 'terrorism',
      title: 'Birmingham New Street Coordinated Terror Attack',
      description: 'Coordinated terrorist attack involving multiple explosive devices and armed assailants. Mass casualty event. 87 confirmed fatalities, 215 injured.',
      location: { lat: 52.4778, lng: -1.8998, area: 'Birmingham New Street' },
      status: 'resolved',
      severity: 5,
      timestamp: new Date('2025-10-15T08:30:00Z').toISOString(),
      affectedArea: 2,
      casualties: { confirmed: 87, estimated: 87 },
      policeForces: ['west-midlands', 'counter-terrorism-command', 'national-armed-police']
    }
  ],
  crimeData: [],
  recommendations: [
    'Immediate lockdown of Birmingham New Street and evacuation of all personnel',
    'Deploy Counter Terrorism Specialist Firearms Officers and Armed Response Units',
    'Activate Major Incident protocols - establish Gold Command at West Midlands Police HQ',
    'Shut down National Rail network to prevent further attacks and secure infrastructure',
    'Deploy bomb disposal teams to sweep station and surrounding rail network',
    'Establish casualty clearing stations and surge hospital capacity across Birmingham',
    'Coordinate with MI5 and Counter Terrorism Command for intelligence on suspects and network',
    'Convene COBRA to assess national security implications and raise threat level to CRITICAL',
    'Implement Operation Temperer - deploy military to support police at key transport hubs nationwide'
  ],
  expectedImpact: {
    casualties: { min: 87, max: 300 },
    economicLoss: '£1B - £2B',
    populationAffected: 500000,
    criticalInfrastructureDown: 1
  },
  responseTime: '5 minutes for initial armed response, 48 hours for scene clearance',
  agencies: [
    'West Midlands Police',
    'Counter Terrorism Command',
    'MI5',
    'British Transport Police',
    'West Midlands Fire Service',
    'West Midlands Ambulance Service',
    'National Rail',
    'British Army',
    'Cabinet Office',
    'COBRA'
  ]
}

/**
 * SCENARIO 5: Nuclear Power Station - Sizewell B Emergency
 * Nuclear incident at Sizewell B requiring emergency response
 */
export const scenario5_Sizewell: CrisisScenario = {
  id: 'UK-CRISIS-005',
  name: 'Sizewell B Nuclear Power Station Emergency',
  description: 'Reactor cooling system failure at Sizewell B nuclear power station in Suffolk. Potential for radioactive release. Mass evacuation of 20-mile radius affecting 500,000 people.',
  location: {
    name: 'Sizewell B, Suffolk',
    lat: 52.2137,
    lng: 1.6209
  },
  severity: 'critical',
  duration: '168 hours (7 days)',
  timeline: [
    { time: 'T+0:00', event: 'Sizewell B reactor coolant pump failure detected', severity: 'warning' },
    { time: 'T+0:30', event: 'Emergency cooling systems activated', severity: 'warning' },
    { time: 'T+1:00', event: 'Backup cooling system fails - reactor temperature rising', severity: 'critical' },
    { time: 'T+1:30', event: 'Office for Nuclear Regulation notified - emergency protocols activated', severity: 'critical' },
    { time: 'T+2:00', event: 'REPPIR 2001 emergency evacuation ordered for 20-mile radius', severity: 'critical' },
    { time: 'T+3:00', event: '500,000 residents ordered to evacuate immediately', severity: 'critical' },
    { time: 'T+4:00', event: 'Small radioactive release detected - within safe limits', severity: 'critical' },
    { time: 'T+6:00', event: 'Emergency COBRA meeting - Civil Nuclear Constabulary on site', severity: 'info' },
    { time: 'T+12:00', event: 'EDF engineers establish temporary cooling with mobile units', severity: 'warning' },
    { time: 'T+24:00', event: 'Reactor temperature stabilizing', severity: 'warning' },
    { time: 'T+72:00', event: 'Reactor in safe shutdown mode', severity: 'info' },
    { time: 'T+168:00', event: 'Evacuation order lifted - residents begin return', severity: 'info' }
  ],
  weatherWarnings: [],
  infrastructure: [],
  infrastructureRisk: {
    location: { lat: 52.2137, lng: 1.6209 },
    radius: 32000, // 20 miles
    criticalInfrastructure: [],
    riskScore: 100,
    riskLevel: 'critical',
    dependencies: {
      power: 1,
      water: 1,
      transport: 0,
      communications: 0
    },
    populationAtRisk: 500000
  },
  majorIncidents: [
    {
      id: 'MI-SZ-001',
      type: 'major-incident',
      title: 'Sizewell B Nuclear Emergency - INES Level 4',
      description: 'Reactor cooling system failure at Sizewell B. Small radioactive release detected. Mass evacuation of 500,000 people within 20-mile radius.',
      location: { lat: 52.2137, lng: 1.6209, area: 'Sizewell, Suffolk' },
      status: 'monitoring',
      severity: 5,
      timestamp: new Date('2025-10-15T11:00:00Z').toISOString(),
      affectedArea: 32,
      casualties: { confirmed: 0, estimated: 0 },
      policeForces: ['suffolk', 'civil-nuclear-constabulary', 'onr']
    }
  ],
  crimeData: [],
  recommendations: [
    'Immediate implementation of REPPIR 2001 emergency evacuation procedures for 20-mile radius',
    'Deploy Civil Nuclear Constabulary to secure site and control access',
    'Activate Office for Nuclear Regulation emergency protocols and deploy nuclear safety inspectors',
    'Coordinate mass evacuation with Suffolk Police, Essex Police, and Norfolk Police',
    'Establish emergency reception centers at Ipswich, Colchester, and Felixstowe',
    'Deploy Public Health England Radiation Protection teams to monitor contamination',
    'Activate EDF Energy emergency response teams and deploy mobile cooling equipment',
    'Convene COBRA to coordinate multi-agency response and international notification (IAEA)',
    'Implement potassium iodide distribution to population within inner 5-mile zone'
  ],
  expectedImpact: {
    casualties: { min: 0, max: 100 },
    economicLoss: '£10B - £20B',
    populationAffected: 500000,
    criticalInfrastructureDown: 1
  },
  responseTime: '2 hours for evacuation orders, 7 days for stabilization',
  agencies: [
    'Office for Nuclear Regulation',
    'EDF Energy',
    'Civil Nuclear Constabulary',
    'Suffolk Police',
    'Suffolk Fire and Rescue',
    'East of England Ambulance Service',
    'Public Health England',
    'Environment Agency',
    'Cabinet Office',
    'COBRA',
    'IAEA'
  ]
}

/**
 * Export all scenarios
 */
export const ALL_CRISIS_SCENARIOS: CrisisScenario[] = [
  scenario1_StormBarra,
  scenario2_ThamesBarrier,
  scenario3_ManchesterCyber,
  scenario4_BirminghamRail,
  scenario5_Sizewell
]

/**
 * Get scenario by ID
 */
export function getScenarioById(id: string): CrisisScenario | undefined {
  return ALL_CRISIS_SCENARIOS.find(s => s.id === id)
}

/**
 * Get scenarios by severity
 */
export function getScenariosBySeverity(severity: 'low' | 'medium' | 'high' | 'critical'): CrisisScenario[] {
  return ALL_CRISIS_SCENARIOS.filter(s => s.severity === severity)
}

/**
 * Convert scenario to report data
 */
export function scenarioToReportData(scenario: CrisisScenario): CrisisReportData {
  return {
    title: scenario.name,
    date: new Date().toISOString(),
    location: scenario.location,
    severity: scenario.severity,
    summary: scenario.description,
    weatherWarnings: scenario.weatherWarnings,
    infrastructureRisk: scenario.infrastructureRisk,
    crimesData: scenario.crimeData,
    majorIncidents: scenario.majorIncidents,
    recommendations: scenario.recommendations,
    authorizedBy: 'Cabinet Office - Crisis Management Team',
    classification: 'OFFICIAL-SENSITIVE'
  }
}
