import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Textarea } from '../ui/textarea'
import { Label } from '../ui/label'
import { Save, Loader2 } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

interface SaveScenarioDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  industry: string
  parameters: Record<string, any>
  results?: Record<string, any>
  onSaveSuccess?: (scenario: any) => void
}

export function SaveScenarioDialog({
  open,
  onOpenChange,
  industry,
  parameters,
  results,
  onSaveSuccess
}: SaveScenarioDialogProps) {
  const { session } = useAuth()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSave = async () => {
    if (!session) {
      setError('Please log in to save scenarios')
      return
    }

    if (!name.trim()) {
      setError('Please enter a scenario name')
      return
    }

    if (name.length < 3) {
      setError('Scenario name must be at least 3 characters')
      return
    }

    setSaving(true)
    setError(null)

    try {
      const response = await fetch('/api/scenarios/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          industry,
          name: name.trim(),
          description: description.trim() || undefined,
          parameters,
          results
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to save scenario')
      }

      // Success
      if (onSaveSuccess) {
        onSaveSuccess(data)
      }

      // Reset form and close dialog
      setName('')
      setDescription('')
      setError(null)
      onOpenChange(false)
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to save scenario'
      setError(errorMsg)
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setName('')
    setDescription('')
    setError(null)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-gray-900 border-gray-800 text-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Save className="h-5 w-5 text-blue-400" />
            Save Scenario
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Industry Display */}
          <div>
            <Label className="text-sm text-gray-400">Industry</Label>
            <div className="mt-1 px-3 py-2 bg-gray-800 rounded-md capitalize">
              {industry}
            </div>
          </div>

          {/* Scenario Name */}
          <div>
            <Label htmlFor="scenario-name" className="text-sm text-gray-400">
              Scenario Name <span className="text-red-400">*</span>
            </Label>
            <Input
              id="scenario-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Peak Demand Winter 2025"
              className="mt-1 bg-gray-800 border-gray-700 text-white placeholder-gray-500"
              maxLength={100}
              disabled={saving}
            />
            <p className="text-xs text-gray-500 mt-1">{name.length}/100 characters</p>
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="scenario-description" className="text-sm text-gray-400">
              Description (Optional)
            </Label>
            <Textarea
              id="scenario-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add notes about this scenario..."
              className="mt-1 bg-gray-800 border-gray-700 text-white placeholder-gray-500 min-h-[80px]"
              maxLength={500}
              disabled={saving}
            />
            <p className="text-xs text-gray-500 mt-1">{description.length}/500 characters</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/50 rounded-md">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {/* Parameter Count Info */}
          <div className="text-xs text-gray-500">
            This will save {Object.keys(parameters).length} parameter(s)
            {results && ` and results data`}
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={handleCancel}
            disabled={saving}
            className="border-gray-700 hover:bg-gray-800"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={saving || !name.trim()}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Scenario
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
