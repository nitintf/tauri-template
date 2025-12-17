import { ReactNode } from 'react'

import { GlobalDialogs } from '@/components/global-dialogs'
import { Sidebar } from '@/components/layout/sidebar'
import CustomTitleBar from '@/features/window/components/custom-title-bar'
import { useUIStore } from '@/stores/ui-store'

interface MainLayoutProps {
  children: ReactNode
  title?: string
}

export function MainLayout({ children, title }: MainLayoutProps) {
  const { isSidebarOpen } = useUIStore()

  return (
    <div className="flex h-screen w-screen flex-col bg-background text-foreground">
      <CustomTitleBar title={title} />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar isOpen={isSidebarOpen} />
        <main className="flex-1 overflow-auto overscroll-none">{children}</main>
      </div>

      <GlobalDialogs />
    </div>
  )
}
