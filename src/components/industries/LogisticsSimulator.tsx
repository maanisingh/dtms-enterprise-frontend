import React, { useState } from 'react';
import GenericSimulator from './GenericSimulator';
import { LogisticsSimulationEngine } from '@/lib/simulation/LogisticsSimulation';
import { Truck } from 'lucide-react';

const LogisticsSimulator: React.FC = () => {
  const [engine] = useState(() => new LogisticsSimulationEngine());

  return (
    <GenericSimulator
      engine={engine}
      title="Logistics Fleet Optimization Simulator"
      subtitle="Route Optimization • Fuel Efficiency • Delivery Performance • Fleet Utilization"
      icon={Truck}
      keyMetricIds={['fleet_utilization', 'on_time_delivery', 'annual_fuel_cost', 'cost_per_delivery']}
      roiMultiplier={1.5}
    />
  );
};

export default LogisticsSimulator;
