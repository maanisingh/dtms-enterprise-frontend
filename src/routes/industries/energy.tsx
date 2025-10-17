import { createFileRoute } from '@tanstack/react-router'
import EnergySimulator from '@/components/industries/EnergySimulator'

export const Route = createFileRoute('/industries/energy')({
  component: EnergySimulator,
})
