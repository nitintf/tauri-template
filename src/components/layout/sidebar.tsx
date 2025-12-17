import { Link, useLocation } from '@tanstack/react-router'
import { Bell, Home } from 'lucide-react'

import { cn } from '@/lib/utils'

interface SidebarProps {
  isOpen: boolean
}

export function Sidebar({ isOpen }: SidebarProps) {
  const location = useLocation()

  const navItems = [
    {
      title: 'Home',
      href: '/',
      icon: Home,
    },
    {
      title: 'Notifications',
      href: '/notifications',
      icon: Bell,
    },
  ]

  return (
    <aside
      className={cn(
        'flex h-full w-64 flex-col border-r border-border bg-sidebar transition-all duration-300 ease-in-out shrink-0',
        !isOpen && 'hidden'
      )}
    >
      <nav className="flex flex-1 flex-col gap-1 p-4">
        {navItems.map(item => {
          const Icon = item.icon
          const isActive = location.pathname === item.href

          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground'
              )}
            >
              <Icon className="size-4" />
              <span>{item.title}</span>
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
