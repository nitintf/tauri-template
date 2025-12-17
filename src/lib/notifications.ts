import { invoke } from '@tauri-apps/api/core'
import { toast } from 'sonner'

export type NotificationType = 'success' | 'error' | 'info' | 'warning'

export interface NotificationOptions {
  title: string
  description?: string
  type?: NotificationType
  duration?: number
  native?: boolean
}

/**
 * Unified notification system
 * Uses Sonner by default, or native notifications when native = true
 *
 * @example
 * // Use Sonner (default)
 * await notify({ title: 'Success!', description: 'Operation completed', type: 'success' })
 *
 * @example
 * // Use native notification
 * await notify({ title: 'New Message', description: 'You have a new message', native: true })
 *
 * @example
 * // Using convenience methods
 * notifications.success('Saved!', 'Your changes have been saved')
 * notifications.error('Error!', 'Something went wrong', { native: true })
 */
export async function notify(options: NotificationOptions): Promise<void> {
  const {
    title,
    description,
    type = 'info',
    duration = 4000,
    native = false,
  } = options

  if (native) {
    // Use native Tauri notifications
    try {
      await invoke('show_notification', {
        title,
        body: description || '',
      })
    } catch (error) {
      console.error('Failed to show native notification:', error)
      // Fallback to Sonner if native fails
      showSonnerNotification(title, description, type, duration)
    }
  } else {
    // Use Sonner (default)
    showSonnerNotification(title, description, type, duration)
  }
}

function showSonnerNotification(
  title: string,
  description: string | undefined,
  type: NotificationType,
  duration: number
): void {
  const message = description ? `${title}\n${description}` : title

  switch (type) {
    case 'success':
      toast.success(message, { duration })
      break
    case 'error':
      toast.error(message, { duration })
      break
    case 'warning':
      toast.warning(message, { duration })
      break
    case 'info':
    default:
      toast.info(message, { duration })
      break
  }
}

/**
 * Convenience functions for different notification types
 */
export const notifications = {
  success: (
    title: string,
    description?: string,
    options?: Omit<NotificationOptions, 'title' | 'description' | 'type'>
  ) => notify({ title, description, type: 'success', ...options }),

  error: (
    title: string,
    description?: string,
    options?: Omit<NotificationOptions, 'title' | 'description' | 'type'>
  ) => notify({ title, description, type: 'error', ...options }),

  warning: (
    title: string,
    description?: string,
    options?: Omit<NotificationOptions, 'title' | 'description' | 'type'>
  ) => notify({ title, description, type: 'warning', ...options }),

  info: (
    title: string,
    description?: string,
    options?: Omit<NotificationOptions, 'title' | 'description' | 'type'>
  ) => notify({ title, description, type: 'info', ...options }),
}
