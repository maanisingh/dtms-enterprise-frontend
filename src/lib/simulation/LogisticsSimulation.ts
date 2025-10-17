/**
 * Logistics Fleet Optimization Simulator
 *
 * Simulates fleet operations and calculates:
 * - Route optimization savings
 * - Fuel efficiency
 * - Delivery performance
 * - Fleet utilization
 *
 * REALITY CHECK:
 * - Uses heuristic route calculations (not actual routing algorithms like Dijkstra/A*)
 * - Simplified fuel consumption model
 * - Good for demonstrating optimization value, not real route planning
 */

import { SimulationEngine, SimulationParameter, SimulationResult } from './SimulationEngine';

export class LogisticsSimulationEngine extends SimulationEngine {
  constructor() {
    const parameters: SimulationParameter[] = [
      {
        id: 'fleet_size',
        name: 'Fleet Size',
        description: 'Number of vehicles in fleet',
        value: 50,
        min: 10,
        max: 200,
        step: 5,
        unit: 'vehicles',
        category: 'Fleet',
      },
      {
        id: 'daily_deliveries',
        name: 'Daily Deliveries',
        description: 'Average deliveries per day',
        value: 800,
        min: 100,
        max: 5000,
        step: 100,
        unit: 'deliveries',
        category: 'Operations',
      },
      {
        id: 'avg_distance_per_delivery',
        name: 'Avg Distance Per Delivery',
        description: 'Average distance for each delivery',
        value: 25,
        min: 5,
        max: 100,
        step: 5,
        unit: 'km',
        category: 'Operations',
      },
      {
        id: 'route_optimization_level',
        name: 'Route Optimization Level',
        description: 'AI optimization strength (higher = better routes)',
        value: 75,
        min: 0,
        max: 100,
        step: 5,
        unit: '%',
        category: 'Optimization',
      },
      {
        id: 'fuel_price',
        name: 'Fuel Price',
        description: 'Price per liter',
        value: 1.6,
        min: 1,
        max: 3,
        step: 0.1,
        unit: '£/L',
        category: 'Costs',
      },
      {
        id: 'vehicle_efficiency',
        name: 'Vehicle Fuel Efficiency',
        description: 'Kilometers per liter',
        value: 8,
        min: 5,
        max: 15,
        step: 0.5,
        unit: 'km/L',
        category: 'Fleet',
      },
      {
        id: 'delivery_time_window',
        name: 'Delivery Time Window',
        description: 'Promised delivery window',
        value: 2,
        min: 1,
        max: 8,
        step: 0.5,
        unit: 'hours',
        category: 'Operations',
      },
      {
        id: 'driver_utilization_target',
        name: 'Driver Utilization Target',
        description: 'Target % of working hours in delivery',
        value: 80,
        min: 60,
        max: 95,
        step: 5,
        unit: '%',
        category: 'Operations',
      },
    ];

    super(parameters);
  }

  calculateResults(parameters: Record<string, number>): SimulationResult[] {
    const fleetSize = parameters.fleet_size || 50;
    const dailyDeliveries = parameters.daily_deliveries || 800;
    const avgDistance = parameters.avg_distance_per_delivery || 25;
    const optimization = parameters.route_optimization_level || 75;
    const fuelPrice = parameters.fuel_price || 1.6;
    const efficiency = parameters.vehicle_efficiency || 8;
    const timeWindow = parameters.delivery_time_window || 2;
    const utilizationTarget = parameters.driver_utilization_target || 80;

    // Calculate route metrics
    const baseDistancePerDelivery = avgDistance;
    const optimizationFactor = 1 - (optimization / 100) * 0.25; // Up to 25% reduction
    const optimizedDistance = baseDistancePerDelivery * optimizationFactor;
    const distanceSaved = baseDistancePerDelivery - optimizedDistance;

    // Total daily distance
    const totalDailyDistance = dailyDeliveries * optimizedDistance;
    const annualDistance = totalDailyDistance * 250; // Operating days

    // Fuel calculations
    const dailyFuelConsumption = totalDailyDistance / efficiency;
    const dailyFuelCost = dailyFuelConsumption * fuelPrice;
    const annualFuelCost = dailyFuelCost * 250;

    // Fleet utilization
    const deliveriesPerVehicle = dailyDeliveries / fleetSize;
    const hoursPerDelivery = 1 + (optimizedDistance / 40); // Assume 40 km/h avg speed
    const hoursPerVehicle = deliveriesPerVehicle * hoursPerDelivery;
    const utilization = Math.min(100, (hoursPerVehicle / 8) * 100); // 8-hour day

    // On-time delivery (better with tighter optimization and larger windows)
    const onTimeDelivery = Math.min(99, 75 + (optimization / 10) + (timeWindow * 2));

    // Cost per delivery
    const costPerDelivery = (dailyFuelCost + (fleetSize * 200)) / dailyDeliveries; // £200/vehicle/day

    // Carbon emissions (2.6 kg CO2 per liter diesel)
    const dailyCO2 = dailyFuelConsumption * 2.6;
    const annualCO2 = dailyCO2 * 250;

    // Financial impact
    const baselineFuelCost = (dailyDeliveries * baseDistancePerDelivery / efficiency * fuelPrice) * 250;
    const fuelSavings = baselineFuelCost - annualFuelCost;

    return [
      {
        id: 'daily_deliveries',
        name: 'Daily Deliveries',
        value: dailyDeliveries,
        unit: 'deliveries',
        category: 'Performance',
      },
      {
        id: 'avg_distance',
        name: 'Avg Distance Per Delivery',
        value: optimizedDistance,
        unit: 'km',
        category: 'Performance',
      },
      {
        id: 'distance_saved',
        name: 'Distance Saved Per Delivery',
        value: distanceSaved,
        unit: 'km',
        category: 'Optimization',
      },
      {
        id: 'fleet_utilization',
        name: 'Fleet Utilization',
        value: utilization,
        unit: '%',
        category: 'Performance',
      },
      {
        id: 'on_time_delivery',
        name: 'On-Time Delivery Rate',
        value: onTimeDelivery,
        unit: '%',
        category: 'Performance',
      },
      {
        id: 'daily_fuel_cost',
        name: 'Daily Fuel Cost',
        value: dailyFuelCost,
        unit: '£',
        category: 'Costs',
      },
      {
        id: 'annual_fuel_cost',
        name: 'Annual Fuel Cost',
        value: annualFuelCost,
        unit: '£',
        category: 'Costs',
        impact: fuelSavings,
      },
      {
        id: 'cost_per_delivery',
        name: 'Cost Per Delivery',
        value: costPerDelivery,
        unit: '£',
        category: 'Costs',
      },
      {
        id: 'annual_co2',
        name: 'Annual CO2 Emissions',
        value: annualCO2 / 1000,
        unit: 'tonnes',
        category: 'Environmental',
      },
      {
        id: 'fuel_savings',
        name: 'Annual Fuel Savings',
        value: fuelSavings,
        unit: '£',
        category: 'Financial',
        impact: fuelSavings,
      },
    ];
  }

  getRecommendations(results: SimulationResult[]): string[] {
    const recommendations: string[] = [];
    const utilization = results.find(r => r.id === 'fleet_utilization')?.value || 0;
    const onTime = results.find(r => r.id === 'on_time_delivery')?.value || 0;

    if (utilization < 70) {
      recommendations.push('📊 Low fleet utilization - Consider reducing fleet size or increasing deliveries');
    }
    if (onTime < 95) {
      recommendations.push('⏱️ On-time delivery below target - Increase route optimization or widen time windows');
    }
    if (recommendations.length === 0) {
      recommendations.push('✅ Fleet operations optimized effectively');
    }

    return recommendations;
  }
}

export default LogisticsSimulationEngine;
