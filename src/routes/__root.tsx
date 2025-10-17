import { createRootRoute, Outlet } from '@tanstack/react-router'
import { Toaster } from '@/components/ui/sonner'
import { SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/layout/AppSidebar'
import { AuthProvider } from '@/contexts/AuthContext'

export const Route = createRootRoute({
  component: () => (
    <AuthProvider>
      <SidebarProvider defaultOpen={true}>
        <div className="flex min-h-screen w-full bg-slate-950">
          <AppSidebar />
          <main className="flex-1">
            <Outlet />
          </main>
        </div>
        <Toaster />
      </SidebarProvider>
    </AuthProvider>
  ),
})
