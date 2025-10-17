import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Activity, TrendingUp, TrendingDown, AlertTriangle, CheckCircle2, Factory, Wrench, Truck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'

interface KPICardProps {
  title: string
  value: string | number
  change?: number
  icon: React.ReactNode
  trend?: 'up' | 'down'
  subtitle?: string
  target?: number
}

const KPICard = ({ title, value, change, icon, trend, subtitle, target }: KPICardProps) => {
  const isPositive = trend === 'up'

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className="text-muted-foreground">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {change !== undefined && (
          <div className="flex items-center gap-1 text-xs">
            {isPositive ? (
              <TrendingUp className="w-4 h-4 text-green-500" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-500" />
            )}
            <span className={isPositive ? 'text-green-500' : 'text-red-500'}>
              {change > 0 ? '+' : ''}{change}%
            </span>
            <span className="text-muted-foreground">vs last month</span>
          </div>
        )}
        {subtitle && (
          <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
        )}
        {target !== undefined && (
          <div className="mt-2">
            <div className="flex justify-between text-xs text-muted-foreground mb-1">
              <span>Target: {target}%</span>
            </div>
            <Progress value={typeof value === 'string' ? parseFloat(value) : value} className="h-2" />
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function ManufacturingDashboard() {
  // Demo data for OEE (Overall Equipment Effectiveness)
  const [oeeData] = useState([
    { time: '00:00', oee: 82, availability: 89, performance: 93, quality: 99 },
    { time: '04:00', oee: 85, availability: 91, performance: 94, quality: 99 },
    { time: '08:00', oee: 78, availability: 85, performance: 92, quality: 100 },
    { time: '12:00', oee: 88, availability: 93, performance: 95, quality: 99 },
    { time: '16:00', oee: 84, availability: 90, performance: 93, quality: 100 },
    { time: '20:00', oee: 81, availability: 88, performance: 92, quality: 100 },
  ])

  // Defect rate data
  const defectData = [
    { date: 'Week 1', defectRate: 2.8, target: 2.0 },
    { date: 'Week 2', defectRate: 2.5, target: 2.0 },
    { date: 'Week 3', defectRate: 1.9, target: 2.0 },
    { date: 'Week 4', defectRate: 1.7, target: 2.0 },
  ]

  // Equipment health scores
  const equipmentHealth = [
    { id: 'LINE-A-001', name: 'Production Line A', health: 92, status: 'healthy', nextMaintenance: '12 days' },
    { id: 'LINE-B-002', name: 'Production Line B', health: 78, status: 'warning', nextMaintenance: '3 days' },
    { id: 'LINE-C-003', name: 'Production Line C', health: 95, status: 'healthy', nextMaintenance: '18 days' },
    { id: 'PACK-001', name: 'Packaging Unit 1', health: 65, status: 'critical', nextMaintenance: 'Overdue' },
  ]

  // Supplier performance
  const supplierData = [
    { name: 'Acme Materials', onTime: 94, quality: 98, total: 45 },
    { name: 'Global Parts Inc', onTime: 88, quality: 95, total: 32 },
    { name: 'Precision Components', onTime: 76, quality: 92, total: 28 },
    { name: 'Elite Suppliers', onTime: 98, quality: 99, total: 52 },
  ]

  // Production output by product
  const productionData = [
    { product: 'Widget A', planned: 10000, actual: 10250, efficiency: 103 },
    { product: 'Widget B', planned: 8500, actual: 8100, efficiency: 95 },
    { product: 'Widget C', planned: 12000, actual: 12450, efficiency: 104 },
    { product: 'Widget D', planned: 6000, actual: 5850, efficiency: 98 },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-500 bg-green-500/10'
      case 'warning': return 'text-yellow-500 bg-yellow-500/10'
      case 'critical': return 'text-red-500 bg-red-500/10'
      default: return 'text-gray-500 bg-gray-500/10'
    }
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Manufacturing Operations</h2>
          <p className="text-muted-foreground">
            Real-time production analytics and predictive maintenance
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-green-500 border-green-500">
            <Activity className="w-3 h-3 mr-1" />
            All Systems Operational
          </Badge>
        </div>
      </div>

      {/* Key Performance Indicators */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Overall Equipment Effectiveness"
          value="84%"
          change={2.5}
          icon={<Factory className="w-4 h-4" />}
          trend="up"
          subtitle="Target: 85%"
          target={85}
        />
        <KPICard
          title="Defect Rate"
          value="1.7%"
          change={-0.8}
          icon={<AlertTriangle className="w-4 h-4" />}
          trend="up"
          subtitle="Target: <2.0%"
        />
        <KPICard
          title="Equipment Health Score"
          value="82/100"
          change={-3.2}
          icon={<Wrench className="w-4 h-4" />}
          trend="down"
          subtitle="1 unit requires attention"
        />
        <KPICard
          title="Supplier On-Time Delivery"
          value="89%"
          change={1.5}
          icon={<Truck className="w-4 h-4" />}
          trend="up"
          subtitle="Target: 95%"
        />
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="oee" className="space-y-4">
        <TabsList>
          <TabsTrigger value="oee">OEE Analysis</TabsTrigger>
          <TabsTrigger value="quality">Quality Control</TabsTrigger>
          <TabsTrigger value="maintenance">Predictive Maintenance</TabsTrigger>
          <TabsTrigger value="supply-chain">Supply Chain</TabsTrigger>
        </TabsList>

        {/* OEE Analysis Tab */}
        <TabsContent value="oee" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>OEE Trends (Last 24 Hours)</CardTitle>
                <CardDescription>
                  Tracking Availability, Performance, and Quality metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={oeeData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="oee" stroke="#10b981" strokeWidth={3} name="OEE" />
                    <Line type="monotone" dataKey="availability" stroke="#3b82f6" strokeWidth={2} name="Availability" />
                    <Line type="monotone" dataKey="performance" stroke="#f59e0b" strokeWidth={2} name="Performance" />
                    <Line type="monotone" dataKey="quality" stroke="#8b5cf6" strokeWidth={2} name="Quality" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Production Output by Product</CardTitle>
                <CardDescription>
                  Planned vs actual production for current week
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={productionData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="product" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="planned" fill="#94a3b8" name="Planned" />
                    <Bar dataKey="actual" fill="#10b981" name="Actual" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Production Efficiency Cards */}
          <div className="grid gap-4 md:grid-cols-3">
            {productionData.slice(0, 3).map((product) => (
              <Card key={product.product}>
                <CardHeader>
                  <CardTitle className="text-base">{product.product}</CardTitle>
                  <CardDescription>Current week production</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Planned:</span>
                      <span className="font-medium">{product.planned.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Actual:</span>
                      <span className="font-medium">{product.actual.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Efficiency:</span>
                      <Badge variant={product.efficiency >= 100 ? 'default' : 'secondary'}>
                        {product.efficiency}%
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Quality Control Tab */}
        <TabsContent value="quality" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Defect Rate Trend</CardTitle>
                <CardDescription>
                  Weekly defect rate vs target (last 4 weeks)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={defectData}>
                    <defs>
                      <linearGradient id="colorDefect" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorTarget" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[0, 5]} />
                    <Tooltip />
                    <Legend />
                    <Area type="monotone" dataKey="defectRate" stroke="#ef4444" fillOpacity={1} fill="url(#colorDefect)" name="Defect Rate %" />
                    <Area type="monotone" dataKey="target" stroke="#10b981" fillOpacity={1} fill="url(#colorTarget)" name="Target %" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quality Metrics Summary</CardTitle>
                <CardDescription>Current month performance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">First Pass Yield</span>
                    <span className="text-sm font-bold">96.8%</span>
                  </div>
                  <Progress value={96.8} className="h-2" />
                  <p className="text-xs text-muted-foreground mt-1">Target: 95%</p>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Customer Returns</span>
                    <span className="text-sm font-bold">0.3%</span>
                  </div>
                  <Progress value={3} className="h-2" />
                  <p className="text-xs text-muted-foreground mt-1">Target: {'<'}0.5%</p>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Quality Cost Ratio</span>
                    <span className="text-sm font-bold">1.8%</span>
                  </div>
                  <Progress value={18} className="h-2" />
                  <p className="text-xs text-muted-foreground mt-1">Target: {'<'}2.5%</p>
                </div>
                <div className="pt-4 border-t">
                  <div className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                    <span className="text-muted-foreground">All quality targets met this month</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Predictive Maintenance Tab */}
        <TabsContent value="maintenance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Equipment Health Dashboard</CardTitle>
              <CardDescription>
                ML-powered predictive maintenance and health scores
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {equipmentHealth.map((equipment) => (
                  <div key={equipment.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-full ${getStatusColor(equipment.status)}`}>
                        <Factory className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-medium">{equipment.name}</div>
                        <div className="text-sm text-muted-foreground">{equipment.id}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-8">
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground">Health Score</div>
                        <div className="text-2xl font-bold">{equipment.health}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground">Next Maintenance</div>
                        <Badge variant={equipment.status === 'critical' ? 'destructive' : 'outline'}>
                          {equipment.nextMaintenance}
                        </Badge>
                      </div>
                      <Badge
                        className={equipment.status === 'healthy' ? 'bg-green-500' :
                                   equipment.status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'}
                      >
                        {equipment.status?.toUpperCase() || 'UNKNOWN'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">MTBF (Mean Time Between Failures)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">328 hours</div>
                <p className="text-sm text-muted-foreground mt-1">+12% vs last quarter</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">MTTR (Mean Time To Repair)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">2.4 hours</div>
                <p className="text-sm text-muted-foreground mt-1">-8% vs last quarter</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Maintenance Cost Savings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">€125k</div>
                <p className="text-sm text-muted-foreground mt-1">This quarter</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Supply Chain Tab */}
        <TabsContent value="supply-chain" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Supplier Performance Dashboard</CardTitle>
              <CardDescription>
                On-time delivery and quality scores
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {supplierData.map((supplier) => (
                  <div key={supplier.name} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <div className="font-medium">{supplier.name}</div>
                        <div className="text-sm text-muted-foreground">{supplier.total} deliveries this month</div>
                      </div>
                      <Badge variant={supplier.onTime >= 95 ? 'default' : supplier.onTime >= 85 ? 'secondary' : 'destructive'}>
                        {supplier.onTime >= 95 ? 'Excellent' : supplier.onTime >= 85 ? 'Good' : 'Needs Improvement'}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm text-muted-foreground">On-Time Delivery</span>
                          <span className="text-sm font-medium">{supplier.onTime}%</span>
                        </div>
                        <Progress value={supplier.onTime} className="h-2" />
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm text-muted-foreground">Quality Score</span>
                          <span className="text-sm font-medium">{supplier.quality}%</span>
                        </div>
                        <Progress value={supplier.quality} className="h-2" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Average Lead Time</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">12.5 days</div>
                <p className="text-sm text-muted-foreground mt-1">-1.2 days vs last month</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Inventory Turnover</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">8.2x</div>
                <p className="text-sm text-muted-foreground mt-1">+0.5 vs last quarter</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Supply Chain Cost</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">€2.4M</div>
                <p className="text-sm text-muted-foreground mt-1">-3.5% vs last month</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* ROI Callout */}
      <Card className="border-green-500/50 bg-green-500/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-500" />
            Manufacturing ROI Impact
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <div className="text-sm text-muted-foreground">OEE Improvement</div>
              <div className="text-2xl font-bold text-green-500">€3.2M/year</div>
              <p className="text-xs text-muted-foreground mt-1">5-10% productivity gain</p>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Quality Cost Reduction</div>
              <div className="text-2xl font-bold text-green-500">€1.8M/year</div>
              <p className="text-xs text-muted-foreground mt-1">30-50% defect reduction</p>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Maintenance Savings</div>
              <div className="text-2xl font-bold text-green-500">€750k/year</div>
              <p className="text-xs text-muted-foreground mt-1">20-30% cost reduction</p>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium">Total Annual Benefit</div>
                <div className="text-xs text-muted-foreground">DTMS vs manual processes</div>
              </div>
              <div className="text-3xl font-bold text-green-500">€5.75M/year</div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Payback period: 2-3 months | Platform cost: €100k/year
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
