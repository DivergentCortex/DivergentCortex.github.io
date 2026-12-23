import type { DehydratedState } from '@tanstack/react-query'
import { Runtime } from '@/core/runtime/Runtime'

export function App({ dehydratedState }: { dehydratedState?: DehydratedState | null }) {
  return <Runtime dehydratedState={dehydratedState} />
}
