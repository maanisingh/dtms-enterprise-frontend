/**
 * Retail Operations Simulator
 *
 * Simulates retail inventory and customer behavior
 */

import { SimulationEngine, SimulationParameter, SimulationResult } from './SimulationEngine';

export class RetailSimulationEngine extends SimulationEngine {
  constructor() {
    const parameters: SimulationParameter[] = [
      {
        id: 'num_stores',
        name: 'Number of Stores',
        value: 50,
        min: 5,
        max: 500,
        step: 5,
        unit: 'stores',
        category: 'Operations',
      },
      {
        id: 'daily_customers',
        name: 'Daily Customers per Store',
        value: 800,
        min: 100,
        max: 5000,
        step: 100,
        unit: 'customers',
        category: 'Sales',
      },
      {
        id: 'conversion_rate',
        name: 'Conversion Rate',
        value: 35,
        min: 15,
        max: 70,
        step: 5,
        unit: '%',
        category: 'Sales',
      },
      {
        id: 'avg_basket_value',
        name: 'Average Basket Value',
        value: 42,
        min: 15,
        max: 150,
        step: 5,
        unit: '£',
        category: 'Sales',
      },
      {
        id: 'inventory_turnover',
        name: 'Inventory Turnover',
        value: 8,
        min: 4,
        max: 20,
        step: 1,
        unit: 'turns/yr',
        category: 'Inventory',
      },
      {
        id: 'stockout_rate',
        name: 'Stock-Out Rate',
        value: 3.5,
        min: 0.5,
        max: 15,
        step: 0.5,
        unit: '%',
        category: 'Inventory',
      },
    ];

    super(parameters);
  }

  calculateResults(parameters: Record<string, number>): SimulationResult[] {
    const stores = parameters.num_stores || 50;
    const customers = parameters.daily_customers || 800;
    const conversion = parameters.conversion_rate || 35;
    const basketValue = parameters.avg_basket_value || 42;
    const turnover = parameters.inventory_turnover || 8;
    const stockout = parameters.stockout_rate || 3.5;

    const dailyTransactions = stores * customers * (conversion / 100);
    const dailyRevenue = dailyTransactions * basketValue;
    const annualRevenue = dailyRevenue * 365;

    const lostSales = annualRevenue * (stockout / 100);
    const inventoryValue = (annualRevenue * 0.6) / turnover; // 60% COGS
    const inventoryHoldingCost = inventoryValue * 0.25; // 25% holding cost

    const grossMargin = (annualRevenue * 0.4) - inventoryHoldingCost; // 40% margin
    const profitMargin = (grossMargin / annualRevenue) * 100;

    return [
      {
        id: 'daily_transactions',
        name: 'Daily Transactions',
        value: dailyTransactions,
        unit: 'txns',
        category: 'Sales',
      },
      {
        id: 'annual_revenue',
        name: 'Annual Revenue',
        value: annualRevenue,
        unit: '£',
        category: 'Financial',
      },
      {
        id: 'lost_sales',
        name: 'Lost Sales (Stock-Outs)',
        value: lostSales,
        unit: '£',
        category: 'Inventory',
        impact: -lostSales,
      },
      {
        id: 'inventory_value',
        name: 'Inventory Value',
        value: inventoryValue,
        unit: '£',
        category: 'Inventory',
      },
      {
        id: 'profit_margin',
        name: 'Profit Margin',
        value: profitMargin,
        unit: '%',
        category: 'Financial',
        impact: grossMargin,
      },
    ];
  }

  getRecommendations(results: SimulationResult[]): string[] {
    const stockoutLoss = results.find(r => r.id === 'lost_sales')?.value || 0;
    if (stockoutLoss > 500000) {
      return ['📦 High lost sales from stock-outs - Improve inventory management'];
    }
    return ['✅ Inventory optimized effectively'];
  }
}

export default RetailSimulationEngine;
