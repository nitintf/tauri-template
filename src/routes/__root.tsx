import { Outlet, createRootRouteWithContext } from '@tanstack/react-router'
import * as React from 'react'
import { Toaster } from 'sonner'

import { MainLayout } from '@/components/layout/main-layout'
import { ThemeProvider } from '@/providers/theme-provider'

import type { QueryClient } from '@tanstack/react-query'

interface RootContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RootContext>()({
  component: RootComponent,
})

async function setupAppWindow() {
  const appWindow = (await import('@tauri-apps/api/window')).getCurrentWindow()
  appWindow.show()
}

function RootComponent() {
  React.useEffect(() => {
    setTimeout(() => {
      setupAppWindow()
    }, 300)
  }, [])

  return (
    <ThemeProvider>
      <MainLayout>
        <Outlet />
      </MainLayout>
      <Toaster position="top-right" />
    </ThemeProvider>
  )
}
