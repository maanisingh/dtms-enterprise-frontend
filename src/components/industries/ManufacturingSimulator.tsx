import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { DollarSign, TrendingUp, Factory, AlertTriangle } from 'lucide-react';
import { ManufacturingSimulationEngine } from '@/lib/simulation/ManufacturingSimulation';
import { SimulationScenario } from '@/lib/simulation/SimulationEngine';
import SimulationControls from '@/components/simulation/SimulationControls';
import SimulationRunner from '@/components/simulation/SimulationRunner';
import ScenarioComparison from '@/components/simulation/ScenarioComparison';

const ManufacturingSimulator: React.FC = () => {
  // Initialize simulation engine
  const [engine] = useState(() => new ManufacturingSimulationEngine());
  const [parameters, setParameters] = useState(engine.getParameters());
  const [currentScenario, setCurrentScenario] = useState<SimulationScenario | null>(null);
  const [baselineScenario, setBaselineScenario] = useState<SimulationScenario | null>(null);
  const [recommendations, setRecommendations] = useState<string[]>([]);

  // Run initial simulation
  useEffect(() => {
    handleRunSimulation();
  }, []);

  const handleParameterChange = (parameterId: string, value: number) => {
    engine.updateParameter(parameterId, value);
    setParameters([...engine.getParameters()]);
  };

  const handleRunSimulation = async () => {
    // Get current parameter values
    const paramValues = Object.fromEntries(
      parameters.map(p => [p.id, p.value])
    );

    // Run simulation
    const scenario = engine.runSimulation(paramValues, 'Current Configuration');
    setCurrentScenario(scenario);

    // Get recommendations
    if (scenario.results) {
      const recs = engine.getRecommendations(scenario.results);
      setRecommendations(recs);
    }

    // Set as baseline if none exists
    if (!baselineScenario) {
      setBaselineScenario(scenario);
    }
  };

  const handleOptimize = async () => {
    // Optimize for OEE
    const paramValues = Object.fromEntries(
      parameters.map(p => [p.id, p.value])
    );

    // Run optimization
    const optimizedScenario = engine.optimize('oee', [], 150);

    // Update parameters to optimized values
    Object.entries(optimizedScenario.parameters).forEach(([id, value]) => {
      engine.updateParameter(id, value);
    });

    setParameters([...engine.getParameters()]);
    setCurrentScenario(optimizedScenario);

    // Get recommendations
    if (optimizedScenario.results) {
      const recs = engine.getRecommendations(optimizedScenario.results);
      setRecommendations(recs);
    }
  };

  const handleReset = () => {
    engine.resetParameters();
    setParameters([...engine.getParameters()]);
    handleRunSimulation();
  };

  const handleSetBaseline = () => {
    if (currentScenario) {
      setBaselineScenario(currentScenario);
      engine.setBaseline(currentScenario);
    }
  };

  // Calculate key metrics for display
  const oee = currentScenario?.results?.find(r => r.id === 'oee')?.value || 0;
  const availability = currentScenario?.results?.find(r => r.id === 'availability')?.value || 0;
  const performance = currentScenario?.results?.find(r => r.id === 'performance')?.value || 0;
  const quality = currentScenario?.results?.find(r => r.id === 'quality')?.value || 0;
  const throughput = currentScenario?.results?.find(r => r.id === 'throughput')?.value || 0;
  const equipmentHealth = currentScenario?.results?.find(r => r.id === 'equipment_health')?.value || 0;
  const profitMargin = currentScenario?.results?.find(r => r.id === 'profit_margin')?.value || 0;

  // Calculate financial impact vs baseline
  const calculateTotalImpact = (): number => {
    if (!currentScenario?.results || !baselineScenario?.results) return 0;

    const currentProfit = currentScenario.results.find(r => r.id === 'profit_margin')?.value || 0;
    const baselineProfit = baselineScenario.results.find(r => r.id === 'profit_margin')?.value || 0;

    const currentRevenue = currentScenario.results.find(r => r.id === 'annual_revenue')?.value || 0;

    const marginImprovement = (currentProfit - baselineProfit) / 100;
    return currentRevenue * marginImprovement;
  };

  const totalImpact = calculateTotalImpact();

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Factory className="h-8 w-8" />
            Manufacturing Production Line Simulator
          </h1>
          <p className="text-muted-foreground mt-2">
            Interactive Digital Twin - Optimize OEE, Quality & Throughput
          </p>
        </div>
      </div>

      {/* ROI Impact Banner */}
      <Card className="border-green-500 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="h-6 w-6 text-green-600" />
                <h3 className="text-lg font-semibold text-green-900 dark:text-green-100">
                  Current Configuration Impact: {totalImpact >= 0 ? '+' : ''}£{(totalImpact / 1000000).toFixed(2)}M/year
                </h3>
              </div>
              <p className="text-sm text-green-800 dark:text-green-200">
                vs Baseline • Typical manufacturer (£100M revenue) • Interactive simulation with real-time optimization
              </p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-green-600">
                {totalImpact >= 0 ? '+' : ''}{((totalImpact / 1000000) / 100 * 100).toFixed(1)}%
              </div>
              <div className="text-sm text-green-700 dark:text-green-300">Margin Impact</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics Dashboard */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Equipment Effectiveness</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{oee.toFixed(1)}%</div>
            <Progress value={oee} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">
              {oee >= 85 ? '✅ World Class' : oee >= 75 ? '🟡 Good' : '🔴 Needs Improvement'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Availability</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{availability.toFixed(1)}%</div>
            <Progress value={availability} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">
              Uptime efficiency
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{performance.toFixed(1)}%</div>
            <Progress value={performance} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">
              Speed efficiency
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quality</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{quality.toFixed(1)}%</div>
            <Progress value={quality} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">
              Good units rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Production Metrics */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Annual Throughput</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(throughput / 1000000).toFixed(2)}M</div>
            <p className="text-xs text-muted-foreground">units/year</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Equipment Health</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{equipmentHealth.toFixed(0)}/100</div>
            <Progress value={equipmentHealth} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Profit Margin</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{profitMargin.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              {profitMargin >= 20 ? '✅ Excellent' : profitMargin >= 10 ? '🟡 Good' : '🔴 Low'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Simulation Interface */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Left: Parameter Controls */}
        <div className="space-y-4">
          <SimulationControls
            parameters={parameters}
            onParameterChange={handleParameterChange}
            groupByCategory={true}
          />

          <SimulationRunner
            onRun={handleRunSimulation}
            onOptimize={handleOptimize}
            onReset={handleReset}
            onSetBaseline={handleSetBaseline}
            canOptimize={true}
            hasBaseline={baselineScenario !== null}
            title="Simulation Controls"
            description="Run simulations and optimize parameters"
          />
        </div>

        {/* Right: Results & Comparison */}
        <div className="space-y-4">
          <ScenarioComparison
            baseline={baselineScenario}
            current={currentScenario}
            title="Results Comparison"
            description="Current configuration vs. baseline"
          />

          {/* Recommendations */}
          {recommendations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  AI Recommendations
                </CardTitle>
                <CardDescription>
                  System-generated optimization suggestions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {recommendations.map((rec, index) => (
                    <Alert key={index}>
                      <AlertDescription className="text-sm">
                        {rec}
                      </AlertDescription>
                    </Alert>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Reality Check Footer */}
      <Card className="border-amber-500 bg-amber-50 dark:bg-amber-950">
        <CardContent className="pt-4">
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-amber-900 dark:text-amber-100 mb-1">
                Demo Simulation - Educational Model
              </p>
              <p className="text-amber-800 dark:text-amber-200">
                This is a simplified production line model using formula-based calculations.
                Production implementation would integrate with MES/ERP systems, use ML-based predictive models,
                and handle thousands of variables. This demo proves the optimization concept and ROI potential.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ManufacturingSimulator;
