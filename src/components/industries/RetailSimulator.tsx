import React, { useState } from 'react';
import GenericSimulator from './GenericSimulator';
import { RetailSimulationEngine } from '@/lib/simulation/RetailSimulation';
import { ShoppingCart } from 'lucide-react';

const RetailSimulator: React.FC = () => {
  const [engine] = useState(() => new RetailSimulationEngine());

  return (
    <GenericSimulator
      engine={engine}
      title="Retail Operations Simulator"
      subtitle="Customer Behavior • Inventory Optimization • Sales Performance • Profit Maximization"
      icon={ShoppingCart}
      keyMetricIds={['daily_transactions', 'annual_revenue', 'lost_sales', 'profit_margin']}
      roiMultiplier={1.3}
    />
  );
};

export default RetailSimulator;
