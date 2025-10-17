import React, { useState } from 'react';
import GenericSimulator from './GenericSimulator';
import { FinancialServicesSimulationEngine } from '@/lib/simulation/FinancialServicesSimulation';
import { DollarSign } from 'lucide-react';

const FinancialServicesSimulator: React.FC = () => {
  const [engine] = useState(() => new FinancialServicesSimulationEngine());

  return (
    <GenericSimulator
      engine={engine}
      title="Financial Services Risk & Compliance Simulator"
      subtitle="Risk Management • Fraud Detection • DORA Compliance • Operational Resilience"
      icon={DollarSign}
      keyMetricIds={['overall_risk_score', 'fraud_detection_rate', 'dora_compliance', 'system_availability']}
      roiMultiplier={2}
    />
  );
};

export default FinancialServicesSimulator;
