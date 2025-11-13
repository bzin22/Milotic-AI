import { useAtom } from 'jotai'
import { chatMessagesAtom, isChatOpenAtom } from '../store/atoms'
import type { ChatMessage } from '../types/dashboard'

const mockResponses: Record<string, string> = {
  'generate': 'I can help generate ad variants! Which product would you like to create variants for? You can provide a product name or ID.',
  'variant': 'I can help you manage ad variants. You can create, approve, reject, or make variants live. What would you like to do?',
  'upload': 'You can upload product images from the Asset Library page, or drag and drop them directly. Would you like me to guide you?',
  'image': 'To upload an image, go to the Asset Library and click the upload button, or drag and drop files directly onto the page.',
  'live': 'The current live ad is performing well with strong engagement. Would you like to see detailed metrics or override it with a different ad?',
  'current': 'Right now, your signage is showing context-aware content based on weather, time, and audience. Want to see the details?',
  'analytics': 'Your ads are performing great! Strong conversion rates during peak hours. Would you like me to show specific metrics?',
  'performance': 'Performance is looking good across the board. Your top ads have excellent engagement. Should I pull up the analytics dashboard?',
  'help': 'I can assist with:\n• Generating AI ad variants\n• Managing product uploads\n• Checking live ad performance\n• Viewing analytics\n• Approving or rejecting variants\n\nWhat would you like help with?',
  'how': 'I can help explain how things work! What specifically would you like to know about?',
  'what': 'I can provide information about your ads, products, and performance. What would you like to know?',
  'approve': 'To approve an ad variant, go to the Variants page and click the checkmark button on the ad you want to approve.',
  'reject': 'To reject an ad variant, go to the Variants page and click the X button on the ad you want to reject.',
  'delete': 'You can delete products or ad variants from their respective pages. Just click the trash icon and confirm.',
  'weather': 'Your signage automatically adjusts based on current weather conditions. Ads are triggered by weather, temperature, time of day, and audience type.',
  'trigger': 'Ad triggers are conditions that determine when an ad should display. They include weather, temperature, time of day, audience, and events.',
  'default': 'I\'m here to help you manage your Reframe! You can ask me about generating variants, uploading products, checking performance, or managing your ads. What can I help you with?',
}

function getMockResponse(message: string): string {
  const lowerMessage = message.toLowerCase()
  
  for (const key in mockResponses) {
    if (lowerMessage.includes(key)) {
      return mockResponses[key]
    }
  }
  
  return mockResponses.default
}

export function useChat() {
  const [messages, setMessages] = useAtom(chatMessagesAtom)
  const [isOpen, setIsOpen] = useAtom(isChatOpenAtom)

  const sendMessage = async (content: string): Promise<void> => {
    // Add user message
    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date(),
    }
    
    setMessages((prev) => [...prev, userMessage])

    // Simulate AI thinking delay
    await new Promise((resolve) => setTimeout(resolve, 500))

    // Add AI response
    const aiResponse: ChatMessage = {
      id: `msg-${Date.now()}-ai`,
      role: 'assistant',
      content: getMockResponse(content),
      timestamp: new Date(),
    }
    
    setMessages((prev) => [...prev, aiResponse])
  }

  const clearMessages = () => {
    setMessages([{
      id: 'msg-welcome',
      role: 'assistant',
      content: 'Hey! I can help you manage your ads, upload products, and check performance. What would you like to do?',
      timestamp: new Date(),
    }])
  }

  const openChat = () => {
    setIsOpen(true)
  }

  const closeChat = () => {
    setIsOpen(false)
  }

  const toggleChat = () => {
    setIsOpen((prev) => !prev)
  }

  const sendQuickAction = async (action: string) => {
    await sendMessage(action)
  }

  return {
    messages,
    isOpen,
    sendMessage,
    clearMessages,
    openChat,
    closeChat,
    toggleChat,
    sendQuickAction,
  }
}

