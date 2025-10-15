import { createFileRoute } from '@tanstack/react-router'
import MissionControl from '@/components/mission-control/MissionControl'

export const Route = createFileRoute('/')({
  component: MissionControl,
})
