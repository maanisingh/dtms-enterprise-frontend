import { useState, useEffect } from 'react'
import { Card } from '../ui/card'
import { Button } from '../ui/button'
import { Badge } from '../ui/badge'
import { Checkbox } from '../ui/checkbox'
import { FolderOpen, Star, StarOff, Trash2, Calendar, Upload, Loader2, GitCompare } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

interface Scenario {
  id: string
  user_id: string
  industry: string
  name: string
  description: string | null
  parameters: Record<string, any>
  results: Record<string, any> | null
  is_favorite: boolean
  created_at: string
  updated_at: string
}

interface ScenariosListProps {
  industry?: string
  refreshTrigger?: number
  onLoadScenario?: (scenario: Scenario) => void
  onCompareScenarios?: (scenarios: Scenario[]) => void
}

export function ScenariosList({ industry, refreshTrigger, onLoadScenario, onCompareScenarios }: ScenariosListProps) {
  const { session } = useAuth()
  const [scenarios, setScenarios] = useState<Scenario[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [togglingFavoriteId, setTogglingFavoriteId] = useState<string | null>(null)
  const [selectedForComparison, setSelectedForComparison] = useState<Set<string>>(new Set())

  const fetchScenarios = async () => {
    if (!session) return

    setLoading(true)
    setError(null)

    try {
      const url = industry
        ? `/api/scenarios/?industry=${industry}`
        : '/api/scenarios/'

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to fetch scenarios')
      }

      setScenarios(data.scenarios || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load scenarios')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchScenarios()
  }, [session, industry, refreshTrigger])

  const handleDelete = async (id: string, name: string) => {
    if (!session) return
    if (!confirm(`Delete scenario "${name}"?`)) return

    setDeletingId(id)
    try {
      const response = await fetch(`/api/scenarios/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.detail || 'Failed to delete scenario')
      }

      // Refresh list
      fetchScenarios()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete scenario')
    } finally {
      setDeletingId(null)
    }
  }

  const handleToggleFavorite = async (id: string) => {
    if (!session) return

    setTogglingFavoriteId(id)
    try {
      const response = await fetch(`/api/scenarios/${id}/favorite`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.detail || 'Failed to toggle favorite')
      }

      // Update local state
      setScenarios(prev => prev.map(s =>
        s.id === id ? { ...s, is_favorite: !s.is_favorite } : s
      ))
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to toggle favorite')
    } finally {
      setTogglingFavoriteId(null)
    }
  }

  const handleLoad = (scenario: Scenario) => {
    if (onLoadScenario) {
      onLoadScenario(scenario)
    }
  }

  const toggleComparisonSelect = (scenarioId: string) => {
    setSelectedForComparison(prev => {
      const newSet = new Set(prev)
      if (newSet.has(scenarioId)) {
        newSet.delete(scenarioId)
      } else {
        // Limit to 3 scenarios for comparison
        if (newSet.size >= 3) {
          alert('You can compare up to 3 scenarios at a time.')
          return prev
        }
        newSet.add(scenarioId)
      }
      return newSet
    })
  }

  const handleCompare = () => {
    if (selectedForComparison.size < 2) {
      alert('Select at least 2 scenarios to compare.')
      return
    }

    const selectedScenarios = scenarios.filter(s => selectedForComparison.has(s.id))
    if (onCompareScenarios) {
      onCompareScenarios(selectedScenarios)
    }
  }

  const clearComparison = () => {
    setSelectedForComparison(new Set())
  }

  if (loading) {
    return (
      <Card className="bg-gray-900 border-gray-800 p-6">
        <div className="text-center text-gray-400">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-500 border-r-transparent"></div>
          <p className="mt-2">Loading scenarios...</p>
        </div>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="bg-gray-900 border-gray-800 p-6">
        <p className="text-center text-red-400">{error}</p>
      </Card>
    )
  }

  if (scenarios.length === 0) {
    return (
      <Card className="bg-gray-900 border-gray-800 p-6">
        <div className="text-center text-gray-400">
          <FolderOpen className="h-12 w-12 mx-auto mb-3 text-gray-600" />
          <p>No saved scenarios yet</p>
          <p className="text-sm mt-1">Save a scenario to load it later</p>
        </div>
      </Card>
    )
  }

  // Sort: favorites first, then by created date
  const sortedScenarios = [...scenarios].sort((a, b) => {
    if (a.is_favorite && !b.is_favorite) return -1
    if (!a.is_favorite && b.is_favorite) return 1
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  })

  return (
    <Card className="bg-gray-900 border-gray-800 p-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-semibold text-white">Saved Scenarios</h3>
            <span className="text-sm text-gray-400">{scenarios.length} scenarios</span>
            {selectedForComparison.size > 0 && (
              <Badge variant="outline" className="bg-purple-600/20 text-purple-400 border-purple-600">
                {selectedForComparison.size} selected
              </Badge>
            )}
          </div>
          <div className="flex gap-2">
            {selectedForComparison.size > 0 && (
              <Button
                onClick={clearComparison}
                variant="outline"
                size="sm"
                className="border-gray-700 hover:bg-gray-800"
              >
                Clear
              </Button>
            )}
            {onCompareScenarios && (
              <Button
                onClick={handleCompare}
                disabled={selectedForComparison.size < 2}
                size="sm"
                className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <GitCompare className="h-4 w-4 mr-2" />
                Compare ({selectedForComparison.size})
              </Button>
            )}
          </div>
        </div>

        {selectedForComparison.size > 0 && (
          <div className="p-3 bg-purple-500/10 border border-purple-500/30 rounded-md text-sm text-gray-300">
            💡 Select 2-3 scenarios to compare their parameters and results side-by-side. Click Compare to view the comparison.
          </div>
        )}

        <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
          {sortedScenarios.map((scenario) => {
            const isSelected = selectedForComparison.has(scenario.id)
            return (
              <div
                key={scenario.id}
                className={`p-4 bg-gray-800/50 rounded-lg hover:bg-gray-800 transition-colors ${
                  isSelected ? 'ring-2 ring-purple-500/50' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  {onCompareScenarios && (
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => toggleComparisonSelect(scenario.id)}
                      className="mt-1"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-white font-medium truncate">{scenario.name}</h4>
                      {scenario.is_favorite && (
                        <Star className="h-4 w-4 text-yellow-400 fill-yellow-400 flex-shrink-0" />
                      )}
                    </div>

                  {scenario.description && (
                    <p className="text-sm text-gray-400 mb-2 line-clamp-2">
                      {scenario.description}
                    </p>
                  )}

                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span className="px-2 py-0.5 bg-gray-700 rounded capitalize">
                      {scenario.industry}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(scenario.created_at).toLocaleDateString()}
                    </span>
                    <span>
                      {Object.keys(scenario.parameters).length} params
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Button
                    size="sm"
                    onClick={() => handleLoad(scenario)}
                    className="bg-blue-600 hover:bg-blue-700 whitespace-nowrap"
                  >
                    <Upload className="h-3 w-3 mr-1" />
                    Load
                  </Button>

                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleToggleFavorite(scenario.id)}
                      disabled={togglingFavoriteId === scenario.id}
                      className="border-gray-700 hover:bg-gray-700 p-2"
                      title={scenario.is_favorite ? "Remove from favorites" : "Add to favorites"}
                    >
                      {togglingFavoriteId === scenario.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : scenario.is_favorite ? (
                        <StarOff className="h-3 w-3" />
                      ) : (
                        <Star className="h-3 w-3" />
                      )}
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(scenario.id, scenario.name)}
                      disabled={deletingId === scenario.id}
                      className="border-red-500/50 text-red-400 hover:bg-red-500/10 p-2"
                      title="Delete scenario"
                    >
                      {deletingId === scenario.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Trash2 className="h-3 w-3" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
            )
          })}
        </div>
      </div>
    </Card>
  )
}
