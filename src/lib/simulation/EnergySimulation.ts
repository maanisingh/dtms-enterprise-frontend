/**
 * Energy Grid Management Simulator
 *
 * Simulates grid operations with renewable integration
 */

import { SimulationEngine, SimulationParameter, SimulationResult } from './SimulationEngine';

export class EnergySimulationEngine extends SimulationEngine {
  constructor() {
    const parameters: SimulationParameter[] = [
      {
        id: 'total_capacity',
        name: 'Total Grid Capacity',
        value: 5000,
        min: 1000,
        max: 20000,
        step: 500,
        unit: 'MW',
        category: 'Grid',
      },
      {
        id: 'renewable_percent',
        name: 'Renewable Energy Mix',
        value: 35,
        min: 10,
        max: 90,
        step: 5,
        unit: '%',
        category: 'Grid',
      },
      {
        id: 'demand_variability',
        name: 'Demand Variability',
        value: 20,
        min: 5,
        max: 50,
        step: 5,
        unit: '%',
        category: 'Demand',
      },
      {
        id: 'storage_capacity',
        name: 'Battery Storage',
        value: 500,
        min: 0,
        max: 3000,
        step: 100,
        unit: 'MWh',
        category: 'Grid',
      },
      {
        id: 'fossil_fuel_cost',
        name: 'Fossil Fuel Cost',
        value: 85,
        min: 40,
        max: 150,
        step: 5,
        unit: '£/MWh',
        category: 'Costs',
      },
    ];

    super(parameters);
  }

  calculateResults(parameters: Record<string, number>): SimulationResult[] {
    const capacity = parameters.total_capacity || 5000;
    const renewable = parameters.renewable_percent || 35;
    const variability = parameters.demand_variability || 20;
    const storage = parameters.storage_capacity || 500;
    const fossilCost = parameters.fossil_fuel_cost || 85;

    const renewableCost = 45; // £/MWh
    const annualGeneration = capacity * 8760 * 0.7; // 70% capacity factor

    const renewableGen = annualGeneration * (renewable / 100);
    const fossilGen = annualGeneration - renewableGen;

    const totalCost = (renewableGen * renewableCost) + (fossilGen * fossilCost);
    const co2Emissions = fossilGen * 0.5; // tonnes CO2

    const gridStability = Math.min(99.9, 95 + (storage / 100) - (variability / 2));
    const costSavings = (fossilGen * (fossilCost - renewableCost));

    return [
      {
        id: 'grid_capacity',
        name: 'Total Capacity',
        value: capacity,
        unit: 'MW',
        category: 'Grid',
      },
      {
        id: 'renewable_generation',
        name: 'Renewable Generation',
        value: renewableGen / 1000000,
        unit: 'TWh',
        category: 'Generation',
      },
      {
        id: 'grid_stability',
        name: 'Grid Stability',
        value: gridStability,
        unit: '%',
        category: 'Performance',
      },
      {
        id: 'annual_cost',
        name: 'Annual Operating Cost',
        value: totalCost,
        unit: '£',
        category: 'Financial',
        impact: costSavings,
      },
      {
        id: 'co2_emissions',
        name: 'Annual CO2 Emissions',
        value: co2Emissions / 1000000,
        unit: 'Mt',
        category: 'Environmental',
      },
    ];
  }

  getRecommendations(results: SimulationResult[]): string[] {
    const stability = results.find(r => r.id === 'grid_stability')?.value || 0;
    if (stability < 99) {
      return ['⚡ Grid stability below target - Increase battery storage'];
    }
    return ['✅ Grid operating efficiently'];
  }
}

export default EnergySimulationEngine;
