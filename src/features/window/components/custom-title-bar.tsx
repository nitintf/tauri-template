import { Window, getCurrentWindow } from '@tauri-apps/api/window'
import { Maximize2, Minimize2, Minus, Settings, X } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useIsLinux, useIsMac } from '@/hooks/use-platform'
import { useUIStore } from '@/stores/ui-store'

interface CustomTitleBarProps {
  title?: string
}

const CustomTitleBar = ({ title }: CustomTitleBarProps = {}) => {
  const [isMaximized, setIsMaximized] = useState(false)
  const [currentWindow, setCurrentWindow] = useState<Window | null>(null)

  const isMacOS = useIsMac()
  const isLinux = useIsLinux()
  const { openSettingsDialog } = useUIStore()

  useEffect(() => {
    const initWindow = async () => {
      const window = getCurrentWindow()
      setCurrentWindow(window)

      try {
        const maximized = await window.isMaximized()
        setIsMaximized(maximized ?? false)
      } catch (error) {
        console.error('Error checking maximized state:', error)
      }
    }

    initWindow()
  }, [])

  const handleMinimize = async () => {
    try {
      await currentWindow?.minimize()
    } catch (error) {
      console.error('Error minimizing window:', error)
    }
  }

  const handleToggleMaximize = async () => {
    try {
      await currentWindow?.toggleMaximize()
      const maximized = await currentWindow?.isMaximized()
      setIsMaximized(maximized ?? false)
    } catch (error) {
      console.error('Error toggling maximize:', error)
    }
  }

  const handleClose = async () => {
    try {
      await currentWindow?.close()
    } catch (error) {
      console.error('Error closing window:', error)
    }
  }

  // Full mode with custom controls
  if (isMacOS) {
    return (
      <div className="relative z-50 flex h-11 select-none items-center justify-between bg-background">
        {/* macOS traffic light buttons space - native controls will appear here */}
        <div
          data-tauri-drag-region
          className="flex h-full flex-1 items-center pl-20"
        >
          {title && (
            <span className="text-sm font-medium text-foreground">{title}</span>
          )}
        </div>

        {/* Settings button - not part of drag region */}
        <div className="flex h-full items-center px-3.5 py-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={openSettingsDialog}>
                <Settings className="text-foreground" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Settings</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    )
  }

  // Windows/Linux full title bar
  return (
    <div className="z-50 flex h-7 select-none items-center justify-between border-b border-border bg-background">
      {/* Left side - Settings - not part of drag region */}
      <div className="pl-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={openSettingsDialog}
              className="flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-accent"
            >
              <Settings className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Settings</p>
          </TooltipContent>
        </Tooltip>
      </div>

      {/* Center drag region */}
      <div data-tauri-drag-region className="flex-1 h-full" />

      {/* Right side - Sidebar toggle and Window controls - not part of drag region */}
      <div className="z-20 flex items-center gap-0.5">
        {/* Window controls - only show on Linux */}
        {isLinux && (
          <div className="flex items-center">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={handleMinimize}
                  className="flex h-7 w-10 items-center justify-center transition-colors hover:bg-accent"
                >
                  <Minus className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Minimize</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={handleToggleMaximize}
                  className="flex h-7 w-10 items-center justify-center transition-colors hover:bg-accent"
                >
                  {isMaximized ? (
                    <Minimize2 className="h-3.5 w-3.5 text-muted-foreground" />
                  ) : (
                    <Maximize2 className="h-3.5 w-3.5 text-muted-foreground" />
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{isMaximized ? 'Restore' : 'Maximize'}</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={handleClose}
                  className="group flex h-7 w-10 items-center justify-center transition-colors hover:bg-destructive"
                >
                  <X className="h-3.5 w-3.5 text-muted-foreground group-hover:text-destructive-foreground" />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Close</p>
              </TooltipContent>
            </Tooltip>
          </div>
        )}
      </div>
    </div>
  )
}

export default CustomTitleBar
