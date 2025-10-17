/**
 * AI-Powered Insights Panel
 *
 * Uses local Mistral:7b model via Ollama to analyze live energy data
 * and provide actionable recommendations for grid optimization
 */

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Brain, Sparkles, TrendingDown, DollarSign, Lightbulb, RefreshCw, AlertCircle } from 'lucide-react';

interface AIRecommendation {
  priority: number;
  action: string;
  rationale: string;
  carbon_impact: number;
  cost_impact: number;
  complexity: 'Low' | 'Medium' | 'High';
  confidence: number;
}

interface AIInsights {
  assessment: string;
  recommendations: AIRecommendation[];
  timestamp: string;
  model: string;
  grid_snapshot: {
    carbon_intensity: number;
    renewable_pct: number;
    demand_mw: number;
  };
}

export function AIInsightsPanel() {
  const [insights, setInsights] = useState<AIInsights | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAIInsights = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/api/energy/ai-insights');

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `API returned ${response.status}`);
      }

      const data = await response.json();
      setInsights(data);
    } catch (err) {
      console.error('Error fetching AI insights:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch AI insights');
    } finally {
      setLoading(false);
    }
  };

  const getComplexityColor = (complexity: string) => {
    const colors: Record<string, string> = {
      'Low': 'bg-green-100 text-green-800 border-green-300',
      'Medium': 'bg-yellow-100 text-yellow-800 border-yellow-300',
      'High': 'bg-red-100 text-red-800 border-red-300',
    };
    return colors[complexity] || 'bg-gray-100 text-gray-800';
  };

  return (
    <Card className="bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-6 w-6 text-purple-600" />
              AI-Powered Grid Optimization
              <Badge variant="outline" className="ml-2 bg-purple-100 text-purple-700 border-purple-300">
                <Sparkles className="h-3 w-3 mr-1" />
                Mistral 7B
              </Badge>
            </CardTitle>
            <CardDescription className="mt-2">
              Real-time analysis and recommendations using local AI model
            </CardDescription>
          </div>
          <Button
            onClick={fetchAIInsights}
            disabled={loading}
            variant="default"
            className="bg-purple-600 hover:bg-purple-700"
          >
            {loading ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Brain className="h-4 w-4 mr-2" />
                Get AI Insights
              </>
            )}
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg mb-4">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
              <div>
                <p className="font-medium text-red-900">Failed to generate insights</p>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {!insights && !loading && !error && (
          <div className="text-center py-12">
            <Brain className="h-16 w-16 mx-auto text-purple-300 mb-4" />
            <p className="text-lg font-medium text-gray-700 mb-2">
              AI insights not yet generated
            </p>
            <p className="text-sm text-gray-500 mb-6">
              Click "Get AI Insights" to analyze current grid state and receive optimization recommendations
            </p>
          </div>
        )}

        {loading && (
          <div className="text-center py-12">
            <Brain className="h-16 w-16 mx-auto text-purple-400 mb-4 animate-pulse" />
            <p className="text-lg font-medium text-gray-700 mb-2">
              AI analyzing grid conditions...
            </p>
            <p className="text-sm text-gray-500">
              This may take 15-20 seconds as the model processes live data
            </p>
          </div>
        )}

        {insights && !loading && (
          <div className="space-y-6">
            {/* Grid Snapshot */}
            <div className="grid grid-cols-3 gap-4 p-4 bg-white rounded-lg border border-gray-200">
              <div>
                <p className="text-xs text-gray-500 uppercase mb-1">Carbon Intensity</p>
                <p className="text-2xl font-bold text-gray-900">
                  {insights.grid_snapshot.carbon_intensity}
                  <span className="text-sm font-normal text-gray-500 ml-1">gCO2/kWh</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase mb-1">Renewable %</p>
                <p className="text-2xl font-bold text-green-600">
                  {insights.grid_snapshot.renewable_pct.toFixed(1)}%
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase mb-1">Demand</p>
                <p className="text-2xl font-bold text-blue-600">
                  {insights.grid_snapshot.demand_mw.toLocaleString()}
                  <span className="text-sm font-normal text-gray-500 ml-1">MW</span>
                </p>
              </div>
            </div>

            {/* AI Assessment */}
            <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
              <div className="flex items-start gap-2">
                <Lightbulb className="h-5 w-5 text-purple-600 mt-0.5" />
                <div>
                  <p className="font-medium text-purple-900 mb-1">Assessment</p>
                  <p className="text-sm text-purple-800">{insights.assessment}</p>
                </div>
              </div>
            </div>

            {/* Recommendations */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-purple-600" />
                Recommended Actions
              </h3>

              {insights.recommendations.map((rec) => (
                <Card key={rec.priority} className="border-2 hover:border-purple-300 transition-colors">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <Badge variant="outline" className="bg-purple-100 text-purple-700 border-purple-300">
                          Priority {rec.priority}
                        </Badge>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900 mb-2">{rec.action}</p>
                          <p className="text-sm text-gray-600">{rec.rationale}</p>
                        </div>
                      </div>
                      <Badge className={getComplexityColor(rec.complexity)}>
                        {rec.complexity}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="flex items-center gap-2">
                        <TrendingDown className="h-4 w-4 text-green-600" />
                        <div>
                          <p className="text-xs text-gray-500">Carbon Impact</p>
                          <p className="text-sm font-semibold text-green-600">
                            {rec.carbon_impact} gCO2/kWh
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-blue-600" />
                        <div>
                          <p className="text-xs text-gray-500">Cost Impact</p>
                          <p className={`text-sm font-semibold ${rec.cost_impact < 0 ? 'text-green-600' : 'text-orange-600'}`}>
                            £{Math.abs(rec.cost_impact).toLocaleString()}k/day {rec.cost_impact < 0 ? 'savings' : 'cost'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Brain className="h-4 w-4 text-purple-600" />
                        <div>
                          <p className="text-xs text-gray-500">Confidence</p>
                          <p className="text-sm font-semibold text-purple-600">
                            {rec.confidence}%
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Metadata */}
            <div className="flex items-center justify-between text-xs text-gray-500 pt-4 border-t">
              <span>Analyzed at: {new Date(insights.timestamp).toLocaleString()}</span>
              <span>Model: {insights.model}</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
