import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { AlertTriangle, TrendingUp, TrendingDown, Shield, Activity, DollarSign, Users, CheckCircle2 } from 'lucide-react';

const FinancialServicesDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('risk');

  // Risk Management Data
  const riskMetrics = {
    creditRisk: 72,
    marketRisk: 65,
    operationalRisk: 81,
    liquidityRisk: 58,
    overallRiskScore: 69,
  };

  const riskTrendData = [
    { month: 'Jan', credit: 75, market: 70, operational: 78, liquidity: 62 },
    { month: 'Feb', credit: 73, market: 68, operational: 80, liquidity: 60 },
    { month: 'Mar', credit: 71, market: 66, operational: 82, liquidity: 59 },
    { month: 'Apr', credit: 70, market: 65, operational: 81, liquidity: 58 },
    { month: 'May', credit: 72, market: 65, operational: 81, liquidity: 58 },
  ];

  // Fraud Detection Data
  const fraudMetrics = {
    transactionsScanned: 2847612,
    suspiciousTransactions: 3847,
    confirmedFraud: 127,
    falsePositives: 3720,
    detectionRate: 96.7,
    blockingRate: 99.2,
  };

  const fraudTrendData = [
    { week: 'Week 1', suspicious: 812, confirmed: 28, blocked: 27 },
    { week: 'Week 2', suspicious: 756, confirmed: 24, blocked: 24 },
    { week: 'Week 3', suspicious: 891, confirmed: 31, blocked: 31 },
    { week: 'Week 4', suspicious: 1388, confirmed: 44, blocked: 44 },
  ];

  const fraudTypeData = [
    { name: 'Card Fraud', value: 42, color: '#ef4444' },
    { name: 'Account Takeover', value: 28, color: '#f59e0b' },
    { name: 'Payment Fraud', value: 18, color: '#eab308' },
    { name: 'Identity Theft', value: 12, color: '#10b981' },
  ];

  // DORA Compliance Data
  const doraMetrics = {
    overallCompliance: 87,
    ictRiskManagement: 92,
    incidentReporting: 84,
    digitalResilienceTesting: 79,
    thirdPartyRisk: 88,
    informationSharing: 91,
  };

  const doraRequirementsData = [
    { requirement: 'ICT Risk Management', score: 92, target: 95, status: 'on-track' },
    { requirement: 'Incident Reporting', score: 84, target: 90, status: 'attention' },
    { requirement: 'Digital Resilience Testing', score: 79, target: 85, status: 'attention' },
    { requirement: 'Third-Party Risk', score: 88, target: 90, status: 'on-track' },
    { requirement: 'Information Sharing', score: 91, target: 95, status: 'on-track' },
  ];

  // Operational Resilience Data
  const resilienceMetrics = {
    systemAvailability: 99.94,
    mttr: 12.4, // minutes
    incidentsThisMonth: 3,
    criticalServicesOperational: 47,
    totalCriticalServices: 48,
    recoveryCapability: 94,
  };

  const incidentData = [
    { month: 'Jan', critical: 1, high: 3, medium: 12, low: 28 },
    { month: 'Feb', critical: 0, high: 2, medium: 15, low: 32 },
    { month: 'Mar', critical: 1, high: 4, medium: 11, low: 29 },
    { month: 'Apr', critical: 0, high: 3, medium: 13, low: 31 },
    { month: 'May', critical: 1, high: 2, medium: 9, low: 26 },
  ];

  // ROI Calculations (Financial Services)
  const roiMetrics = {
    fraudPrevention: 8.2, // £M/year
    riskReduction: 4.5, // £M/year
    complianceSavings: 3.8, // £M/year
    operationalEfficiency: 2.1, // £M/year
    total: 18.6, // £M/year
    implementation: 750000, // £750k
    payback: '1.4 months',
    roi: 2480, // %
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Financial Services Intelligence</h1>
          <p className="text-muted-foreground mt-2">
            Risk Management • Fraud Detection • DORA Compliance • Operational Resilience
          </p>
        </div>
      </div>

      {/* ROI Callout Banner */}
      <Card className="border-green-500 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="h-6 w-6 text-green-600" />
                <h3 className="text-lg font-semibold text-green-900 dark:text-green-100">
                  ROI Impact: £{roiMetrics.total}M/year
                </h3>
              </div>
              <p className="text-sm text-green-800 dark:text-green-200 mb-3">
                For typical financial institution (£500M revenue) • {roiMetrics.payback} payback • {roiMetrics.roi}% ROI
              </p>
              <div className="grid grid-cols-4 gap-4 text-xs">
                <div>
                  <div className="font-semibold text-green-900 dark:text-green-100">£{roiMetrics.fraudPrevention}M</div>
                  <div className="text-green-700 dark:text-green-300">Fraud Prevention</div>
                </div>
                <div>
                  <div className="font-semibold text-green-900 dark:text-green-100">£{roiMetrics.riskReduction}M</div>
                  <div className="text-green-700 dark:text-green-300">Risk Reduction</div>
                </div>
                <div>
                  <div className="font-semibold text-green-900 dark:text-green-100">£{roiMetrics.complianceSavings}M</div>
                  <div className="text-green-700 dark:text-green-300">Compliance Savings</div>
                </div>
                <div>
                  <div className="font-semibold text-green-900 dark:text-green-100">£{roiMetrics.operationalEfficiency}M</div>
                  <div className="text-green-700 dark:text-green-300">Operational Efficiency</div>
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-green-600">{roiMetrics.roi}%</div>
              <div className="text-sm text-green-700 dark:text-green-300">ROI</div>
              <div className="text-xs text-green-600 mt-2">vs Palantir Foundry:</div>
              <div className="text-xs text-green-700 dark:text-green-300">£750k vs £24M = 97% savings</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Risk Score</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{riskMetrics.overallRiskScore}/100</div>
            <p className="text-xs text-muted-foreground flex items-center mt-1">
              <TrendingDown className="mr-1 h-3 w-3 text-green-500" />
              -3% from last month
            </p>
            <Progress value={riskMetrics.overallRiskScore} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fraud Detection Rate</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{fraudMetrics.detectionRate}%</div>
            <p className="text-xs text-muted-foreground flex items-center mt-1">
              <TrendingUp className="mr-1 h-3 w-3 text-green-500" />
              +0.4% from last week
            </p>
            <Progress value={fraudMetrics.detectionRate} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">DORA Compliance</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{doraMetrics.overallCompliance}%</div>
            <p className="text-xs text-muted-foreground flex items-center mt-1">
              <TrendingUp className="mr-1 h-3 w-3 text-green-500" />
              Target: 95% by Dec 2025
            </p>
            <Progress value={doraMetrics.overallCompliance} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Availability</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{resilienceMetrics.systemAvailability}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              {resilienceMetrics.criticalServicesOperational}/{resilienceMetrics.totalCriticalServices} critical services operational
            </p>
            <Progress value={resilienceMetrics.systemAvailability} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="risk">Risk Management</TabsTrigger>
          <TabsTrigger value="fraud">Fraud Detection</TabsTrigger>
          <TabsTrigger value="dora">DORA Compliance</TabsTrigger>
          <TabsTrigger value="resilience">Operational Resilience</TabsTrigger>
        </TabsList>

        {/* Risk Management Tab */}
        <TabsContent value="risk" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Risk Trends (Last 5 Months)</CardTitle>
                <CardDescription>Credit, Market, Operational & Liquidity Risk Scores</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={riskTrendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="credit" stroke="#ef4444" name="Credit Risk" />
                    <Line type="monotone" dataKey="market" stroke="#f59e0b" name="Market Risk" />
                    <Line type="monotone" dataKey="operational" stroke="#10b981" name="Operational Risk" />
                    <Line type="monotone" dataKey="liquidity" stroke="#3b82f6" name="Liquidity Risk" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Risk Category Breakdown</CardTitle>
                <CardDescription>Current risk scores by category (Lower is better)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Credit Risk</span>
                    <span className="text-sm text-muted-foreground">{riskMetrics.creditRisk}/100</span>
                  </div>
                  <Progress value={riskMetrics.creditRisk} className="h-2" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Market Risk</span>
                    <span className="text-sm text-muted-foreground">{riskMetrics.marketRisk}/100</span>
                  </div>
                  <Progress value={riskMetrics.marketRisk} className="h-2" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Operational Risk</span>
                    <span className="text-sm text-muted-foreground">{riskMetrics.operationalRisk}/100</span>
                  </div>
                  <Progress value={riskMetrics.operationalRisk} className="h-2" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Liquidity Risk</span>
                    <span className="text-sm text-muted-foreground">{riskMetrics.liquidityRisk}/100</span>
                  </div>
                  <Progress value={riskMetrics.liquidityRisk} className="h-2" />
                </div>
                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold">Overall Risk Score</span>
                    <span className="text-lg font-bold text-green-600">{riskMetrics.overallRiskScore}/100</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Fraud Detection Tab */}
        <TabsContent value="fraud" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Fraud Detection Trends</CardTitle>
                <CardDescription>Suspicious transactions detected and blocked (Last 4 weeks)</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={fraudTrendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="suspicious" fill="#f59e0b" name="Suspicious" />
                    <Bar dataKey="confirmed" fill="#ef4444" name="Confirmed Fraud" />
                    <Bar dataKey="blocked" fill="#10b981" name="Successfully Blocked" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Fraud Type Distribution</CardTitle>
                <CardDescription>Breakdown of fraud incidents by type (This month)</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={fraudTypeData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {fraudTypeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Transactions Scanned</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{fraudMetrics.transactionsScanned.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground mt-1">This month</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Confirmed Fraud Cases</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">{fraudMetrics.confirmedFraud}</div>
                <p className="text-xs text-muted-foreground mt-1">{fraudMetrics.blockingRate}% blocked before loss</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">False Positive Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{((fraudMetrics.falsePositives / fraudMetrics.suspiciousTransactions) * 100).toFixed(1)}%</div>
                <p className="text-xs text-muted-foreground mt-1">{fraudMetrics.falsePositives} false alerts</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* DORA Compliance Tab */}
        <TabsContent value="dora" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>DORA Compliance Requirements</CardTitle>
              <CardDescription>Digital Operational Resilience Act (EU) - Compliance Status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {doraRequirementsData.map((req, index) => (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{req.requirement}</span>
                        {req.status === 'on-track' ? (
                          <CheckCircle2 className="h-4 w-4 text-green-500" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-amber-500" />
                        )}
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {req.score}% / {req.target}% target
                      </span>
                    </div>
                    <Progress value={req.score} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Key DORA Metrics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm">ICT Risk Management</span>
                    <span className="text-sm font-semibold">{doraMetrics.ictRiskManagement}%</span>
                  </div>
                  <Progress value={doraMetrics.ictRiskManagement} className="h-2" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm">Incident Reporting</span>
                    <span className="text-sm font-semibold">{doraMetrics.incidentReporting}%</span>
                  </div>
                  <Progress value={doraMetrics.incidentReporting} className="h-2" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm">Digital Resilience Testing</span>
                    <span className="text-sm font-semibold">{doraMetrics.digitalResilienceTesting}%</span>
                  </div>
                  <Progress value={doraMetrics.digitalResilienceTesting} className="h-2" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm">Third-Party Risk Management</span>
                    <span className="text-sm font-semibold">{doraMetrics.thirdPartyRisk}%</span>
                  </div>
                  <Progress value={doraMetrics.thirdPartyRisk} className="h-2" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm">Information Sharing</span>
                    <span className="text-sm font-semibold">{doraMetrics.informationSharing}%</span>
                  </div>
                  <Progress value={doraMetrics.informationSharing} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Compliance Timeline</CardTitle>
                <CardDescription>DORA compliance deadline: January 17, 2025</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-green-900 dark:text-green-100">Overall Progress</span>
                      <span className="text-2xl font-bold text-green-600">{doraMetrics.overallCompliance}%</span>
                    </div>
                    <Progress value={doraMetrics.overallCompliance} className="h-3" />
                    <p className="text-xs text-green-700 dark:text-green-300 mt-2">
                      On track for full compliance by deadline
                    </p>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between p-2 bg-muted rounded">
                      <span>Areas at target (≥90%)</span>
                      <span className="font-semibold">3 of 5</span>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-muted rounded">
                      <span>Areas requiring attention</span>
                      <span className="font-semibold text-amber-600">2 of 5</span>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-muted rounded">
                      <span>Critical gaps</span>
                      <span className="font-semibold text-green-600">0</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Operational Resilience Tab */}
        <TabsContent value="resilience" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Incident Trends by Severity</CardTitle>
                <CardDescription>Incidents tracked over last 5 months</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={incidentData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Area type="monotone" dataKey="critical" stackId="1" stroke="#ef4444" fill="#ef4444" name="Critical" />
                    <Area type="monotone" dataKey="high" stackId="1" stroke="#f59e0b" fill="#f59e0b" name="High" />
                    <Area type="monotone" dataKey="medium" stackId="1" stroke="#eab308" fill="#eab308" name="Medium" />
                    <Area type="monotone" dataKey="low" stackId="1" stroke="#10b981" fill="#10b981" name="Low" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Resilience Metrics</CardTitle>
                <CardDescription>Operational performance indicators</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm">System Availability</span>
                    <span className="text-lg font-bold text-green-600">{resilienceMetrics.systemAvailability}%</span>
                  </div>
                  <Progress value={resilienceMetrics.systemAvailability} className="h-2" />
                  <p className="text-xs text-muted-foreground mt-1">Target: 99.95%</p>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm">Recovery Capability</span>
                    <span className="text-lg font-bold text-green-600">{resilienceMetrics.recoveryCapability}%</span>
                  </div>
                  <Progress value={resilienceMetrics.recoveryCapability} className="h-2" />
                  <p className="text-xs text-muted-foreground mt-1">RTO/RPO compliance</p>
                </div>
                <div className="pt-4 border-t space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Mean Time to Repair (MTTR)</span>
                    <span className="text-sm font-semibold">{resilienceMetrics.mttr} min</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Incidents This Month</span>
                    <span className="text-sm font-semibold">{resilienceMetrics.incidentsThisMonth}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Critical Services Operational</span>
                    <span className="text-sm font-semibold">
                      {resilienceMetrics.criticalServicesOperational}/{resilienceMetrics.totalCriticalServices}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Critical Incidents</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1</div>
                <p className="text-xs text-muted-foreground mt-1">This month</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">High Priority</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">2</div>
                <p className="text-xs text-muted-foreground mt-1">This month</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Medium Priority</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">9</div>
                <p className="text-xs text-muted-foreground mt-1">This month</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Low Priority</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">26</div>
                <p className="text-xs text-muted-foreground mt-1">This month</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default FinancialServicesDashboard;
