/**
 * Financial Services Risk & Compliance Simulator
 *
 * Simulates financial risk scenarios and calculates:
 * - Risk metrics (VaR, Credit Risk, Market Risk)
 * - Fraud detection statistics
 * - DORA compliance scores
 * - Operational resilience metrics
 *
 * REALITY CHECK:
 * - Uses simplified Monte Carlo simulation (not full quantitative models)
 * - Risk calculations are heuristic-based, not real quant finance models
 * - Good for demonstrating risk scenario modeling, not regulatory reporting
 * - Real implementation would use specialized risk platforms (Bloomberg, RiskMetrics)
 */

import { SimulationEngine, SimulationParameter, SimulationResult } from './SimulationEngine';

export class FinancialServicesSimulationEngine extends SimulationEngine {
  constructor() {
    const parameters: SimulationParameter[] = [
      // Risk Parameters
      {
        id: 'portfolio_size',
        name: 'Portfolio Size',
        description: 'Total assets under management',
        value: 5000,
        min: 1000,
        max: 50000,
        step: 500,
        unit: '£M',
        category: 'Portfolio',
      },
      {
        id: 'credit_exposure',
        name: 'Credit Exposure',
        description: 'Percentage of portfolio in credit instruments',
        value: 35,
        min: 10,
        max: 70,
        step: 5,
        unit: '%',
        category: 'Portfolio',
      },
      {
        id: 'market_volatility',
        name: 'Market Volatility',
        description: 'Expected market volatility (annualized)',
        value: 18,
        min: 5,
        max: 40,
        step: 1,
        unit: '%',
        category: 'Risk',
      },
      {
        id: 'counterparty_risk',
        name: 'Counterparty Risk Score',
        description: 'Average counterparty credit rating score',
        value: 72,
        min: 40,
        max: 95,
        step: 1,
        unit: '/100',
        category: 'Risk',
      },

      // Fraud Detection Parameters
      {
        id: 'transaction_volume',
        name: 'Monthly Transaction Volume',
        description: 'Number of transactions per month',
        value: 2500000,
        min: 100000,
        max: 10000000,
        step: 100000,
        unit: 'txns',
        category: 'Operations',
      },
      {
        id: 'fraud_detection_accuracy',
        name: 'Fraud Detection Accuracy',
        description: 'Model accuracy in detecting fraud',
        value: 96,
        min: 80,
        max: 99.5,
        step: 0.5,
        unit: '%',
        category: 'Operations',
      },
      {
        id: 'manual_review_capacity',
        name: 'Manual Review Capacity',
        description: 'Suspicious transactions that can be reviewed daily',
        value: 200,
        min: 50,
        max: 1000,
        step: 50,
        unit: 'txns/day',
        category: 'Operations',
      },

      // DORA Compliance Parameters
      {
        id: 'ict_investment',
        name: 'ICT Risk Management Investment',
        description: 'Annual investment in ICT risk management',
        value: 5,
        min: 1,
        max: 20,
        step: 0.5,
        unit: '£M',
        category: 'Compliance',
      },
      {
        id: 'incident_response_time',
        name: 'Incident Response Time',
        description: 'Average time to respond to incidents',
        value: 2.5,
        min: 0.5,
        max: 12,
        step: 0.5,
        unit: 'hours',
        category: 'Compliance',
      },
      {
        id: 'resilience_testing_frequency',
        name: 'Resilience Testing Frequency',
        description: 'Number of resilience tests per year',
        value: 12,
        min: 4,
        max: 52,
        step: 4,
        unit: 'tests/yr',
        category: 'Compliance',
      },
    ];

    super(parameters);
  }

  /**
   * Calculate simulation results
   *
   * Implements simplified risk calculations:
   * - VaR approximation using volatility
   * - Fraud loss estimation
   * - DORA compliance scoring
   */
  calculateResults(parameters: Record<string, number>): SimulationResult[] {
    const portfolioSize = parameters.portfolio_size || 5000;
    const creditExposure = parameters.credit_exposure || 35;
    const marketVolatility = parameters.market_volatility || 18;
    const counterpartyRisk = parameters.counterparty_risk || 72;
    const transactionVolume = parameters.transaction_volume || 2500000;
    const fraudAccuracy = parameters.fraud_detection_accuracy || 96;
    const manualReviewCapacity = parameters.manual_review_capacity || 200;
    const ictInvestment = parameters.ict_investment || 5;
    const incidentResponseTime = parameters.incident_response_time || 2.5;
    const resilienceTestingFreq = parameters.resilience_testing_frequency || 12;

    // === RISK CALCULATIONS ===

    // Simplified VaR calculation (1-day, 95% confidence)
    // VaR ≈ Portfolio × Volatility × Z-score(95%) × √(1/252)
    const dailyVolatility = marketVolatility / Math.sqrt(252);
    const valueAtRisk95 = portfolioSize * (dailyVolatility / 100) * 1.65;

    // Credit Risk Score (higher counterparty risk = lower credit risk score)
    const creditRiskScore = 100 - (creditExposure / 100) * (100 - counterpartyRisk);

    // Market Risk Score (based on volatility)
    const marketRiskScore = Math.max(0, 100 - marketVolatility * 1.5);

    // Operational Risk Score
    const operationalRiskScore = Math.min(100, (manualReviewCapacity / 10) + (fraudAccuracy * 0.5));

    // Overall Risk Score
    const overallRiskScore = (creditRiskScore * 0.35 + marketRiskScore * 0.35 + operationalRiskScore * 0.3);

    // === FRAUD DETECTION CALCULATIONS ===

    // Estimate suspicious transactions (0.1% of volume)
    const suspiciousTransactions = transactionVolume * 0.001;

    // Actual fraud cases (10% of suspicious are real fraud)
    const actualFraud = suspiciousTransactions * 0.1;

    // Detected fraud (based on accuracy)
    const detectedFraud = actualFraud * (fraudAccuracy / 100);

    // Missed fraud (false negatives)
    const missedFraud = actualFraud - detectedFraud;

    // Fraud loss (£200 average per undetected fraud)
    const fraudLoss = missedFraud * 200;

    // Manual review backlog
    const dailySuspicious = suspiciousTransactions / 30;
    const reviewBacklog = Math.max(0, dailySuspicious - manualReviewCapacity);

    // Fraud prevention savings
    const fraudPreventedValue = detectedFraud * 200; // £200 per detected fraud

    // === DORA COMPLIANCE CALCULATIONS ===

    // ICT Risk Management Score
    const ictRiskScore = Math.min(100, (ictInvestment / 20) * 100);

    // Incident Reporting Score (faster response = higher score)
    const incidentReportingScore = Math.max(0, 100 - (incidentResponseTime * 5));

    // Resilience Testing Score
    const resilienceTestingScore = Math.min(100, (resilienceTestingFreq / 12) * 80);

    // Third-Party Risk Score (derived from ICT investment)
    const thirdPartyRiskScore = Math.min(100, ictRiskScore * 0.9);

    // Information Sharing Score
    const informationSharingScore = Math.min(100, (resilienceTestingFreq / 12) * 95);

    // Overall DORA Compliance
    const doraCompliance = (
      ictRiskScore * 0.25 +
      incidentReportingScore * 0.20 +
      resilienceTestingScore * 0.25 +
      thirdPartyRiskScore * 0.15 +
      informationSharingScore * 0.15
    );

    // === OPERATIONAL RESILIENCE ===

    // System availability (based on ICT investment and incident response)
    const systemAvailability = Math.min(99.99,
      99.5 + (ictInvestment / 20) * 0.4 - (incidentResponseTime * 0.02)
    );

    // MTTR (Mean Time to Repair)
    const mttr = incidentResponseTime * 60; // Convert to minutes

    // === FINANCIAL IMPACT ===

    // Cost of risk (VaR + fraud losses + compliance)
    const riskCosts = (valueAtRisk95 * 12) + (fraudLoss * 12); // Annual

    // Compliance costs
    const complianceCosts = ictInvestment * 1000000; // £M to £

    // Revenue (0.5% AUM annually)
    const annualRevenue = portfolioSize * 1000000 * 0.005;

    // Profit margin
    const totalCosts = riskCosts + complianceCosts;
    const profit = annualRevenue - totalCosts;
    const profitMargin = (profit / annualRevenue) * 100;

    // Calculate impact vs baseline
    const baselineFraudLoss = 250000 * 12; // Baseline £250k/month
    const fraudPreventionImpact = baselineFraudLoss - (fraudLoss * 12);

    return [
      // Risk Metrics
      {
        id: 'overall_risk_score',
        name: 'Overall Risk Score',
        value: overallRiskScore,
        unit: '/100',
        category: 'Risk',
      },
      {
        id: 'value_at_risk',
        name: 'Value at Risk (1-day, 95%)',
        value: valueAtRisk95,
        unit: '£M',
        category: 'Risk',
      },
      {
        id: 'credit_risk_score',
        name: 'Credit Risk Score',
        value: creditRiskScore,
        unit: '/100',
        category: 'Risk',
      },
      {
        id: 'market_risk_score',
        name: 'Market Risk Score',
        value: marketRiskScore,
        unit: '/100',
        category: 'Risk',
      },

      // Fraud Detection
      {
        id: 'fraud_detection_rate',
        name: 'Fraud Detection Rate',
        value: fraudAccuracy,
        unit: '%',
        category: 'Fraud',
      },
      {
        id: 'monthly_fraud_loss',
        name: 'Monthly Fraud Loss',
        value: fraudLoss,
        unit: '£',
        category: 'Fraud',
        impact: fraudPreventionImpact,
      },
      {
        id: 'detected_fraud_cases',
        name: 'Detected Fraud Cases',
        value: detectedFraud,
        unit: 'cases/month',
        category: 'Fraud',
      },
      {
        id: 'review_backlog',
        name: 'Manual Review Backlog',
        value: reviewBacklog,
        unit: 'txns/day',
        category: 'Operations',
      },

      // DORA Compliance
      {
        id: 'dora_compliance',
        name: 'DORA Compliance Score',
        value: doraCompliance,
        unit: '%',
        category: 'Compliance',
      },
      {
        id: 'ict_risk_management',
        name: 'ICT Risk Management',
        value: ictRiskScore,
        unit: '%',
        category: 'Compliance',
      },
      {
        id: 'incident_reporting',
        name: 'Incident Reporting',
        value: incidentReportingScore,
        unit: '%',
        category: 'Compliance',
      },
      {
        id: 'resilience_testing',
        name: 'Digital Resilience Testing',
        value: resilienceTestingScore,
        unit: '%',
        category: 'Compliance',
      },

      // Operational
      {
        id: 'system_availability',
        name: 'System Availability',
        value: systemAvailability,
        unit: '%',
        category: 'Operations',
      },
      {
        id: 'mttr',
        name: 'Mean Time to Repair',
        value: mttr,
        unit: 'minutes',
        category: 'Operations',
      },

      // Financial
      {
        id: 'profit_margin',
        name: 'Profit Margin',
        value: profitMargin,
        unit: '%',
        category: 'Financial',
        impact: profit,
      },
      {
        id: 'annual_revenue',
        name: 'Annual Revenue',
        value: annualRevenue,
        unit: '£',
        category: 'Financial',
      },
    ];
  }

  /**
   * Get recommendations based on current results
   */
  getRecommendations(results: SimulationResult[]): string[] {
    const recommendations: string[] = [];

    const riskScore = results.find(r => r.id === 'overall_risk_score')?.value || 0;
    const doraCompliance = results.find(r => r.id === 'dora_compliance')?.value || 0;
    const fraudLoss = results.find(r => r.id === 'monthly_fraud_loss')?.value || 0;
    const systemAvailability = results.find(r => r.id === 'system_availability')?.value || 0;
    const backlog = results.find(r => r.id === 'review_backlog')?.value || 0;

    if (riskScore < 70) {
      recommendations.push('⚠️ Overall risk score below target - Consider portfolio rebalancing');
    }

    if (doraCompliance < 85) {
      recommendations.push('📋 DORA compliance below 85% - Increase ICT investment and testing frequency');
    }

    if (fraudLoss > 100000) {
      recommendations.push('🚨 High monthly fraud losses - Improve detection accuracy or manual review capacity');
    }

    if (systemAvailability < 99.9) {
      recommendations.push('⏱️ System availability below 99.9% - Reduce incident response time');
    }

    if (backlog > 100) {
      recommendations.push('📊 High manual review backlog - Increase review capacity or improve automation');
    }

    if (recommendations.length === 0) {
      recommendations.push('✅ Risk profile well-balanced - Continue current strategy');
    }

    return recommendations;
  }
}

export default FinancialServicesSimulationEngine;
