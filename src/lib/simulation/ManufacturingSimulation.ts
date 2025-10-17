/**
 * Manufacturing Production Line Simulator
 *
 * Simulates a manufacturing production line and calculates:
 * - Overall Equipment Effectiveness (OEE)
 * - Production output and throughput
 * - Defect rates and quality metrics
 * - Maintenance schedules and downtime
 * - Supply chain performance
 *
 * REALITY CHECK:
 * - Uses formula-based calculations (not ML models)
 * - Simplified production line model (real factories have 100s of variables)
 * - Good for demonstrating optimization value, not production planning
 * - Real implementation would integrate with MES/ERP systems
 */

import { SimulationEngine, SimulationParameter, SimulationResult } from './SimulationEngine';

interface ProductionLineConfig {
  numMachines: number;
  cycleTimeSeconds: number;
  availabilityPercent: number;
  performanceEfficiency: number;
  qualityYield: number;
  shiftHours: number;
  operatingDaysPerYear: number;
}

export class ManufacturingSimulationEngine extends SimulationEngine {
  private baselineConfig: ProductionLineConfig;

  constructor() {
    // Define simulation parameters
    const parameters: SimulationParameter[] = [
      // Production Parameters
      {
        id: 'production_speed',
        name: 'Production Speed',
        description: 'Units per hour per machine',
        value: 120,
        min: 80,
        max: 200,
        step: 5,
        unit: 'units/hr',
        category: 'Production',
      },
      {
        id: 'num_machines',
        name: 'Number of Machines',
        description: 'Total production line machines',
        value: 10,
        min: 5,
        max: 20,
        step: 1,
        unit: 'machines',
        category: 'Production',
      },
      {
        id: 'shift_hours',
        name: 'Shift Hours Per Day',
        description: 'Operating hours per day',
        value: 16,
        min: 8,
        max: 24,
        step: 1,
        unit: 'hours',
        category: 'Production',
      },

      // Availability Parameters
      {
        id: 'planned_downtime',
        name: 'Planned Downtime',
        description: 'Scheduled maintenance downtime',
        value: 5,
        min: 2,
        max: 15,
        step: 0.5,
        unit: '%',
        category: 'Availability',
      },
      {
        id: 'unplanned_downtime',
        name: 'Unplanned Downtime',
        description: 'Unexpected breakdowns and failures',
        value: 8,
        min: 2,
        max: 20,
        step: 0.5,
        unit: '%',
        category: 'Availability',
      },

      // Quality Parameters
      {
        id: 'defect_rate',
        name: 'Defect Rate',
        description: 'Percentage of defective products',
        value: 2.5,
        min: 0.5,
        max: 10,
        step: 0.1,
        unit: '%',
        category: 'Quality',
      },
      {
        id: 'rework_rate',
        name: 'Rework Rate',
        description: 'Percentage requiring rework',
        value: 1.8,
        min: 0.2,
        max: 5,
        step: 0.1,
        unit: '%',
        category: 'Quality',
      },

      // Maintenance Parameters
      {
        id: 'preventive_maintenance',
        name: 'Preventive Maintenance Frequency',
        description: 'Days between preventive maintenance',
        value: 30,
        min: 7,
        max: 90,
        step: 1,
        unit: 'days',
        category: 'Maintenance',
      },
      {
        id: 'maintenance_duration',
        name: 'Maintenance Duration',
        description: 'Hours per maintenance session',
        value: 4,
        min: 1,
        max: 12,
        step: 0.5,
        unit: 'hours',
        category: 'Maintenance',
      },

      // Supply Chain Parameters
      {
        id: 'supplier_reliability',
        name: 'Supplier On-Time Delivery',
        description: 'Percentage of on-time deliveries',
        value: 85,
        min: 60,
        max: 99,
        step: 1,
        unit: '%',
        category: 'Supply Chain',
      },
      {
        id: 'inventory_buffer',
        name: 'Inventory Buffer Days',
        description: 'Days of raw material safety stock',
        value: 7,
        min: 1,
        max: 30,
        step: 1,
        unit: 'days',
        category: 'Supply Chain',
      },
    ];

    super(parameters);

    // Store baseline configuration
    this.baselineConfig = {
      numMachines: 10,
      cycleTimeSeconds: 30,
      availabilityPercent: 87,
      performanceEfficiency: 89,
      qualityYield: 95.5,
      shiftHours: 16,
      operatingDaysPerYear: 250,
    };
  }

  /**
   * Calculate simulation results based on parameters
   *
   * This implements simplified production calculations:
   * - OEE = Availability × Performance × Quality
   * - Throughput = machines × speed × uptime × quality
   * - Financial impact calculated from improved efficiency
   */
  calculateResults(parameters: Record<string, number>): SimulationResult[] {
    // Extract parameters
    const productionSpeed = parameters.production_speed || 120;
    const numMachines = parameters.num_machines || 10;
    const shiftHours = parameters.shift_hours || 16;
    const plannedDowntime = parameters.planned_downtime || 5;
    const unplannedDowntime = parameters.unplanned_downtime || 8;
    const defectRate = parameters.defect_rate || 2.5;
    const reworkRate = parameters.rework_rate || 1.8;
    const preventiveMaintenance = parameters.preventive_maintenance || 30;
    const maintenanceDuration = parameters.maintenance_duration || 4;
    const supplierReliability = parameters.supplier_reliability || 85;
    const inventoryBuffer = parameters.inventory_buffer || 7;

    // Calculate Availability
    const totalDowntime = plannedDowntime + unplannedDowntime;
    const availability = 100 - totalDowntime;

    // Calculate Performance (actual speed vs ideal speed)
    // Performance degrades with longer time between maintenance
    const maintenanceFactor = Math.max(0.7, 1 - (preventiveMaintenance - 30) / 200);
    const performance = Math.min(95, (productionSpeed / 150) * 100 * maintenanceFactor);

    // Calculate Quality
    const quality = 100 - defectRate - reworkRate;

    // Calculate OEE
    const oee = (availability * performance * quality) / 10000;

    // Calculate throughput (units per year)
    const hoursPerYear = shiftHours * 250;
    const effectiveHours = hoursPerYear * (availability / 100) * (performance / 100);
    const grossProduction = numMachines * productionSpeed * effectiveHours;
    const goodProduction = grossProduction * (quality / 100);

    // Calculate costs and benefits
    const revenuePerUnit = 50; // £50 per unit
    const costPerDefect = 25; // £25 per defective unit
    const downtimeCostPerHour = 5000; // £5k per hour downtime
    const maintenanceCostPerSession = 2000; // £2k per maintenance

    const annualRevenue = goodProduction * revenuePerUnit;
    const downtimeHours = hoursPerYear * (totalDowntime / 100);
    const downtimeCost = downtimeHours * downtimeCostPerHour;
    const defectCost = (grossProduction * (defectRate + reworkRate) / 100) * costPerDefect;
    const maintenanceCost = (365 / preventiveMaintenance) * maintenanceCostPerSession * numMachines;

    // Calculate equipment health score
    const equipmentHealth = Math.min(100,
      (availability * 0.4) +
      (performance * 0.3) +
      ((100 - defectRate * 3) * 0.2) +
      (Math.min(100, preventiveMaintenance / 0.3) * 0.1)
    );

    // Calculate supply chain efficiency
    // Lower inventory with high supplier reliability is optimal
    const inventoryHoldingCost = inventoryBuffer * 10000; // £10k per day
    const stockoutRisk = Math.max(0, (95 - supplierReliability) * (10 - inventoryBuffer) / 100);
    const stockoutCost = stockoutRisk * 50000; // £50k per stockout
    const supplyChainScore = supplierReliability - (stockoutRisk * 10);

    // Calculate total profit
    const totalCosts = downtimeCost + defectCost + maintenanceCost + inventoryHoldingCost + stockoutCost;
    const profitMargin = ((annualRevenue - totalCosts) / annualRevenue) * 100;

    // Return results
    return [
      {
        id: 'oee',
        name: 'Overall Equipment Effectiveness (OEE)',
        value: oee,
        unit: '%',
        category: 'Performance',
        impact: (oee - this.baselineConfig.availabilityPercent) * 38000, // £38k per OEE point
      },
      {
        id: 'availability',
        name: 'Availability',
        value: availability,
        unit: '%',
        category: 'Performance',
      },
      {
        id: 'performance',
        name: 'Performance',
        value: performance,
        unit: '%',
        category: 'Performance',
      },
      {
        id: 'quality',
        name: 'Quality',
        value: quality,
        unit: '%',
        category: 'Performance',
      },
      {
        id: 'throughput',
        name: 'Annual Good Units',
        value: goodProduction,
        unit: 'units',
        category: 'Production',
      },
      {
        id: 'defect_count',
        name: 'Annual Defects',
        value: grossProduction * (defectRate / 100),
        unit: 'units',
        category: 'Quality',
      },
      {
        id: 'equipment_health',
        name: 'Equipment Health Score',
        value: equipmentHealth,
        unit: '/100',
        category: 'Maintenance',
      },
      {
        id: 'downtime_hours',
        name: 'Annual Downtime Hours',
        value: downtimeHours,
        unit: 'hours',
        category: 'Performance',
        impact: -downtimeCost,
      },
      {
        id: 'supply_chain_score',
        name: 'Supply Chain Efficiency',
        value: supplyChainScore,
        unit: '/100',
        category: 'Supply Chain',
      },
      {
        id: 'annual_revenue',
        name: 'Annual Revenue',
        value: annualRevenue,
        unit: '£',
        category: 'Financial',
      },
      {
        id: 'total_costs',
        name: 'Annual Operating Costs',
        value: totalCosts,
        unit: '£',
        category: 'Financial',
      },
      {
        id: 'profit_margin',
        name: 'Profit Margin',
        value: profitMargin,
        unit: '%',
        category: 'Financial',
        impact: (annualRevenue - totalCosts),
      },
    ];
  }

  /**
   * Optimize for maximum OEE
   */
  optimizeForOEE(): void {
    const optimizedScenario = this.optimize('oee', [], 200);
    console.log('Optimized for OEE:', optimizedScenario);
  }

  /**
   * Optimize for maximum profitability
   */
  optimizeForProfit(): void {
    const optimizedScenario = this.optimize('profit_margin', [], 200);
    console.log('Optimized for Profit:', optimizedScenario);
  }

  /**
   * Get recommendations based on current parameters
   */
  getRecommendations(results: SimulationResult[]): string[] {
    const recommendations: string[] = [];

    const oee = results.find(r => r.id === 'oee')?.value || 0;
    const availability = results.find(r => r.id === 'availability')?.value || 0;
    const defectRate = results.find(r => r.id === 'defect_count')?.value || 0;
    const downtime = results.find(r => r.id === 'downtime_hours')?.value || 0;
    const equipmentHealth = results.find(r => r.id === 'equipment_health')?.value || 0;

    if (oee < 75) {
      recommendations.push('⚠️ OEE below 75% - Consider production line optimization');
    }

    if (availability < 85) {
      recommendations.push('🔧 High downtime detected - Increase preventive maintenance frequency');
    }

    if (defectRate > 2) {
      recommendations.push('❌ High defect rate - Review quality control processes');
    }

    if (equipmentHealth < 75) {
      recommendations.push('⚙️ Equipment health declining - Schedule maintenance soon');
    }

    if (downtime > 500) {
      recommendations.push('⏱️ Excessive downtime - Invest in predictive maintenance systems');
    }

    if (recommendations.length === 0) {
      recommendations.push('✅ Production line operating efficiently - Continue current strategy');
    }

    return recommendations;
  }
}

export default ManufacturingSimulationEngine;
