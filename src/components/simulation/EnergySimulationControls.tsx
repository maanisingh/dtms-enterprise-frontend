import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
import { Label } from '../ui/label'
import { Button } from '../ui/button'
import { Slider } from '../ui/slider'
import { Badge } from '../ui/badge'
import { RefreshCw, TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface SimulationParameters {
  demandMultiplier: number
  windSpeedMultiplier: number
  solarMultiplier: number
}

interface SimulationResults {
  predictedDemandMW: number
  predictedRenewablePct: number
  predictedCarbonIntensity: number
  predictedWindGeneration: number
  predictedSolarGeneration: number
  impact: {
    demandChange: number
    renewableChange: number
    carbonChange: number
  }
}

interface LiveData {
  demand_mw: number
  renewable_percentage: number
  carbon_intensity: number
  wind_generation: number
  solar_generation: number
}

interface SimulationControlsProps {
  liveData: LiveData | null
  onParametersChange?: (params: SimulationParameters, results: SimulationResults) => void
}

export function EnergySimulationControls({ liveData, onParametersChange }: SimulationControlsProps) {
  const [demandMultiplier, setDemandMultiplier] = useState(1.0)
  const [windSpeedMultiplier, setWindSpeedMultiplier] = useState(1.0)
  const [solarMultiplier, setSolarMultiplier] = useState(1.0)

  const calculateResults = (): SimulationResults | null => {
    if (!liveData) return null

    const predictedDemandMW = liveData.demand_mw * demandMultiplier
    const baseWindGen = liveData.wind_generation
    const baseSolarGen = liveData.solar_generation || baseWindGen * 0.3
    const predictedWindGen = baseWindGen * windSpeedMultiplier
    const predictedSolarGen = baseSolarGen * solarMultiplier

    const totalGeneration = predictedDemandMW * 1.1
    const renewableGeneration = predictedWindGen + predictedSolarGen
    const predictedRenewablePct = (renewableGeneration / totalGeneration) * 100

    const renewableFactor = predictedRenewablePct / 100
    const baseCarbonIntensity = 250
    const predictedCarbonIntensity = baseCarbonIntensity * (1 - renewableFactor * 0.8)

    const impact = {
      demandChange: ((predictedDemandMW - liveData.demand_mw) / liveData.demand_mw) * 100,
      renewableChange: predictedRenewablePct - liveData.renewable_percentage,
      carbonChange: predictedCarbonIntensity - liveData.carbon_intensity
    }

    return {
      predictedDemandMW,
      predictedRenewablePct,
      predictedCarbonIntensity,
      predictedWindGeneration: predictedWindGen,
      predictedSolarGeneration: predictedSolarGen,
      impact
    }
  }

  const results = calculateResults()

  useEffect(() => {
    if (results && onParametersChange) {
      const params: SimulationParameters = {
        demandMultiplier,
        windSpeedMultiplier,
        solarMultiplier
      }
      onParametersChange(params, results)
    }
  }, [demandMultiplier, windSpeedMultiplier, solarMultiplier])

  const resetParameters = () => {
    setDemandMultiplier(1.0)
    setWindSpeedMultiplier(1.0)
    setSolarMultiplier(1.0)
  }

  if (!liveData) {
    return (
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">Simulation Controls</CardTitle>
          <CardDescription>Adjust parameters to simulate different scenarios</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-gray-400 text-center py-8">Loading live data...</p>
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
              Simulation Controls
              <Badge variant="outline" className="bg-blue-600/20 text-blue-400 border-blue-600">
                What-If Analysis
              </Badge>
            </CardTitle>
            <CardDescription>Adjust parameters to simulate different scenarios</CardDescription>
          </div>
          <Button onClick={resetParameters} variant="outline" size="sm" className="border-gray-700 hover:bg-gray-800">
            <RefreshCw className="h-4 w-4 mr-2" />
            Reset
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-gray-300">Demand Multiplier</Label>
            <Badge variant="outline" className="bg-gray-800 border-gray-700">
              {(demandMultiplier * 100).toFixed(0)}%
            </Badge>
          </div>
          <Slider
            value={[demandMultiplier]}
            onValueChange={([value]) => setDemandMultiplier(value)}
            min={0.5}
            max={2.0}
            step={0.1}
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>50%</span><span>100%</span><span>200%</span>
          </div>
          {results && (
            <div className="p-3 bg-gray-800/50 rounded-md text-sm">
              <div className="flex justify-between text-white">
                <span>Predicted Demand</span>
                <span className="font-semibold">{results.predictedDemandMW.toFixed(0)} MW</span>
              </div>
              <div className="text-gray-400 mt-1">
                {results.impact.demandChange > 0 ? '+' : ''}{results.impact.demandChange.toFixed(1)}% vs live
              </div>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-gray-300">Wind Speed Multiplier</Label>
            <Badge variant="outline" className="bg-gray-800 border-gray-700">
              {(windSpeedMultiplier * 100).toFixed(0)}%
            </Badge>
          </div>
          <Slider
            value={[windSpeedMultiplier]}
            onValueChange={([value]) => setWindSpeedMultiplier(value)}
            min={0.5}
            max={2.0}
            step={0.1}
          />
          {results && (
            <div className="p-3 bg-gray-800/50 rounded-md text-sm">
              <div className="flex justify-between text-white">
                <span>Predicted Wind</span>
                <span className="font-semibold">{results.predictedWindGeneration.toFixed(0)} MW</span>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-gray-300">Solar Multiplier</Label>
            <Badge variant="outline" className="bg-gray-800 border-gray-700">
              {(solarMultiplier * 100).toFixed(0)}%
            </Badge>
          </div>
          <Slider
            value={[solarMultiplier]}
            onValueChange={([value]) => setSolarMultiplier(value)}
            min={0.5}
            max={2.0}
            step={0.1}
          />
          {results && (
            <div className="p-3 bg-gray-800/50 rounded-md text-sm">
              <div className="flex justify-between text-white">
                <span>Predicted Solar</span>
                <span className="font-semibold">{results.predictedSolarGeneration.toFixed(0)} MW</span>
              </div>
            </div>
          )}
        </div>

        {results && (
          <div className="pt-4 border-t border-gray-800 space-y-3">
            <h4 className="text-white font-semibold">Predicted Impact</h4>
            <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-md">
              <div className="flex justify-between text-sm">
                <span className="text-gray-300">Renewable Energy</span>
                <span className="text-green-400 font-semibold">{results.predictedRenewablePct.toFixed(1)}%</span>
              </div>
              <div className="text-xs text-gray-400 mt-1">
                {results.impact.renewableChange > 0 ? '+' : ''}{results.impact.renewableChange.toFixed(1)}% vs live
              </div>
            </div>

            <div className="p-3 bg-orange-500/10 border border-orange-500/30 rounded-md">
              <div className="flex justify-between text-sm">
                <span className="text-gray-300">Carbon Intensity</span>
                <span className="text-orange-400 font-semibold">{results.predictedCarbonIntensity.toFixed(0)} gCO2/kWh</span>
              </div>
              <div className="text-xs text-gray-400 mt-1">
                {results.impact.carbonChange > 0 ? '+' : ''}{results.impact.carbonChange.toFixed(0)} gCO2/kWh vs live
              </div>
            </div>
          </div>
        )}

        <div className="text-xs text-gray-500 pt-2 border-t border-gray-800">
          💡 Adjust sliders to simulate different conditions. Save scenarios to compare what-if analyses.
        </div>
      </CardContent>
    </Card>
  )
}
