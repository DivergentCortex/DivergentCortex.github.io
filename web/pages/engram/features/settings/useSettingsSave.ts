import { useMutation, useQueryClient } from '@tanstack/react-query'
import { request } from '../library/api'
import { SETTINGS_KEY, type SettingsPatch, type SettingsResponse } from './api'

const SAVE_TIMEOUT_MS = 120_000

export function useSettingsSave(onSaved: () => void) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (patch: SettingsPatch) =>
      request<SettingsResponse>('/api/settings', AbortSignal.timeout(SAVE_TIMEOUT_MS), patch, 'PUT'),
    onSuccess: settings => {
      client.setQueryData(SETTINGS_KEY, settings)
      onSaved()
    },
  })
}

export type SettingsSave = ReturnType<typeof useSettingsSave>
