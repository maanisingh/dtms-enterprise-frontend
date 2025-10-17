import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { DollarSign, TrendingUp, AlertTriangle, LucideIcon } from 'lucide-react';
import { SimulationEngine, SimulationScenario } from '@/lib/simulation/SimulationEngine';
import SimulationControls from '@/components/simulation/SimulationControls';
import SimulationRunner from '@/components/simulation/SimulationRunner';
import ScenarioComparison from '@/components/simulation/ScenarioComparison';

interface GenericSimulatorProps {
  engine: SimulationEngine;
  title: string;
  subtitle: string;
  icon?: LucideIcon;
  keyMetricIds: string[];
  roiMultiplier?: number;
}

const GenericSimulator: React.FC<GenericSimulatorProps> = ({
  engine,
  title,
  subtitle,
  icon: Icon,
  keyMetricIds,
  roiMultiplier = 1,
}) => {
  const [parameters, setParameters] = useState(engine.getParameters());
  const [currentScenario, setCurrentScenario] = useState<SimulationScenario | null>(null);
  const [baselineScenario, setBaselineScenario] = useState<SimulationScenario | null>(null);
  const [recommendations, setRecommendations] = useState<string[]>([]);

  useEffect(() => {
    handleRunSimulation();
  }, []);

  const handleParameterChange = (parameterId: string, value: number) => {
    engine.updateParameter(parameterId, value);
    setParameters([...engine.getParameters()]);
  };

  const handleRunSimulation = async () => {
    const paramValues = Object.fromEntries(
      parameters.map(p => [p.id, p.value])
    );
    const scenario = engine.runSimulation(paramValues, 'Current Configuration');
    setCurrentScenario(scenario);

    if (scenario.results && 'getRecommendations' in engine) {
      const recs = (engine as any).getRecommendations(scenario.results);
      setRecommendations(recs);
    }

    if (!baselineScenario) {
      setBaselineScenario(scenario);
    }
  };

  const handleOptimize = async () => {
    const paramValues = Object.fromEntries(
      parameters.map(p => [p.id, p.value])
    );
    const optimizedScenario = engine.optimize(keyMetricIds[0], [], 150);
    Object.entries(optimizedScenario.parameters).forEach(([id, value]) => {
      engine.updateParameter(id, value);
    });
    setParameters([...engine.getParameters()]);
    setCurrentScenario(optimizedScenario);

    if (optimizedScenario.results && 'getRecommendations' in engine) {
      const recs = (engine as any).getRecommendations(optimizedScenario.results);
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

  const keyMetrics = keyMetricIds.map(id =>
    currentScenario?.results?.find(r => r.id === id)
  ).filter(Boolean);

  const totalImpact = currentScenario?.results
    ?.filter(r => r.impact !== undefined)
    .reduce((sum, r) => sum + (r.impact || 0), 0) || 0;

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            {Icon && <Icon className="h-8 w-8" />}
            {title}
          </h1>
          <p className="text-muted-foreground mt-2">{subtitle}</p>
        </div>
      </div>

      <Card className="border-green-500 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="h-6 w-6 text-green-600" />
                <h3 className="text-lg font-semibold text-green-900 dark:text-green-100">
                  Total Impact: {totalImpact >= 0 ? '+' : ''}£{(totalImpact / 1000000).toFixed(2)}M/year
                </h3>
              </div>
              <p className="text-sm text-green-800 dark:text-green-200">
                Interactive Digital Twin Simulation • Real-time optimization
              </p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-green-600">
                {totalImpact >= 0 ? '+' : ''}{((totalImpact / 10000) * roiMultiplier).toFixed(1)}%
              </div>
              <div className="text-sm text-green-700 dark:text-green-300">Potential Improvement</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-4">
        {keyMetrics.map((metric, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{metric?.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {typeof metric?.value === 'number' ? metric.value.toFixed(1) : '—'}
                {metric?.unit}
              </div>
              {metric?.unit === '%' && <Progress value={metric.value} className="mt-2" />}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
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
          />
        </div>

        <div className="space-y-4">
          <ScenarioComparison
            baseline={baselineScenario}
            current={currentScenario}
          />
          {recommendations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {recommendations.map((rec, index) => (
                    <Alert key={index}>
                      <AlertDescription className="text-sm">{rec}</AlertDescription>
                    </Alert>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <Card className="border-amber-500 bg-amber-50 dark:bg-amber-950">
        <CardContent className="pt-4">
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-amber-900 dark:text-amber-100 mb-1">
                Demo Simulation - Educational Model
              </p>
              <p className="text-amber-800 dark:text-amber-200">
                Simplified model using formula-based calculations. Production version would integrate with real systems and use ML models.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default GenericSimulator;
