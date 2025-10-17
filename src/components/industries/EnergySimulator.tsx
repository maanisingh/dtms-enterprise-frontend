/**
 * Energy Grid Simulator with LIVE DATA Integration
 *
 * Integrates with real-time UK energy data from public APIs:
 * - Carbon Intensity API (UK) - Live carbon emissions
 * - Open-Meteo - Live weather data for renewable forecasting
 * - National Grid ESO - Real-time grid data
 *
 * This demonstrates ACTUAL platform capability with REAL data.
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import {
  Zap,
  Wind,
  Sun,
  Leaf,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Activity,
  Save
} from 'lucide-react';
import { FileUpload } from '../upload/FileUpload';
import { UploadedDataList } from '../upload/UploadedDataList';
import { SaveScenarioDialog } from '../scenarios/SaveScenarioDialog';
import { ScenariosList } from '../scenarios/ScenariosList';
import { ScenarioComparisonView } from '../scenarios/ScenarioComparisonView';
import { EnergySimulationControls } from '../simulation/EnergySimulationControls';
import { AIInsightsPanel } from './AIInsightsPanel';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

interface LiveEnergyData {
  timestamp: string;
  data_sources?: string[];
  current_grid?: {
    demand_mw: number;
    total_generation_mw: number;
    generation_mix: {
      coal: number;
      gas: number;
      nuclear: number;
      wind: number;
      solar: number;
      hydro: number;
      biomass: number;
      imports: number;
    };
    renewable_percentage: number;
    fossil_percentage: number;
  };
  carbon_intensity: {
    intensity_gco2_kwh: number;
    intensity_index: string;
    forecast?: number;
  };
  weather: {
    current: {
      temperature_c: number;
      wind_speed_ms: number;
      solar_radiation_wm2: number;
    };
    forecast_24h?: {
      temperature: number[];
      wind_speed: number[];
      solar_radiation: number[];
    };
  };
  renewable_forecast?: {
    hourly_forecast: Array<{
      hour: number;
      wind_generation_mw: number;
      solar_generation_mw: number;
      total_renewable_mw: number;
      renewable_percentage: number;
    }>;
    average_renewable_pct: number;
  };
  is_live_data?: boolean;
}

const COLORS = {
  coal: '#1a1a1a',
  gas: '#ef4444',
  nuclear: '#8b5cf6',
  wind: '#3b82f6',
  solar: '#facc15',
  hydro: '#06b6d4',
  biomass: '#22c55e',
  imports: '#64748b',
};

export default function EnergySimulator() {
  const [liveData, setLiveData] = useState<LiveEnergyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [uploadRefreshTrigger, setUploadRefreshTrigger] = useState(0);

  // Scenario save/load state
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [scenarioRefreshTrigger, setScenarioRefreshTrigger] = useState(0);

  // Simulation parameters state
  const [simulationParams, setSimulationParams] = useState<any>(null);
  const [simulationResults, setSimulationResults] = useState<any>(null);

  // Scenario comparison state
  const [comparisonScenarios, setComparisonScenarios] = useState<any[]>([]);

  // ML Forecast state
  const [mlDemandForecast, setMlDemandForecast] = useState<any>(null);
  const [mlRenewableForecast, setMlRenewableForecast] = useState<any>(null);
  const [mlPriceForecast, setMlPriceForecast] = useState<any>(null);
  const [forecastsLoading, setForecastsLoading] = useState(false);

  const fetchLiveData = async () => {
    try {
      setError(null);
      // Use Caddy proxy path (configured in Caddyfile to proxy to localhost:8200)
      const response = await fetch('/api/energy/live');

      if (!response.ok) {
        throw new Error(`API returned ${response.status}`);
      }

      const data = await response.json();
      setLiveData(data);
      setLastUpdate(new Date());
      setLoading(false);
    } catch (err) {
      console.error('Error fetching live energy data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch live data');
      setLoading(false);
    }
  };

  // Fetch ML forecasts
  const fetchMLForecasts = async () => {
    setForecastsLoading(true);
    try {
      // Fetch all forecasts in parallel - using correct /api/ml endpoints
      const [demandRes, renewableRes, priceRes] = await Promise.all([
        fetch('/api/ml/demand-forecast?days=3'),
        fetch('/api/ml/renewable-forecast?hours=48'),
        fetch('/api/ml/price-forecast?hours=24')
      ]);

      if (demandRes.ok) {
        const demandData = await demandRes.json();
        setMlDemandForecast(demandData);
      }

      if (renewableRes.ok) {
        const renewableData = await renewableRes.json();
        setMlRenewableForecast(renewableData);
      }

      if (priceRes.ok) {
        const priceData = await priceRes.json();
        setMlPriceForecast(priceData);
      }
    } catch (error) {
      console.error('Error fetching ML forecasts:', error);
    } finally {
      setForecastsLoading(false);
    }
  };

  useEffect(() => {
    // Initial fetch
    fetchLiveData();
    fetchMLForecasts();

    // Auto-refresh every 5 minutes if enabled
    let interval: NodeJS.Timeout;
    if (autoRefresh) {
      interval = setInterval(() => {
        fetchLiveData();
        fetchMLForecasts();
      }, 5 * 60 * 1000); // 5 minutes
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh]);

  const getCarbonIntensityColor = (index: string) => {
    const colors: Record<string, string> = {
      'very low': 'bg-green-500',
      'low': 'bg-lime-500',
      'moderate': 'bg-yellow-500',
      'high': 'bg-orange-500',
      'very high': 'bg-red-500',
    };
    return colors[index.toLowerCase()] || 'bg-gray-500';
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const getGenerationMixData = () => {
    if (!liveData?.current_grid?.generation_mix) return [];

    const mix = liveData.current_grid.generation_mix;
    return [
      { name: 'Wind', value: mix?.wind || 0, color: COLORS.wind },
      { name: 'Solar', value: mix?.solar || 0, color: COLORS.solar },
      { name: 'Nuclear', value: mix?.nuclear || 0, color: COLORS.nuclear },
      { name: 'Gas', value: mix?.gas || 0, color: COLORS.gas },
      { name: 'Hydro', value: mix?.hydro || 0, color: COLORS.hydro },
      { name: 'Biomass', value: mix?.biomass || 0, color: COLORS.biomass },
      { name: 'Coal', value: mix?.coal || 0, color: COLORS.coal },
      { name: 'Imports', value: mix?.imports || 0, color: COLORS.imports },
    ].filter(item => item.value > 0);
  };

  const getForecastData = () => {
    if (!liveData?.renewable_forecast?.hourly_forecast) return [];

    return liveData.renewable_forecast.hourly_forecast.slice(0, 12).map(h => ({
      hour: `${h.hour}h`,
      renewable: h.renewable_percentage,
      wind: h.wind_generation_mw,
      solar: h.solar_generation_mw,
    }));
  };

  // Get current simulation parameters for saving
  const getCurrentParameters = () => {
    return {
      // Live data baseline
      liveData: {
        carbonIntensity: liveData?.carbon_intensity.intensity_gco2_kwh,
        renewablePercentage: liveData?.current_grid?.renewable_percentage,
        windSpeed: liveData?.weather?.current?.wind_speed_ms,
        solarRadiation: liveData?.weather?.current?.solar_radiation_wm2,
        temperature: liveData?.weather?.current?.temperature_c,
        demandMW: liveData?.current_grid?.demand_mw,
        generationMW: liveData?.current_grid?.total_generation_mw,
      },
      // Simulation adjustments (if any)
      simulation: simulationParams || {
        demandMultiplier: 1.0,
        windSpeedMultiplier: 1.0,
        solarMultiplier: 1.0
      },
      // Metadata
      lastUpdate: lastUpdate?.toISOString(),
      autoRefresh,
    };
  };

  // Load scenario parameters
  const handleLoadScenario = (scenario: any) => {
    // For now, just log the loaded scenario
    // In a future version, we could restore the exact state
    console.log('Loading scenario:', scenario);
    alert(`Loaded scenario: ${scenario.name}\n\nParameters captured at: ${new Date(scenario.created_at).toLocaleString()}\n\nNote: Live data continues to update automatically.`);
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <RefreshCw className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">Loading live energy data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              Error Loading Live Data
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">{error}</p>
            <p className="text-sm text-muted-foreground mb-4">
              The Energy Data API may be temporarily unavailable. Please try again in a moment.
            </p>
            <Button onClick={fetchLiveData} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6 text-white">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold flex items-center gap-3 text-white">
            <Zap className="h-10 w-10 text-yellow-500" />
            Energy Grid Simulator
            <Badge variant="default" className="ml-2 bg-green-500 text-white animate-pulse">
              LIVE DATA
            </Badge>
          </h1>
          <p className="text-slate-300 mt-2">
            Real-time UK energy grid data from public APIs
          </p>
        </div>
        <div className="text-right space-y-2">
          <div className="flex items-center gap-2 justify-end">
            <Button
              onClick={() => setSaveDialogOpen(true)}
              variant="default"
              size="sm"
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Save className="h-4 w-4 mr-2" />
              Save Scenario
            </Button>
            <Button
              onClick={fetchLiveData}
              variant="outline"
              size="sm"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
          {lastUpdate && (
            <p className="text-sm text-slate-400">
              Last updated: {lastUpdate.toLocaleTimeString()}
            </p>
          )}
        </div>
      </div>

      {/* Data Sources Badge */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <Activity className="h-5 w-5 text-blue-600 mt-0.5" />
            <div className="flex-1">
              <p className="font-medium text-blue-900">Live Data Sources:</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {(liveData?.data_sources || []).map((source, i) => (
                  <Badge key={i} variant="outline" className="bg-white">
                    <CheckCircle className="h-3 w-3 mr-1 text-green-600" />
                    {source}
                  </Badge>
                ))}
              </div>
              <p className="text-sm text-blue-700 mt-2">
                Data timestamp: {liveData?.timestamp ? formatTimestamp(liveData.timestamp) : 'N/A'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Carbon Intensity */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Leaf className="h-4 w-4" />
                Carbon Intensity
              </span>
              <Badge className={getCarbonIntensityColor(liveData?.carbon_intensity.intensity_index || '')}>
                {liveData?.carbon_intensity.intensity_index}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {liveData?.carbon_intensity.intensity_gco2_kwh}
              <span className="text-sm font-normal text-muted-foreground ml-2">gCO2/kWh</span>
            </div>
            {liveData?.carbon_intensity.forecast && (
              <p className="text-sm text-muted-foreground mt-2">
                Forecast: {liveData.carbon_intensity.forecast} gCO2/kWh
              </p>
            )}
          </CardContent>
        </Card>

        {/* Wind Speed */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Wind className="h-4 w-4 text-blue-500" />
              Wind Speed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {liveData?.weather?.current?.wind_speed_ms?.toFixed(1) || 'N/A'}
              <span className="text-sm font-normal text-muted-foreground ml-2">m/s</span>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Live weather data (London)
            </p>
          </CardContent>
        </Card>

        {/* Solar Radiation */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Sun className="h-4 w-4 text-yellow-500" />
              Solar Radiation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {liveData?.weather?.current?.solar_radiation_wm2?.toFixed(0) || 'N/A'}
              <span className="text-sm font-normal text-muted-foreground ml-2">W/m²</span>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Current solar irradiance
            </p>
          </CardContent>
        </Card>

        {/* Temperature */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Temperature</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {liveData?.weather?.current?.temperature_c?.toFixed(1) || 'N/A'}
              <span className="text-sm font-normal text-muted-foreground ml-2">°C</span>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Affects renewable efficiency
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Simulation Controls */}
      {liveData?.current_grid && (
        <EnergySimulationControls
          liveData={{
            demand_mw: liveData.current_grid.demand_mw || 0,
            renewable_percentage: liveData.current_grid.renewable_percentage || 0,
            carbon_intensity: liveData.carbon_intensity?.intensity_gco2_kwh || 0,
            wind_generation: liveData.current_grid.generation_mix?.wind || 0,
            solar_generation: liveData.current_grid.generation_mix?.solar || 0,
          }}
          onParametersChange={(params, results) => {
            setSimulationParams(params);
            setSimulationResults(results);
          }}
        />
      )}

      {/* Grid Overview */}
      {liveData?.current_grid && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Generation Mix */}
          <Card>
            <CardHeader>
              <CardTitle>Current Generation Mix</CardTitle>
              <CardDescription>
                Total: {liveData.current_grid.total_generation_mw?.toFixed(0) || '0'} MW
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={getGenerationMixData()}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {getGenerationMixData().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `${value.toFixed(0)} MW`} />
                </PieChart>
              </ResponsiveContainer>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Renewable</p>
                  <p className="text-2xl font-bold text-green-600">
                    {liveData.current_grid.renewable_percentage?.toFixed(1) || '0.0'}%
                  </p>
                </div>
                <div className="p-3 bg-orange-50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Fossil</p>
                  <p className="text-2xl font-bold text-orange-600">
                    {liveData.current_grid.fossil_percentage?.toFixed(1) || '0.0'}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Renewable Forecast */}
          <Card>
            <CardHeader>
              <CardTitle>12-Hour Renewable Forecast</CardTitle>
              <CardDescription>
                Based on live weather predictions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={getForecastData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
                  <YAxis label={{ value: 'Renewable %', angle: -90, position: 'insideLeft' }} />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="renewable"
                    stroke="#22c55e"
                    strokeWidth={2}
                    name="Renewable %"
                  />
                </LineChart>
              </ResponsiveContainer>

              {liveData?.renewable_forecast?.average_renewable_pct !== undefined && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-muted-foreground">24h Average Renewable</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {liveData.renewable_forecast.average_renewable_pct?.toFixed(1) || '0.0'}%
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Demand Overview */}
      {liveData?.current_grid && (
        <Card>
          <CardHeader>
            <CardTitle>Grid Demand & Capacity</CardTitle>
            <CardDescription>Current grid load and available capacity</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Current Demand</span>
                <span className="text-sm text-muted-foreground">
                  {liveData.current_grid.demand_mw?.toFixed(0) || '0'} MW / {liveData.current_grid.total_generation_mw?.toFixed(0) || '0'} MW
                </span>
              </div>
              <Progress
                value={(liveData.current_grid.demand_mw / liveData.current_grid.total_generation_mw) * 100}
                className="h-3"
              />
              <p className="text-sm text-muted-foreground mt-2">
                {(liveData.current_grid.demand_mw && liveData.current_grid.total_generation_mw ? ((liveData.current_grid.demand_mw / liveData.current_grid.total_generation_mw) * 100).toFixed(1) : '0.0')}% capacity utilization
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-muted-foreground mb-1">Available Reserve</p>
                <p className="text-2xl font-bold">
                  {(liveData.current_grid.total_generation_mw && liveData.current_grid.demand_mw ? (liveData.current_grid.total_generation_mw - liveData.current_grid.demand_mw).toFixed(0) : '0')} MW
                </p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-muted-foreground mb-1">Renewable Generation</p>
                <p className="text-2xl font-bold text-green-600">
                  {(liveData.current_grid.total_generation_mw && liveData.current_grid.renewable_percentage ? (liveData.current_grid.total_generation_mw * liveData.current_grid.renewable_percentage / 100).toFixed(0) : '0')} MW
                </p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-muted-foreground mb-1">Fossil Generation</p>
                <p className="text-2xl font-bold text-orange-600">
                  {(liveData.current_grid.total_generation_mw && liveData.current_grid.fossil_percentage ? (liveData.current_grid.total_generation_mw * liveData.current_grid.fossil_percentage / 100).toFixed(0) : '0')} MW
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Insights Panel */}
      <AIInsightsPanel />

      {/* ML Forecasts Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            <Activity className="h-8 w-8 text-purple-500" />
            ML Forecasting
            <Badge variant="default" className="ml-2 bg-purple-600 text-white">
              Week 2 Feature
            </Badge>
          </h2>
          <Button
            onClick={fetchMLForecasts}
            variant="outline"
            size="sm"
            disabled={forecastsLoading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${forecastsLoading ? 'animate-spin' : ''}`} />
            {forecastsLoading ? 'Loading...' : 'Refresh Forecasts'}
          </Button>
        </div>

        {/* 3-Day Demand Forecast */}
        {mlDemandForecast && (
          <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-purple-600">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Zap className="h-5 w-5 text-yellow-500" />
                3-Day Demand Forecast (Prophet ML Model)
              </CardTitle>
              <CardDescription className="text-slate-300">
                Predicts grid demand with 95% confidence intervals | {mlDemandForecast?.total_hours || 0} hourly forecasts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={(mlDemandForecast?.hourly_forecast || []).slice(0, 72)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                  <XAxis
                    dataKey="hour_offset"
                    label={{ value: 'Hours Ahead', position: 'insideBottom', offset: -5, fill: '#fff' }}
                    stroke="#999"
                  />
                  <YAxis
                    label={{ value: 'Demand (MW)', angle: -90, position: 'insideLeft', fill: '#fff' }}
                    stroke="#999"
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #6366f1' }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="demand_upper"
                    stroke="#94a3b8"
                    strokeWidth={1}
                    strokeDasharray="5 5"
                    name="Upper Bound (95%)"
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="demand_mw"
                    stroke="#facc15"
                    strokeWidth={3}
                    name="Predicted Demand"
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="demand_lower"
                    stroke="#94a3b8"
                    strokeWidth={1}
                    strokeDasharray="5 5"
                    name="Lower Bound (95%)"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>

              <div className="grid grid-cols-3 gap-4 mt-4">
                <div className="p-3 bg-slate-800 rounded-lg border border-slate-700">
                  <p className="text-xs text-slate-400 mb-1">Average Demand</p>
                  <p className="text-xl font-bold text-yellow-400">
                    {mlDemandForecast?.summary?.avg_demand_mw?.toLocaleString() || '0'} MW
                  </p>
                </div>
                <div className="p-3 bg-slate-800 rounded-lg border border-slate-700">
                  <p className="text-xs text-slate-400 mb-1">Min Demand</p>
                  <p className="text-xl font-bold text-blue-400">
                    {mlDemandForecast?.summary?.min_demand_mw?.toLocaleString() || '0'} MW
                  </p>
                </div>
                <div className="p-3 bg-slate-800 rounded-lg border border-slate-700">
                  <p className="text-xs text-slate-400 mb-1">Peak Demand</p>
                  <p className="text-xl font-bold text-red-400">
                    {mlDemandForecast?.summary?.max_demand_mw?.toLocaleString() || '0'} MW
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 48-Hour Renewable Forecast */}
        {mlRenewableForecast && (
          <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-green-600">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Wind className="h-5 w-5 text-blue-500" />
                <Sun className="h-5 w-5 text-yellow-500" />
                48-Hour Renewable Generation Forecast (XGBoost ML Models)
              </CardTitle>
              <CardDescription className="text-slate-300">
                Separate wind and solar predictions | {mlRenewableForecast?.forecast_hours || 0} hourly forecasts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={mlRenewableForecast?.hourly_forecast || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                  <XAxis
                    dataKey="hour_offset"
                    label={{ value: 'Hours Ahead', position: 'insideBottom', offset: -5, fill: '#fff' }}
                    stroke="#999"
                  />
                  <YAxis
                    label={{ value: 'Generation (MW)', angle: -90, position: 'insideLeft', fill: '#fff' }}
                    stroke="#999"
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #22c55e' }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="wind_generation_mw"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    name="Wind Generation"
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="solar_generation_mw"
                    stroke="#facc15"
                    strokeWidth={2}
                    name="Solar Generation"
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="total_renewable_mw"
                    stroke="#22c55e"
                    strokeWidth={3}
                    name="Total Renewable"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>

              <div className="grid grid-cols-3 gap-4 mt-4">
                <div className="p-3 bg-slate-800 rounded-lg border border-blue-700">
                  <p className="text-xs text-slate-400 mb-1">Avg Wind</p>
                  <p className="text-xl font-bold text-blue-400">
                    {mlRenewableForecast?.summary?.avg_wind_mw?.toLocaleString() || '0'} MW
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Peak: {mlRenewableForecast?.summary?.peak_wind_mw?.toLocaleString() || '0'} MW</p>
                </div>
                <div className="p-3 bg-slate-800 rounded-lg border border-yellow-700">
                  <p className="text-xs text-slate-400 mb-1">Avg Solar</p>
                  <p className="text-xl font-bold text-yellow-400">
                    {mlRenewableForecast?.summary?.avg_solar_mw?.toLocaleString() || '0'} MW
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Peak: {mlRenewableForecast?.summary?.peak_solar_mw?.toLocaleString() || '0'} MW</p>
                </div>
                <div className="p-3 bg-slate-800 rounded-lg border border-green-700">
                  <p className="text-xs text-slate-400 mb-1">Avg Total Renewable</p>
                  <p className="text-xl font-bold text-green-400">
                    {mlRenewableForecast?.summary?.avg_total_renewable_mw?.toLocaleString() || '0'} MW
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 24-Hour Price Forecast */}
        {mlPriceForecast && (
          <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-orange-600">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Activity className="h-5 w-5 text-orange-500" />
                24-Hour Price Forecast & Cost Optimization
              </CardTitle>
              <CardDescription className="text-slate-300">
                Day-ahead electricity pricing predictions | {mlPriceForecast?.forecast_hours || 0} hourly forecasts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={mlPriceForecast?.hourly_forecast || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                  <XAxis
                    dataKey="hour_offset"
                    label={{ value: 'Hours Ahead', position: 'insideBottom', offset: -5, fill: '#fff' }}
                    stroke="#999"
                  />
                  <YAxis
                    label={{ value: 'Price (£/MWh)', angle: -90, position: 'insideLeft', fill: '#fff' }}
                    stroke="#999"
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #f97316' }}
                    labelStyle={{ color: '#fff' }}
                    formatter={(value: number) => [`£${value.toFixed(2)}/MWh`, 'Price']}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="price_gbp_per_mwh"
                    stroke="#f97316"
                    strokeWidth={3}
                    name="Electricity Price"
                    dot={(props: any) => {
                      const tier = mlPriceForecast?.hourly_forecast?.[props.index]?.price_tier;
                      const color = tier === 'peak' ? '#ef4444' : tier === 'valley' ? '#22c55e' : '#f97316';
                      return <circle {...props} r={4} fill={color} />;
                    }}
                  />
                </LineChart>
              </ResponsiveContainer>

              <div className="grid grid-cols-2 gap-4 mt-4">
                <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
                  <p className="text-sm text-slate-400 mb-2">Cost Optimization Tip</p>
                  <p className="text-sm text-green-400 font-medium">
                    {mlPriceForecast?.summary?.cost_saving_opportunity || 'Loading forecast data...'}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-3 bg-slate-800 rounded-lg border border-green-700">
                    <p className="text-xs text-slate-400 mb-1">Min Price (Valley)</p>
                    <p className="text-lg font-bold text-green-400">
                      £{mlPriceForecast?.summary?.min_price?.price_gbp_per_mwh || '0'}/MWh
                    </p>
                  </div>
                  <div className="p-3 bg-slate-800 rounded-lg border border-red-700">
                    <p className="text-xs text-slate-400 mb-1">Max Price (Peak)</p>
                    <p className="text-lg font-bold text-red-400">
                      £{mlPriceForecast?.summary?.max_price?.price_gbp_per_mwh || '0'}/MWh
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Platform Capabilities */}
      <Card className="bg-gradient-to-r from-blue-50 to-green-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            Live Data Platform Capabilities
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="font-medium">✅ Real-time Data Integration</p>
              <p className="text-sm text-muted-foreground">
                Live UK carbon intensity updated every 30 minutes
              </p>
            </div>
            <div className="space-y-2">
              <p className="font-medium">✅ Multi-source Data Aggregation</p>
              <p className="text-sm text-muted-foreground">
                Combines grid, weather, and emissions data from 3 public APIs
              </p>
            </div>
            <div className="space-y-2">
              <p className="font-medium">✅ Renewable Forecasting</p>
              <p className="text-sm text-muted-foreground">
                24-hour predictions based on live weather data
              </p>
            </div>
            <div className="space-y-2">
              <p className="font-medium">✅ Production-Ready API</p>
              <p className="text-sm text-muted-foreground">
                FastAPI backend with async processing and error handling
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upload Custom Data Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <FileUpload
          industry="energy"
          onUploadSuccess={(data) => {
            console.log('File uploaded:', data);
            setUploadRefreshTrigger(prev => prev + 1);
          }}
          onUploadError={(error) => {
            console.error('Upload error:', error);
          }}
        />
        <UploadedDataList
          industry="energy"
          refreshTrigger={uploadRefreshTrigger}
        />
      </div>

      {/* Saved Scenarios Section */}
      <div>
        <h2 className="text-2xl font-bold mb-4 text-white">Saved Scenarios</h2>
        <ScenariosList
          industry="energy"
          refreshTrigger={scenarioRefreshTrigger}
          onLoadScenario={handleLoadScenario}
          onCompareScenarios={(scenarios) => {
            setComparisonScenarios(scenarios)
            // Scroll to comparison view
            setTimeout(() => {
              document.getElementById('scenario-comparison')?.scrollIntoView({ behavior: 'smooth' })
            }, 100)
          }}
        />
      </div>

      {/* Scenario Comparison View */}
      {comparisonScenarios.length > 0 && (
        <div id="scenario-comparison">
          <h2 className="text-2xl font-bold mb-4 text-white">Scenario Comparison</h2>
          <ScenarioComparisonView
            scenarios={comparisonScenarios}
            onRemoveScenario={(scenarioId) => {
              setComparisonScenarios(prev => prev.filter(s => s.id !== scenarioId))
            }}
            onClose={() => setComparisonScenarios([])}
          />
        </div>
      )}

      {/* Save Scenario Dialog */}
      <SaveScenarioDialog
        open={saveDialogOpen}
        onOpenChange={setSaveDialogOpen}
        industry="energy"
        parameters={getCurrentParameters()}
        results={liveData ? {
          timestamp: liveData.timestamp,
          // Live data baseline
          live: {
            carbonIntensity: liveData.carbon_intensity.intensity_gco2_kwh,
            renewablePercentage: liveData.current_grid?.renewable_percentage,
            demandMW: liveData.current_grid?.demand_mw,
          },
          // Predicted results from simulation (if adjusted)
          predicted: simulationResults ? {
            carbonIntensity: simulationResults.predictedCarbonIntensity,
            renewablePercentage: simulationResults.predictedRenewablePct,
            demandMW: simulationResults.predictedDemandMW,
            impact: simulationResults.impact
          } : null
        } : undefined}
        onSaveSuccess={(scenario) => {
          console.log('Scenario saved:', scenario);
          setScenarioRefreshTrigger(prev => prev + 1);
        }}
      />
    </div>
  );
}
