import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
import { Label } from '../ui/label'
import { Slider } from '../ui/slider'

interface Parameter {
  id: string
  name: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  description?: string
  category?: string
}

interface SimulationControlsProps {
  parameters: Parameter[]
  onParameterChange: (parameterId: string, value: number) => void
  groupByCategory?: boolean
}

const SimulationControls: React.FC<SimulationControlsProps> = ({
  parameters,
  onParameterChange,
  groupByCategory = false
}) => {
  const groupedParams = groupByCategory
    ? parameters.reduce((acc, param) => {
        const category = param.category || 'General'
        if (!acc[category]) acc[category] = []
        acc[category].push(param)
        return acc
      }, {} as Record<string, Parameter[]>)
    : { 'Parameters': parameters }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Simulation Parameters</CardTitle>
        <CardDescription>Adjust parameters to simulate different scenarios</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {Object.entries(groupedParams).map(([category, params]) => (
          <div key={category} className="space-y-4">
            {groupByCategory && (
              <h3 className="text-sm font-semibold text-muted-foreground">{category}</h3>
            )}
            {params.map((param) => (
              <div key={param.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor={param.id}>
                    {param.name}
                    {param.description && (
                      <span className="text-xs text-muted-foreground ml-2">
                        {param.description}
                      </span>
                    )}
                  </Label>
                  <span className="text-sm font-medium">
                    {param.value.toFixed(param.step && param.step < 1 ? 1 : 0)}{param.unit || ''}
                  </span>
                </div>
                <Slider
                  id={param.id}
                  value={[param.value]}
                  onValueChange={([value]) => onParameterChange(param.id, value)}
                  min={param.min}
                  max={param.max}
                  step={param.step || 1}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{param.min}{param.unit || ''}</span>
                  <span>{param.max}{param.unit || ''}</span>
                </div>
              </div>
            ))}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

export default SimulationControls
