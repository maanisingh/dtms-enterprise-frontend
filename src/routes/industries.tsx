import { createFileRoute, Outlet } from '@tanstack/react-router'

// Parent layout for all industry routes
function IndustriesLayout() {
  return <Outlet />
}

export const Route = createFileRoute('/industries')({
  component: IndustriesLayout,
})
