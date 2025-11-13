import { useEffect } from 'react'
import { useSetAtom } from 'jotai'
import { chatMessagesAtom } from '../store/atoms'
import { mockChatMessages } from '../data/mockData'

/**
 * Legacy mock data initialization
 * Note: Products and variants are now loaded via useInitializeLocationData
 */
export function useInitializeMockData() {
  const setChatMessages = useSetAtom(chatMessagesAtom)

  useEffect(() => {
    setChatMessages(mockChatMessages)
  }, [setChatMessages])
}

