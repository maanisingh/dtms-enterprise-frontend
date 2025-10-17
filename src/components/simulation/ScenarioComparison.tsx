import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SimulationScenario, SimulationResult } from '@/lib/simulation/SimulationEngine';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface ScenarioComparisonProps {
  baseline: SimulationScenario | null;
  current: SimulationScenario | null;
  title?: string;
  description?: string;
}

export const ScenarioComparison: React.FC<ScenarioComparisonProps> = ({
  baseline,
  current,
  title = 'Scenario Comparison',
  description = 'Compare baseline vs. current simulation results',
}) => {
  if (!baseline || !current || !baseline.results || !current.results) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Run a simulation and set a baseline to see comparison
          </p>
        </CardContent>
      </Card>
    );
  }

  const renderChangeIndicator = (change: number | undefined) => {
    if (change === undefined || Math.abs(change) < 0.01) {
      return (
        <div className="flex items-center gap-1 text-muted-foreground">
          <Minus className="h-4 w-4" />
          <span className="text-sm">No change</span>
        </div>
      );
    }

    if (change > 0) {
      return (
        <div className="flex items-center gap-1 text-green-600">
          <TrendingUp className="h-4 w-4" />
          <span className="text-sm font-medium">+{change.toFixed(1)}%</span>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-1 text-red-600">
        <TrendingDown className="h-4 w-4" />
        <span className="text-sm font-medium">{change.toFixed(1)}%</span>
      </div>
    );
  };

  const formatValue = (value: number, unit?: string): string => {
    let formatted: string;
    if (value >= 1000000) {
      formatted = `${(value / 1000000).toFixed(2)}M`;
    } else if (value >= 1000) {
      formatted = `${(value / 1000).toFixed(1)}k`;
    } else if (value >= 100) {
      formatted = value.toFixed(0);
    } else if (value >= 10) {
      formatted = value.toFixed(1);
    } else {
      formatted = value.toFixed(2);
    }
    return unit ? `${formatted} ${unit}` : formatted;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Header */}
          <div className="grid grid-cols-4 gap-4 pb-2 border-b text-sm font-medium">
            <div>Metric</div>
            <div className="text-right">Baseline</div>
            <div className="text-right">Current</div>
            <div className="text-right">Change</div>
          </div>

          {/* Results */}
          {current.results.map((result) => {
            const baselineResult = baseline.results!.find(r => r.id === result.id);
            const change = result.change;

            return (
              <div key={result.id} className="grid grid-cols-4 gap-4 items-center">
                <div className="text-sm font-medium">{result.name}</div>
                <div className="text-sm text-right text-muted-foreground">
                  {baselineResult ? formatValue(baselineResult.value, baselineResult.unit) : '-'}
                </div>
                <div className="text-sm text-right font-medium">
                  {formatValue(result.value, result.unit)}
                </div>
                <div className="flex justify-end">
                  {renderChangeIndicator(change)}
                </div>
              </div>
            );
          })}

          {/* Impact Summary */}
          {current.results.some(r => r.impact !== undefined) && (
            <div className="pt-4 border-t">
              <div className="text-sm font-semibold mb-2">Financial Impact</div>
              {current.results
                .filter(r => r.impact !== undefined)
                .map(result => {
                  const baselineResult = baseline.results!.find(r => r.id === result.id);
                  const impactDiff = (result.impact ?? 0) - (baselineResult?.impact ?? 0);

                  return (
                    <div key={`impact-${result.id}`} className="flex items-center justify-between text-sm py-1">
                      <span className="text-muted-foreground">{result.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">
                          {impactDiff >= 0 ? '+' : ''}£{(impactDiff / 1000000).toFixed(2)}M
                        </span>
                        {impactDiff > 0 && <TrendingUp className="h-4 w-4 text-green-600" />}
                        {impactDiff < 0 && <TrendingDown className="h-4 w-4 text-red-600" />}
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ScenarioComparison;
