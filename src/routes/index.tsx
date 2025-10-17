import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useEffect } from 'react'

export const Route = createFileRoute('/')({
  component: Dashboard,
})

interface LiveEnergyData {
  carbon_intensity: {
    intensity_gco2_kwh: number
    intensity_index: string
  }
  current_grid?: {
    renewable_percentage: number
    demand_mw: number
  }
  weather: {
    current: {
      temperature_c: number
      wind_speed_ms: number
      solar_radiation_wm2: number
    }
  }
  is_live_data: boolean
}

function Dashboard() {
  const [liveData, setLiveData] = useState<LiveEnergyData | null>(null)
  const [loading, setLoading] = useState(true)
  const [userCount, setUserCount] = useState(50)
  const [currentPlatform, setCurrentPlatform] = useState('palantir')

  useEffect(() => {
    const fetchLiveData = async () => {
      try {
        const response = await fetch('/api/energy/live')
        if (response.ok) {
          const data = await response.json()
          setLiveData(data)
        }
      } catch (err) {
        console.error('Failed to fetch live data:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchLiveData()
    const interval = setInterval(fetchLiveData, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  // ROI Calculator
  const calculateROI = () => {
    const costs = {
      palantir: { year1: 5000000, recurring: 3000000 },
      databricks: { year1: 500000, recurring: 350000 },
      tableau: { year1: 200000, recurring: 145000 },
      dtms: { year1: 150000, recurring: 100000 }
    }

    const platform = costs[currentPlatform as keyof typeof costs]
    const dtms = costs.dtms

    const totalCost5yr = platform.year1 + (platform.recurring * 4)
    const dtmsCost5yr = dtms.year1 + (dtms.recurring * 4)
    const savings = totalCost5yr - dtmsCost5yr
    const savingsPercent = ((savings / totalCost5yr) * 100).toFixed(0)
    const roi = ((savings / dtmsCost5yr) * 100).toFixed(0)

    return {
      competitorCost: totalCost5yr,
      dtmsCost: dtmsCost5yr,
      savings,
      savingsPercent,
      roi
    }
  }

  const roi = calculateROI()

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(to bottom right, #020617, #1e3a8a, #020617)',
      padding: '2rem',
    }}>
      {/* Hero Section */}
      <div style={{ marginBottom: '3rem', textAlign: 'center', maxWidth: '900px', margin: '0 auto 3rem auto' }}>
        <h1 style={{ fontSize: '3.5rem', fontWeight: 'bold', color: 'white', marginBottom: '1rem', lineHeight: '1.2' }}>
          Enterprise Analytics Platform
        </h1>
        <p style={{ fontSize: '1.5rem', color: '#60a5fa', fontWeight: '600', marginBottom: '0.5rem' }}>
          95% Cheaper Than Palantir
        </p>
        <p style={{ color: '#94a3b8', fontSize: '1.125rem', marginBottom: '2rem' }}>
          Deploy in 2-4 weeks • GDPR, NIS2 & DORA compliant • 5 Industry Templates included
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button style={{
            backgroundColor: '#3b82f6',
            color: 'white',
            padding: '1rem 2rem',
            borderRadius: '0.5rem',
            border: 'none',
            fontSize: '1.125rem',
            fontWeight: '600',
            cursor: 'pointer',
            boxShadow: '0 4px 6px rgba(59, 130, 246, 0.3)'
          }}>
            Start Free Beta →
          </button>
          <Link to="/industries/energy" style={{ textDecoration: 'none' }}>
            <button style={{
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              color: 'white',
              padding: '1rem 2rem',
              borderRadius: '0.5rem',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              fontSize: '1.125rem',
              fontWeight: '600',
              cursor: 'pointer'
            }}>
              View Live Demo
            </button>
          </Link>
        </div>
      </div>

      {/* Live Data Stats */}
      <div style={{ marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '600', color: 'white', marginBottom: '1.5rem' }}>
          📊 Live UK Energy Data
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
          {/* Carbon Intensity Card */}
          <div style={{ backgroundColor: 'rgba(15, 23, 42, 0.5)', borderRadius: '0.5rem', padding: '1.5rem', border: '1px solid #334155' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🍃</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white' }}>
              {loading ? '...' : liveData?.carbon_intensity.intensity_gco2_kwh || 'N/A'}
              <span style={{ fontSize: '1rem', color: '#94a3b8', marginLeft: '0.5rem' }}>gCO2/kWh</span>
            </div>
            <div style={{ fontSize: '0.875rem', color: '#94a3b8', marginTop: '0.5rem' }}>Carbon Intensity</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>
              {loading ? 'Loading...' : liveData?.carbon_intensity?.intensity_index?.toUpperCase() || 'N/A'}
            </div>
            {liveData?.is_live_data && (
              <div style={{ marginTop: '0.5rem', display: 'inline-block', padding: '0.25rem 0.5rem', backgroundColor: '#10b981', color: 'white', borderRadius: '0.25rem', fontSize: '0.75rem' }}>
                LIVE
              </div>
            )}
          </div>

          {/* Renewable % Card */}
          <div style={{ backgroundColor: 'rgba(15, 23, 42, 0.5)', borderRadius: '0.5rem', padding: '1.5rem', border: '1px solid #334155' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📈</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white' }}>
              {loading ? '...' : liveData?.current_grid?.renewable_percentage?.toFixed(1) || 'N/A'}
              <span style={{ fontSize: '1rem', color: '#94a3b8', marginLeft: '0.5rem' }}>%</span>
            </div>
            <div style={{ fontSize: '0.875rem', color: '#94a3b8', marginTop: '0.5rem' }}>Renewable Energy</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>Current UK Grid Mix</div>
          </div>

          {/* Wind Speed Card */}
          <div style={{ backgroundColor: 'rgba(15, 23, 42, 0.5)', borderRadius: '0.5rem', padding: '1.5rem', border: '1px solid #334155' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>💨</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white' }}>
              {loading ? '...' : liveData?.weather?.current?.wind_speed_ms?.toFixed(1) || 'N/A'}
              <span style={{ fontSize: '1rem', color: '#94a3b8', marginLeft: '0.5rem' }}>m/s</span>
            </div>
            <div style={{ fontSize: '0.875rem', color: '#94a3b8', marginTop: '0.5rem' }}>Wind Speed</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>Live Weather (London)</div>
          </div>

          {/* Solar Radiation Card */}
          <div style={{ backgroundColor: 'rgba(15, 23, 42, 0.5)', borderRadius: '0.5rem', padding: '1.5rem', border: '1px solid #334155' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>☀️</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white' }}>
              {loading ? '...' : liveData?.weather?.current?.solar_radiation_wm2?.toFixed(0) || 'N/A'}
              <span style={{ fontSize: '1rem', color: '#94a3b8', marginLeft: '0.5rem' }}>W/m²</span>
            </div>
            <div style={{ fontSize: '0.875rem', color: '#94a3b8', marginTop: '0.5rem' }}>Solar Radiation</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>Current Irradiance</div>
          </div>
        </div>
      </div>

      {/* ROI Calculator */}
      <div style={{
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        border: '2px solid #3b82f6',
        borderRadius: '0.5rem',
        padding: '2rem',
        marginBottom: '3rem'
      }}>
        <h2 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white', marginBottom: '1.5rem', textAlign: 'center' }}>
          💰 ROI Calculator - See Your Savings
        </h2>
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ color: 'white', display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
              Compare DTMS to:
            </label>
            <select
              value={currentPlatform}
              onChange={(e) => setCurrentPlatform(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '0.375rem',
                border: '1px solid #475569',
                backgroundColor: '#1e293b',
                color: 'white',
                fontSize: '1rem'
              }}
            >
              <option value="palantir">Palantir</option>
              <option value="databricks">Databricks</option>
              <option value="tableau">Tableau</option>
            </select>
          </div>

          <div style={{ backgroundColor: 'rgba(15, 23, 42, 0.8)', padding: '1.5rem', borderRadius: '0.5rem', marginBottom: '1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <p style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                  {currentPlatform.charAt(0).toUpperCase() + currentPlatform.slice(1)} (5 years)
                </p>
                <p style={{ color: '#ef4444', fontSize: '1.75rem', fontWeight: 'bold' }}>
                  €{(roi.competitorCost / 1000000).toFixed(1)}M
                </p>
              </div>
              <div>
                <p style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '0.25rem' }}>DTMS (5 years)</p>
                <p style={{ color: '#10b981', fontSize: '1.75rem', fontWeight: 'bold' }}>
                  €{(roi.dtmsCost / 1000).toFixed(0)}k
                </p>
              </div>
            </div>
            <div style={{ borderTop: '1px solid #334155', paddingTop: '1rem' }}>
              <p style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Your Savings</p>
              <p style={{ color: '#10b981', fontSize: '2.5rem', fontWeight: 'bold' }}>
                €{(roi.savings / 1000000).toFixed(1)}M
              </p>
              <p style={{ color: '#10b981', fontSize: '1.125rem' }}>
                {roi.savingsPercent}% cost reduction • {roi.roi}x ROI
              </p>
            </div>
          </div>

          <p style={{ color: '#64748b', fontSize: '0.875rem', textAlign: 'center' }}>
            Based on 100 users. Enterprise pricing available.
          </p>
        </div>
      </div>

      {/* Industry Templates */}
      <div style={{ marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white', marginBottom: '0.5rem', textAlign: 'center' }}>
          🏭 5 Industry Templates - Deploy in 2-4 Weeks
        </h2>
        <p style={{ color: '#94a3b8', textAlign: 'center', marginBottom: '2rem' }}>
          Pre-built solutions with live data integration, ML forecasting, and compliance automation
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {[
            { name: 'Energy & Utilities', icon: '⚡', value: '€2-10M/year', status: 'LIVE', link: '/industries/energy' },
            { name: 'Manufacturing', icon: '🏭', value: '€3.5-7.5M/year', status: 'Coming Soon', link: null },
            { name: 'Financial Services', icon: '💰', value: '€4.6-27M/year', status: 'Coming Soon', link: null },
            { name: 'Logistics', icon: '🚚', value: '€2-3.8M/year', status: 'Coming Soon', link: null },
            { name: 'Retail', icon: '🛒', value: '€3.7-11M/year', status: 'Coming Soon', link: null }
          ].map((industry, i) => {
            const card = (
              <div key={i} style={{
                backgroundColor: industry.status === 'LIVE' ? 'rgba(234, 179, 8, 0.1)' : 'rgba(15, 23, 42, 0.5)',
                borderRadius: '0.5rem',
                padding: '1.5rem',
                border: industry.status === 'LIVE' ? '2px solid #eab308' : '1px solid #334155',
                cursor: industry.link ? 'pointer' : 'default',
                transition: 'transform 0.2s',
                ':hover': { transform: industry.link ? 'scale(1.02)' : 'none' }
              }}>
                <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>{industry.icon}</div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: 'white', marginBottom: '0.5rem' }}>
                  {industry.name}
                </h3>
                <p style={{ color: '#10b981', fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: '500' }}>
                  {industry.value}
                </p>
                <div style={{
                  display: 'inline-block',
                  padding: '0.25rem 0.75rem',
                  backgroundColor: industry.status === 'LIVE' ? '#10b981' : '#64748b',
                  color: 'white',
                  borderRadius: '0.25rem',
                  fontSize: '0.75rem',
                  fontWeight: '600'
                }}>
                  {industry.status}
                </div>
              </div>
            )

            return industry.link ? <Link key={i} to={industry.link} style={{ textDecoration: 'none' }}>{card}</Link> : card
          })}
        </div>
      </div>

      {/* Compliance Automation */}
      <div style={{
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        border: '2px solid #10b981',
        borderRadius: '0.5rem',
        padding: '2rem',
        marginBottom: '3rem'
      }}>
        <h2 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white', marginBottom: '0.5rem', textAlign: 'center' }}>
          🛡️ EU Compliance Automation - €3.5M Value
        </h2>
        <p style={{ color: '#94a3b8', textAlign: 'center', marginBottom: '2rem' }}>
          Built-in GDPR, NIS2, and DORA compliance - no additional development required
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
          {[
            { name: 'GDPR Automation', value: '€2M saved', features: ['Art. 15, 17, 20 compliant', 'Automated breach reporting', 'Privacy by design'] },
            { name: 'NIS2 Directive', value: '€500k saved', features: ['Risk management', '24h/72h/30d reporting', 'Business continuity'] },
            { name: 'DORA (Financial)', value: '€1M saved', features: ['ICT risk management', 'Resilience testing', 'Third-party vendor control'] }
          ].map((item, i) => (
            <div key={i} style={{ backgroundColor: 'rgba(15, 23, 42, 0.8)', borderRadius: '0.5rem', padding: '1.5rem', border: '1px solid #10b981' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: 'white', marginBottom: '0.5rem' }}>
                {item.name}
              </h3>
              <p style={{ color: '#10b981', fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
                {item.value}
              </p>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {item.features.map((feature, j) => (
                  <li key={j} style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '0.5rem', paddingLeft: '1.5rem', position: 'relative' }}>
                    <span style={{ position: 'absolute', left: 0 }}>✅</span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Competitive Advantages */}
      <div style={{
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        borderRadius: '0.5rem',
        padding: '2rem',
        border: '1px solid #334155',
        marginBottom: '3rem'
      }}>
        <h2 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white', marginBottom: '2rem', textAlign: 'center' }}>
          🎯 What Palantir Can't Match
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
          {[
            { title: 'Transparent Pricing', desc: 'Public pricing online (no NDA required)', icon: '💰' },
            { title: '3x Faster Deploy', desc: '2-4 weeks vs 6-12 months', icon: '⚡' },
            { title: 'EU-First', desc: 'GDPR/NIS2/DORA built-in', icon: '🇪🇺' },
            { title: 'No Lock-In', desc: 'Export anytime, self-host option', icon: '🔓' },
            { title: '10 Physics Engines', desc: 'Digital twin simulations', icon: '🔬' },
            { title: '5 Industry Templates', desc: 'Pre-configured solutions', icon: '🏭' }
          ].map((item, i) => (
            <div key={i} style={{ textAlign: 'center', padding: '1.5rem', backgroundColor: 'rgba(51, 65, 85, 0.5)', borderRadius: '0.5rem' }}>
              <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>{item.icon}</div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: 'white', marginBottom: '0.5rem' }}>
                {item.title}
              </h3>
              <p style={{ fontSize: '0.875rem', color: '#94a3b8' }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div style={{
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        border: '2px solid #3b82f6',
        borderRadius: '0.5rem',
        padding: '3rem',
        textAlign: 'center'
      }}>
        <h2 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'white', marginBottom: '1rem' }}>
          Ready to Save €15M+?
        </h2>
        <p style={{ color: '#cbd5e1', fontSize: '1.25rem', marginBottom: '2rem', maxWidth: '600px', margin: '0 auto 2rem auto' }}>
          Join our FREE beta program. 6 months free access + 50% off Year 1. Limited to 10 companies (2 per industry).
        </p>
        <button style={{
          backgroundColor: '#3b82f6',
          color: 'white',
          padding: '1.25rem 3rem',
          borderRadius: '0.5rem',
          border: 'none',
          fontSize: '1.25rem',
          fontWeight: '600',
          cursor: 'pointer',
          boxShadow: '0 6px 12px rgba(59, 130, 246, 0.4)',
          marginBottom: '1rem'
        }}>
          Apply for Beta Access →
        </button>
        <p style={{ color: '#64748b', fontSize: '0.875rem' }}>
          No credit card required • Deploy in 2-4 weeks • Cancel anytime
        </p>
      </div>
    </div>
  )
}
