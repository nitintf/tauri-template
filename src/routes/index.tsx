import { createFileRoute } from '@tanstack/react-router'
import { CheckCircle2, XCircle, AlertTriangle, Info, Bell } from 'lucide-react'
import * as React from 'react'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { notifications } from '@/lib/notifications'

export const Route = createFileRoute('/')({
  component: HomeComponent,
})

function HomeComponent() {
  const [useNative, setUseNative] = React.useState(false)

  const handleNotification = (
    type: 'success' | 'error' | 'warning' | 'info',
    title: string,
    description: string
  ) => {
    notifications[type](title, description, { native: useNative })
  }

  return (
    <div className="flex min-h-full flex-col items-center justify-center p-8">
      <div className="w-full max-w-4xl space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-5xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Tauri Template
          </h1>
          <p className="text-muted-foreground text-lg">
            A modern Tauri application template with React and TypeScript
          </p>
        </div>

        {/* Notification Testing Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="size-5" />
              Notification System
            </CardTitle>
            <CardDescription>
              Test the unified notification system. Toggle between Sonner toasts
              and native system notifications.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Toggle */}
            <div className="flex items-center justify-between rounded-lg border border-border bg-muted/50 p-4">
              <div className="space-y-0.5">
                <p className="text-sm font-medium">Notification Type</p>
                <p className="text-xs text-muted-foreground">
                  {useNative
                    ? 'Using native system notifications'
                    : 'Using Sonner toast notifications'}
                </p>
              </div>
              <Button
                variant={useNative ? 'default' : 'outline'}
                onClick={() => setUseNative(!useNative)}
              >
                {useNative ? 'Native' : 'Sonner'}
              </Button>
            </div>

            {/* Notification Buttons */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Button
                variant="outline"
                className="h-auto flex-col items-start gap-2 p-4"
                onClick={() =>
                  handleNotification(
                    'success',
                    'Success!',
                    'Operation completed successfully'
                  )
                }
              >
                <div className="flex w-full items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="size-4 text-green-600 dark:text-green-400" />
                    <span className="font-medium">Success</span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground text-left">
                  Show a success notification
                </p>
              </Button>

              <Button
                variant="outline"
                className="h-auto flex-col items-start gap-2 p-4"
                onClick={() =>
                  handleNotification(
                    'error',
                    'Error!',
                    'Something went wrong. Please try again.'
                  )
                }
              >
                <div className="flex w-full items-center justify-between">
                  <div className="flex items-center gap-2">
                    <XCircle className="size-4 text-red-600 dark:text-red-400" />
                    <span className="font-medium">Error</span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground text-left">
                  Show an error notification
                </p>
              </Button>

              <Button
                variant="outline"
                className="h-auto flex-col items-start gap-2 p-4"
                onClick={() =>
                  handleNotification(
                    'warning',
                    'Warning!',
                    'Please review this before proceeding.'
                  )
                }
              >
                <div className="flex w-full items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="size-4 text-yellow-600 dark:text-yellow-400" />
                    <span className="font-medium">Warning</span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground text-left">
                  Show a warning notification
                </p>
              </Button>

              <Button
                variant="outline"
                className="h-auto flex-col items-start gap-2 p-4"
                onClick={() =>
                  handleNotification(
                    'info',
                    'Information',
                    'Here is some useful information for you.'
                  )
                }
              >
                <div className="flex w-full items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Info className="size-4 text-blue-600 dark:text-blue-400" />
                    <span className="font-medium">Info</span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground text-left">
                  Show an info notification
                </p>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
