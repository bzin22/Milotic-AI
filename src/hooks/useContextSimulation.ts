import { useEffect } from 'react'
import { useSetAtom, useAtomValue } from 'jotai'
import { currentContextAtom } from '../store/atoms'
import { startContextSimulation, getInitialContext } from '../utils/contextSimulator'

/**
 * Hook to start and manage real-time context simulation
 * Updates the context atom periodically with simulated changes
 */
export function useContextSimulation(enabled: boolean = true, intervalMs: number = 60000) {
  const setContext = useSetAtom(currentContextAtom)
  const currentContext = useAtomValue(currentContextAtom)

  useEffect(() => {
    if (!enabled) return

    // Start the context simulation
    const stopSimulation = startContextSimulation(
      (updatedContext) => {
        setContext(updatedContext)
      },
      currentContext,
      intervalMs
    )

    // Cleanup on unmount
    return stopSimulation
  }, [enabled, intervalMs, currentContext, setContext])
}

/**
 * Hook to initialize context with realistic values based on actual time
 */
export function useInitializeContext() {
  const setContext = useSetAtom(currentContextAtom)

  useEffect(() => {
    const initialContext = getInitialContext('Broadway & 16th')
    setContext(initialContext)
  }, [setContext])
}

