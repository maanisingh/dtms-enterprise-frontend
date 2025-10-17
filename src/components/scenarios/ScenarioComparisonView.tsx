import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { X, TrendingUp, TrendingDown, Minus, AlertCircle, CheckCircle2 } from 'lucide-react'

interface Scenario {
  id: string
  name: string
  description?: string
  parameters: any
  results?: any
  is_favorite: boolean
  created_at: string
}

interface ScenarioComparisonProps {
  scenarios: Scenario[]
  onRemoveScenario?: (scenarioId: string) => void
  onClose?: () => void
}

export function ScenarioComparisonView({ scenarios, onRemoveScenario, onClose }: ScenarioComparisonProps) {
  const [recommendation, setRecommendation] = useState<string | null>(null)

  useEffect(() => {
    if (scenarios.length >= 2) {
      generateRecommendation()
    }
  }, [scenarios])

  const generateRecommendation = () => {
    // Find scenario with best carbon reduction
    let bestScenario = scenarios[0]
    let lowestCarbon = getResultValue(scenarios[0], 'predictedCarbonIntensity') || Infinity

    scenarios.forEach(scenario => {
      const carbon = getResultValue(scenario, 'predictedCarbonIntensity')
      if (carbon && carbon < lowestCarbon) {
        lowestCarbon = carbon
        bestScenario = scenario
      }
    })

    // Find scenario with highest renewable %
    let highestRenewable = getResultValue(scenarios[0], 'predictedRenewablePct') || 0
    let bestRenewableScenario = scenarios[0]

    scenarios.forEach(scenario => {
      const renewable = getResultValue(scenario, 'predictedRenewablePct')
      if (renewable && renewable > highestRenewable) {
        highestRenewable = renewable
        bestRenewableScenario = scenario
      }
    })

    if (bestScenario.id === bestRenewableScenario.id) {
      setRecommendation(`"${bestScenario.name}" achieves the best overall outcome with lowest carbon intensity (${lowestCarbon.toFixed(0)} gCO2/kWh) and highest renewable percentage (${highestRenewable.toFixed(1)}%).`)
    } else {
      setRecommendation(`"${bestScenario.name}" has the lowest carbon intensity (${lowestCarbon.toFixed(0)} gCO2/kWh), while "${bestRenewableScenario.name}" has the highest renewable percentage (${highestRenewable.toFixed(1)}%). Consider your priority: carbon reduction vs renewable adoption.`)
    }
  }

  const getParameterValue = (scenario: Scenario, key: string): number | null => {
    try {
      if (scenario.parameters?.simulation?.[key]) {
        return scenario.parameters.simulation[key]
      }
      return null
    } catch {
      return null
    }
  }

  const getResultValue = (scenario: Scenario, key: string): number | null => {
    try {
      if (scenario.results?.[key]) {
        return scenario.results[key]
      }
      return null
    } catch {
      return null
    }
  }

  const getBaselineValue = (scenario: Scenario, key: string): number | null => {
    try {
      const mapping: Record<string, string> = {
        demand_mw: 'demandMW',
        renewable_percentage: 'renewablePercentage',
        carbon_intensity: 'carbonIntensity',
        wind_generation: 'windGeneration',
        solar_generation: 'solarGeneration'
      }
      const baselineKey = mapping[key] || key
      if (scenario.parameters?.liveData?.[baselineKey]) {
        return scenario.parameters.liveData[baselineKey]
      }
      return null
    } catch {
      return null
    }
  }

  const formatMultiplier = (value: number | null): string => {
    if (value === null) return 'N/A'
    return `${(value * 100).toFixed(0)}%`
  }

  const formatValue = (value: number | null, unit: string = ''): string => {
    if (value === null) return 'N/A'
    return `${value.toFixed(1)}${unit}`
  }

  const compareValues = (scenario1: Scenario, scenario2: Scenario, key: string): JSX.Element => {
    const val1 = getResultValue(scenario1, key)
    const val2 = getResultValue(scenario2, key)

    if (val1 === null || val2 === null) return <Minus className="h-4 w-4 text-gray-500" />

    const diff = val1 - val2
    if (Math.abs(diff) < 0.1) return <Minus className="h-4 w-4 text-gray-500" />

    // For carbon, lower is better
    if (key === 'predictedCarbonIntensity') {
      return diff < 0
        ? <TrendingDown className="h-4 w-4 text-green-500" />
        : <TrendingUp className="h-4 w-4 text-red-500" />
    }

    // For renewable %, higher is better
    if (key === 'predictedRenewablePct') {
      return diff > 0
        ? <TrendingUp className="h-4 w-4 text-green-500" />
        : <TrendingDown className="h-4 w-4 text-red-500" />
    }

    return <Minus className="h-4 w-4 text-gray-500" />
  }

  if (scenarios.length === 0) {
    return (
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">Scenario Comparison</CardTitle>
          <CardDescription>Select scenarios to compare</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-400">
            <AlertCircle className="h-12 w-12 mx-auto mb-4 text-gray-600" />
            <p>No scenarios selected for comparison.</p>
            <p className="text-sm mt-2">Load at least 2 scenarios to see a comparison.</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (scenarios.length === 1) {
    return (
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">Scenario Comparison</CardTitle>
          <CardDescription>Add more scenarios to compare</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-400">
            <AlertCircle className="h-12 w-12 mx-auto mb-4 text-gray-600" />
            <p>Only 1 scenario selected.</p>
            <p className="text-sm mt-2">Load at least 2 scenarios to see a comparison.</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-white flex items-center gap-2">
              Scenario Comparison
              <Badge variant="outline" className="bg-purple-600/20 text-purple-400 border-purple-600">
                {scenarios.length} Scenarios
              </Badge>
            </CardTitle>
            <CardDescription>Compare what-if scenarios side-by-side</CardDescription>
          </div>
          {onClose && (
            <Button onClick={onClose} variant="outline" size="sm" className="border-gray-700 hover:bg-gray-800">
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Recommendation */}
        {recommendation && scenarios.length >= 2 && (
          <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-md">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-blue-400 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-blue-400 font-semibold mb-1">Recommendation</h4>
                <p className="text-gray-300 text-sm">{recommendation}</p>
              </div>
            </div>
          </div>
        )}

        {/* Scenario Headers */}
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${scenarios.length}, 1fr)` }}>
          {scenarios.map((scenario) => (
            <div key={scenario.id} className="p-3 bg-gray-800/50 rounded-md border border-gray-700">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h3 className="text-white font-semibold text-sm">{scenario.name}</h3>
                  {scenario.description && (
                    <p className="text-gray-400 text-xs mt-1">{scenario.description}</p>
                  )}
                </div>
                {onRemoveScenario && (
                  <Button
                    onClick={() => onRemoveScenario(scenario.id)}
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 ml-2"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                )}
              </div>
              <div className="text-xs text-gray-500">
                {new Date(scenario.created_at).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>

        {/* Parameters Section */}
        <div>
          <h4 className="text-white font-semibold mb-3 text-sm">Simulation Parameters</h4>
          <div className="space-y-2">
            {/* Demand Multiplier */}
            <div className="grid gap-4 p-3 bg-gray-800/30 rounded-md" style={{ gridTemplateColumns: `200px repeat(${scenarios.length}, 1fr)` }}>
              <div className="text-gray-300 text-sm">Demand Multiplier</div>
              {scenarios.map((scenario) => {
                const value = getParameterValue(scenario, 'demandMultiplier')
                return (
                  <div key={scenario.id} className="text-white text-sm font-medium">
                    {formatMultiplier(value)}
                  </div>
                )
              })}
            </div>

            {/* Wind Speed Multiplier */}
            <div className="grid gap-4 p-3 bg-gray-800/30 rounded-md" style={{ gridTemplateColumns: `200px repeat(${scenarios.length}, 1fr)` }}>
              <div className="text-gray-300 text-sm">Wind Speed Multiplier</div>
              {scenarios.map((scenario) => {
                const value = getParameterValue(scenario, 'windSpeedMultiplier')
                return (
                  <div key={scenario.id} className="text-white text-sm font-medium">
                    {formatMultiplier(value)}
                  </div>
                )
              })}
            </div>

            {/* Solar Multiplier */}
            <div className="grid gap-4 p-3 bg-gray-800/30 rounded-md" style={{ gridTemplateColumns: `200px repeat(${scenarios.length}, 1fr)` }}>
              <div className="text-gray-300 text-sm">Solar Multiplier</div>
              {scenarios.map((scenario) => {
                const value = getParameterValue(scenario, 'solarMultiplier')
                return (
                  <div key={scenario.id} className="text-white text-sm font-medium">
                    {formatMultiplier(value)}
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div>
          <h4 className="text-white font-semibold mb-3 text-sm">Predicted Results</h4>
          <div className="space-y-2">
            {/* Renewable Percentage */}
            <div className="grid gap-4 p-3 bg-green-500/10 border border-green-500/30 rounded-md" style={{ gridTemplateColumns: `200px repeat(${scenarios.length}, 1fr)` }}>
              <div className="text-green-400 text-sm font-medium">Renewable Energy</div>
              {scenarios.map((scenario, idx) => {
                const value = getResultValue(scenario, 'predictedRenewablePct')
                const baseline = getBaselineValue(scenario, 'renewable_percentage')
                const change = value && baseline ? value - baseline : null
                return (
                  <div key={scenario.id}>
                    <div className="text-green-400 text-sm font-bold">
                      {formatValue(value, '%')}
                    </div>
                    {change !== null && (
                      <div className="text-xs text-gray-400">
                        {change > 0 ? '+' : ''}{change.toFixed(1)}% vs baseline
                      </div>
                    )}
                    {idx > 0 && (
                      <div className="mt-1">
                        {compareValues(scenario, scenarios[0], 'predictedRenewablePct')}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Carbon Intensity */}
            <div className="grid gap-4 p-3 bg-orange-500/10 border border-orange-500/30 rounded-md" style={{ gridTemplateColumns: `200px repeat(${scenarios.length}, 1fr)` }}>
              <div className="text-orange-400 text-sm font-medium">Carbon Intensity</div>
              {scenarios.map((scenario, idx) => {
                const value = getResultValue(scenario, 'predictedCarbonIntensity')
                const baseline = getBaselineValue(scenario, 'carbon_intensity')
                const change = value && baseline ? value - baseline : null
                return (
                  <div key={scenario.id}>
                    <div className="text-orange-400 text-sm font-bold">
                      {formatValue(value, ' gCO2/kWh')}
                    </div>
                    {change !== null && (
                      <div className="text-xs text-gray-400">
                        {change > 0 ? '+' : ''}{change.toFixed(0)} vs baseline
                      </div>
                    )}
                    {idx > 0 && (
                      <div className="mt-1">
                        {compareValues(scenario, scenarios[0], 'predictedCarbonIntensity')}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Demand */}
            <div className="grid gap-4 p-3 bg-gray-800/30 rounded-md" style={{ gridTemplateColumns: `200px repeat(${scenarios.length}, 1fr)` }}>
              <div className="text-gray-300 text-sm">Predicted Demand</div>
              {scenarios.map((scenario) => {
                const value = getResultValue(scenario, 'predictedDemandMW')
                const baseline = getBaselineValue(scenario, 'demand_mw')
                const change = value && baseline ? ((value - baseline) / baseline) * 100 : null
                return (
                  <div key={scenario.id}>
                    <div className="text-white text-sm font-medium">
                      {formatValue(value, ' MW')}
                    </div>
                    {change !== null && (
                      <div className="text-xs text-gray-400">
                        {change > 0 ? '+' : ''}{change.toFixed(1)}% vs baseline
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Impact Summary */}
        <div className="pt-4 border-t border-gray-800">
          <h4 className="text-white font-semibold mb-3 text-sm">Impact Summary</h4>
          <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${scenarios.length}, 1fr)` }}>
            {scenarios.map((scenario) => {
              const renewable = getResultValue(scenario, 'predictedRenewablePct')
              const carbon = getResultValue(scenario, 'predictedCarbonIntensity')
              const renewableBaseline = getBaselineValue(scenario, 'renewable_percentage')
              const carbonBaseline = getBaselineValue(scenario, 'carbon_intensity')

              const renewableImprovement = renewable && renewableBaseline ? renewable > renewableBaseline : false
              const carbonImprovement = carbon && carbonBaseline ? carbon < carbonBaseline : false

              return (
                <div key={scenario.id} className="p-3 bg-gray-800/50 rounded-md border border-gray-700">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      {renewableImprovement ? (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-yellow-500" />
                      )}
                      <span className="text-xs text-gray-300">
                        {renewableImprovement ? 'Renewable ↑' : 'Renewable ↓'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {carbonImprovement ? (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-yellow-500" />
                      )}
                      <span className="text-xs text-gray-300">
                        {carbonImprovement ? 'Carbon ↓' : 'Carbon ↑'}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="text-xs text-gray-500 pt-2 border-t border-gray-800">
          💡 Green indicators show improvements vs baseline. Compare scenarios to find the optimal strategy.
        </div>
      </CardContent>
    </Card>
  )
}
