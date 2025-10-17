import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Zap, RefreshCw, AlertCircle, Leaf, Wind, Sun } from 'lucide-react';

interface LiveEnergyData {
  carbon_intensity: {
    intensity_gco2_kwh: number;
    intensity_index: string;
  };
  current_grid?: {
    renewable_percentage: number;
    demand_mw: number;
  };
  weather: {
    current: {
      temperature_c: number;
      wind_speed_ms: number;
      solar_radiation_wm2: number;
    };
  };
}

export default function EnergySimulatorSimple() {
  const [liveData, setLiveData] = useState<LiveEnergyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLiveData = async () => {
    try {
      setError(null);
      const response = await fetch('/api/energy/live');

      if (!response.ok) {
        throw new Error(`API returned ${response.status}`);
      }

      const data = await response.json();
      setLiveData(data);
      setLoading(false);
    } catch (err) {
      console.error('Error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveData();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center text-white">
          <RefreshCw className="h-12 w-12 animate-spin mx-auto mb-4" />
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <Card className="border-red-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-500">
              <AlertCircle className="h-5 w-5" />
              Error: {error}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={fetchLiveData}>Retry</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-slate-800 p-6 rounded-lg">
        <h1 className="text-4xl font-bold text-white flex items-center gap-3">
          <Zap className="h-10 w-10 text-yellow-500" />
          Energy Grid Simulator (Simple Version)
          <Badge className="bg-green-500 text-white">LIVE</Badge>
        </h1>
        <p className="text-slate-300 mt-2">
          Testing minimal version - Real-time UK energy data
        </p>
        <Button onClick={fetchLiveData} className="mt-4">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh Data
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Carbon Intensity */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-white flex items-center gap-2">
              <Leaf className="h-4 w-4 text-green-500" />
              Carbon Intensity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">
              {liveData?.carbon_intensity.intensity_gco2_kwh}
              <span className="text-sm font-normal text-slate-400 ml-2">gCO2/kWh</span>
            </div>
            <p className="text-sm text-slate-400 mt-2">
              Status: {liveData?.carbon_intensity.intensity_index}
            </p>
          </CardContent>
        </Card>

        {/* Renewable Energy */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-white">
              Renewable Energy
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">
              {liveData?.current_grid?.renewable_percentage?.toFixed(1) || 'N/A'}
              <span className="text-sm font-normal text-slate-400 ml-2">%</span>
            </div>
            <p className="text-sm text-slate-400 mt-2">
              Current UK Grid Mix
            </p>
          </CardContent>
        </Card>

        {/* Wind Speed */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-white flex items-center gap-2">
              <Wind className="h-4 w-4 text-blue-500" />
              Wind Speed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">
              {liveData?.weather.current.wind_speed_ms.toFixed(1)}
              <span className="text-sm font-normal text-slate-400 ml-2">m/s</span>
            </div>
            <p className="text-sm text-slate-400 mt-2">
              Live Weather (London)
            </p>
          </CardContent>
        </Card>

        {/* Temperature */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-white flex items-center gap-2">
              <Sun className="h-4 w-4 text-yellow-500" />
              Temperature
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">
              {liveData?.weather.current.temperature_c.toFixed(1)}
              <span className="text-sm font-normal text-slate-400 ml-2">°C</span>
            </div>
            <p className="text-sm text-slate-400 mt-2">
              Current Temperature
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Demand */}
      {liveData?.current_grid && (
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Grid Demand</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-white text-2xl font-bold">
                {liveData.current_grid.demand_mw.toLocaleString()} MW
              </p>
              <p className="text-slate-400">
                Renewable: {liveData.current_grid.renewable_percentage.toFixed(1)}%
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Debug Info */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white">Debug Info</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs text-slate-300 overflow-auto">
            {JSON.stringify(liveData, null, 2)}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
