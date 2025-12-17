import { create } from 'zustand'
import { combine } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'

export const useUIStore = create(
  immer(
    combine(
      {
        isSettingsDialogOpen: false,
      },
      set => ({
        openSettingsDialog: () => {
          set(state => {
            state.isSettingsDialogOpen = true
          })
        },
        closeSettingsDialog: () => {
          set(state => {
            state.isSettingsDialogOpen = false
          })
        },
        toggleSettingsDialog: () => {
          set(state => {
            state.isSettingsDialogOpen = !state.isSettingsDialogOpen
          })
        },
      })
    )
  )
)
