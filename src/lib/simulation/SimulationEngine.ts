/**
 * DTMS Simulation Engine
 *
 * Core simulation framework for running scenarios, optimizing parameters,
 * and calculating outcomes. Used across all industry verticals.
 *
 * REALITY CHECK:
 * - Runs client-side with heuristic algorithms (not ML/AI backend)
 * - Calculations are formula-based, not trained models
 * - Good for demos and MVPs, would need backend for production scale
 */

export interface SimulationParameter {
  id: string;
  name: string;
  description: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  category?: string;
}

export interface SimulationResult {
  id: string;
  name: string;
  value: number;
  unit?: string;
  change?: number; // % change from baseline
  impact?: number; // financial impact
  category?: string;
}

export interface SimulationScenario {
  id: string;
  name: string;
  description?: string;
  parameters: Record<string, number>;
  results?: SimulationResult[];
  timestamp: Date;
  isBaseline?: boolean;
}

export interface OptimizationConstraint {
  parameterId: string;
  min?: number;
  max?: number;
  locked?: boolean;
}

export abstract class SimulationEngine {
  protected parameters: Map<string, SimulationParameter> = new Map();
  protected scenarios: SimulationScenario[] = [];
  protected currentScenario: SimulationScenario | null = null;
  protected baselineScenario: SimulationScenario | null = null;

  constructor(initialParameters: SimulationParameter[]) {
    initialParameters.forEach(param => {
      this.parameters.set(param.id, param);
    });
  }

  /**
   * Abstract method that each industry simulator must implement
   * This is where the actual simulation logic lives
   */
  abstract calculateResults(parameters: Record<string, number>): SimulationResult[];

  /**
   * Run a simulation with given parameters
   */
  runSimulation(parameters: Record<string, number>, scenarioName: string = 'Simulation'): SimulationScenario {
    const scenario: SimulationScenario = {
      id: `sim_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: scenarioName,
      parameters,
      timestamp: new Date(),
    };

    // Calculate results
    scenario.results = this.calculateResults(parameters);

    // Calculate changes from baseline if one exists
    if (this.baselineScenario?.results) {
      scenario.results = scenario.results.map(result => {
        const baselineResult = this.baselineScenario!.results!.find(r => r.id === result.id);
        if (baselineResult) {
          const change = ((result.value - baselineResult.value) / baselineResult.value) * 100;
          return { ...result, change };
        }
        return result;
      });
    }

    this.scenarios.push(scenario);
    this.currentScenario = scenario;

    return scenario;
  }

  /**
   * Set the baseline scenario for comparison
   */
  setBaseline(scenario?: SimulationScenario): void {
    if (scenario) {
      this.baselineScenario = { ...scenario, isBaseline: true };
    } else if (this.currentScenario) {
      this.baselineScenario = { ...this.currentScenario, isBaseline: true };
    }
  }

  /**
   * Get current parameter values
   */
  getParameters(): SimulationParameter[] {
    return Array.from(this.parameters.values());
  }

  /**
   * Update a parameter value
   */
  updateParameter(parameterId: string, value: number): void {
    const param = this.parameters.get(parameterId);
    if (param) {
      param.value = Math.max(param.min, Math.min(param.max, value));
    }
  }

  /**
   * Reset all parameters to their initial values
   */
  resetParameters(): void {
    // This would need to store initial values separately in a real implementation
    // For now, just reset to midpoint
    this.parameters.forEach(param => {
      param.value = (param.min + param.max) / 2;
    });
  }

  /**
   * Get all scenarios
   */
  getScenarios(): SimulationScenario[] {
    return this.scenarios;
  }

  /**
   * Get baseline scenario
   */
  getBaseline(): SimulationScenario | null {
    return this.baselineScenario;
  }

  /**
   * Compare two scenarios
   */
  compareScenarios(scenario1: SimulationScenario, scenario2: SimulationScenario): {
    parameterDiffs: Array<{ id: string; name: string; diff: number; unit?: string }>;
    resultDiffs: Array<{ id: string; name: string; diff: number; percentChange: number; unit?: string }>;
  } {
    const parameterDiffs: Array<{ id: string; name: string; diff: number; unit?: string }> = [];
    const resultDiffs: Array<{ id: string; name: string; diff: number; percentChange: number; unit?: string }> = [];

    // Compare parameters
    Object.keys(scenario1.parameters).forEach(paramId => {
      const param = this.parameters.get(paramId);
      if (param && scenario2.parameters[paramId] !== undefined) {
        const diff = scenario2.parameters[paramId] - scenario1.parameters[paramId];
        if (diff !== 0) {
          parameterDiffs.push({
            id: paramId,
            name: param.name,
            diff,
            unit: param.unit,
          });
        }
      }
    });

    // Compare results
    if (scenario1.results && scenario2.results) {
      scenario1.results.forEach(result1 => {
        const result2 = scenario2.results!.find(r => r.id === result1.id);
        if (result2) {
          const diff = result2.value - result1.value;
          const percentChange = (diff / result1.value) * 100;
          resultDiffs.push({
            id: result1.id,
            name: result1.name,
            diff,
            percentChange,
            unit: result1.unit,
          });
        }
      });
    }

    return { parameterDiffs, resultDiffs };
  }

  /**
   * Basic optimization - find parameters that maximize a target result
   *
   * NOTE: This is a simple hill-climbing algorithm, not true optimization
   * Real production would use constraint satisfaction, genetic algorithms, or ML
   */
  optimize(
    targetResultId: string,
    constraints: OptimizationConstraint[] = [],
    iterations: number = 100
  ): SimulationScenario {
    const constraintMap = new Map(constraints.map(c => [c.parameterId, c]));

    // Get current parameter values as starting point
    const currentParams = Object.fromEntries(
      Array.from(this.parameters.entries()).map(([id, param]) => [id, param.value])
    );

    let bestParams = { ...currentParams };
    let bestResults = this.calculateResults(bestParams);
    let bestValue = bestResults.find(r => r.id === targetResultId)?.value ?? 0;

    // Simple hill climbing with random restarts
    for (let i = 0; i < iterations; i++) {
      const testParams = { ...bestParams };

      // Randomly adjust one parameter
      const paramIds = Array.from(this.parameters.keys()).filter(id => {
        const constraint = constraintMap.get(id);
        return !constraint?.locked;
      });

      if (paramIds.length === 0) break;

      const randomParamId = paramIds[Math.floor(Math.random() * paramIds.length)];
      const param = this.parameters.get(randomParamId)!;
      const constraint = constraintMap.get(randomParamId);

      const min = constraint?.min ?? param.min;
      const max = constraint?.max ?? param.max;
      const range = max - min;

      // Random adjustment within ±20% of range
      const adjustment = (Math.random() - 0.5) * range * 0.2;
      testParams[randomParamId] = Math.max(min, Math.min(max, testParams[randomParamId] + adjustment));

      // Test this configuration
      const testResults = this.calculateResults(testParams);
      const testValue = testResults.find(r => r.id === targetResultId)?.value ?? 0;

      // If better, keep it
      if (testValue > bestValue) {
        bestParams = testParams;
        bestResults = testResults;
        bestValue = testValue;
      }
    }

    // Create optimized scenario
    return this.runSimulation(bestParams, 'Optimized Scenario');
  }

  /**
   * Export scenario data
   */
  exportScenario(scenario: SimulationScenario): string {
    return JSON.stringify(scenario, null, 2);
  }

  /**
   * Clear all scenarios
   */
  clearScenarios(): void {
    this.scenarios = [];
    this.currentScenario = null;
  }
}

/**
 * Utility function to calculate percentage change
 */
export function calculatePercentChange(oldValue: number, newValue: number): number {
  if (oldValue === 0) return 0;
  return ((newValue - oldValue) / oldValue) * 100;
}

/**
 * Utility function to format large numbers
 */
export function formatNumber(value: number, decimals: number = 0): string {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(decimals)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(decimals)}k`;
  }
  return value.toFixed(decimals);
}

/**
 * Utility function to calculate ROI
 */
export function calculateROI(benefit: number, cost: number): {
  roi: number;
  paybackMonths: number;
  netBenefit: number;
} {
  const roi = ((benefit - cost) / cost) * 100;
  const paybackMonths = (cost / benefit) * 12;
  const netBenefit = benefit - cost;

  return { roi, paybackMonths, netBenefit };
}
