import { useState, useRef, useEffect } from 'react'
import { useAtom, useSetAtom } from 'jotai'
import { MessageCircle, X, Send, Mic, Upload, Sparkles } from 'lucide-react'
import { chatMessagesAtom, isChatOpenAtom, adVariantsAtom } from '../store/atoms'
import type { ChatMessage, Product, AdVariant } from '../types/dashboard'
import { toast } from 'sonner'
import { ProductSelectorModal } from './ProductSelectorModal'
import { VariantOptionsModal } from './VariantOptionsModal'
import { isGeminiConfigured } from '../services/geminiService'
import { generateVariantOptions, isOpenAIConfigured, type VariantOption } from '../services/openaiService'

const quickActions = [
  { label: 'Generate variants', icon: Sparkles },
  { label: 'Upload image', icon: Upload },
  { label: 'Show live ad', icon: MessageCircle },
  { label: 'Check analytics', icon: MessageCircle },
]

const mockResponses: Record<string, string> = {
  'upload image': 'Sure! You can drag and drop an image here, or I can guide you to the asset library. What would you like to do?',
  'show live ad': 'The current live ad is "Citrus Heat Latte" targeting office workers during the lunch drizzle. It\'s performing well with 89 conversions so far today!',
  'check analytics': 'Your analytics look great! You have 847 total views today with a 62% conversion rate. The Citrus Heat Latte is your top performer.',
  'default': 'I can help you with managing products, generating ad variants, checking performance, and more. What would you like to do?',
}

function isGenerationCommand(message: string): boolean {
  const lowerMessage = message.toLowerCase()
  return (
    lowerMessage.includes('generate') ||
    lowerMessage.includes('create') && (lowerMessage.includes('variant') || lowerMessage.includes('ad')) ||
    lowerMessage.includes('make') && (lowerMessage.includes('variant') || lowerMessage.includes('ad'))
  )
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

export function AiChat() {
  const [isOpen, setIsOpen] = useAtom(isChatOpenAtom)
  const [messages, setMessages] = useAtom(chatMessagesAtom)
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [showProductSelector, setShowProductSelector] = useState(false)
  const [showVariantOptions, setShowVariantOptions] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [variantOptions, setVariantOptions] = useState<VariantOption[]>([])
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const setAllVariants = useSetAtom(adVariantsAtom)

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  const handleSend = (overrideMessage?: string) => {
    const messageContent = (overrideMessage ?? input).trim()
    if (!messageContent) return

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: messageContent,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')

    // Check if this is a generation command
    if (isGenerationCommand(messageContent)) {
      if (!isOpenAIConfigured()) {
        setIsTyping(true)
        setTimeout(() => {
          const assistantMessage: ChatMessage = {
            id: `msg-${Date.now()}-ai`,
            role: 'assistant',
            content: 'I\'d love to help generate ad variants! However, the OpenAI API key is not configured yet. Please add VITE_OPENAI_API_KEY to your .env.local file to enable AI generation.',
            timestamp: new Date(),
          }
          setMessages((prev) => [...prev, assistantMessage])
          setIsTyping(false)
        }, 500)
        return
      }

      if (!isGeminiConfigured()) {
        setIsTyping(true)
        setTimeout(() => {
          const assistantMessage: ChatMessage = {
            id: `msg-${Date.now()}-ai`,
            role: 'assistant',
            content: 'I\'d love to help generate ad variants! However, the Gemini API key is not configured yet. Please add VITE_GEMINI_API_KEY to your .env.local file to enable image generation.',
            timestamp: new Date(),
          }
          setMessages((prev) => [...prev, assistantMessage])
          setIsTyping(false)
        }, 500)
        return
      }

      // Show product selector
      setShowProductSelector(true)
      setIsTyping(true)
      setTimeout(() => {
        const assistantMessage: ChatMessage = {
          id: `msg-${Date.now()}-ai`,
          role: 'assistant',
          content: 'Great! I\'ll help you generate AI-powered ad variants. Please select a product from the modal that just appeared.',
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, assistantMessage])
        setIsTyping(false)
      }, 500)
      return
    }

    // Regular mock response
    setIsTyping(true)
    setTimeout(() => {
      const response = getMockResponse(messageContent)
      const assistantMessage: ChatMessage = {
        id: `msg-${Date.now()}-ai`,
        role: 'assistant',
        content: response,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, assistantMessage])
      setIsTyping(false)
    }, 1000 + Math.random() * 1000)
  }

  const handleProductSelected = async (product: Product, count: number, customPrompt?: string, selectedContexts?: string[]) => {
    setIsGenerating(true)
    setSelectedProduct(product)
    setShowProductSelector(false)

    // Add a message indicating generation started
    const contextsText = selectedContexts && selectedContexts.length > 0 
      ? ` optimized for ${selectedContexts.length} context${selectedContexts.length > 1 ? 's' : ''}`
      : ''
    const generatingMessage: ChatMessage = {
      id: `msg-${Date.now()}-generating`,
      role: 'assistant',
      content: `Perfect! I'm generating ${count} variant option${count > 1 ? 's' : ''}${contextsText} for ${product.name}. This will just take a moment!`,
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, generatingMessage])

    try {
      // Step 1: Generate variant options with OpenAI
      const options = await generateVariantOptions(product, count, customPrompt, selectedContexts)
      setVariantOptions(options)
      setShowVariantOptions(true)
      
      const successMessage: ChatMessage = {
        id: `msg-${Date.now()}-success`,
        role: 'assistant',
        content: `✨ Generated ${count} variant option${count > 1 ? 's' : ''}! Review them in the modal and select which ones to generate images for.`,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, successMessage])

      toast.success(`Generated ${count} variant option${count > 1 ? 's' : ''}!`, {
        description: 'Select which ones to generate images for.'
      })
    } catch (error) {
      console.error('Error generating variant options:', error)
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      
      const aiErrorMessage: ChatMessage = {
        id: `msg-${Date.now()}-error`,
        role: 'assistant',
        content: `I encountered an error: ${errorMessage}. Please check your API keys and try again.`,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, aiErrorMessage])

      toast.error('Failed to generate variant options')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleVariantsCreated = (variants: Omit<AdVariant, 'id' | 'createdAt'>[]) => {
    // Add IDs and timestamps
    const completeVariants: AdVariant[] = variants.map((v) => ({
      ...v,
      id: `ad-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
    })) as AdVariant[]
    
    // Add to state
    setAllVariants((prev) => [...completeVariants, ...prev])

    const successMessage: ChatMessage = {
      id: `msg-${Date.now()}-complete`,
      role: 'assistant',
      content: `🎉 Created ${variants.length} ad${variants.length > 1 ? 's' : ''} successfully! They're saved as drafts and ready for review.`,
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, successMessage])

    toast.success(
      `Created ${variants.length} ad${variants.length > 1 ? 's' : ''}!`,
      {
        description: 'Review them in the draft section.',
      }
    )

    // Close modal and reset state
    setShowVariantOptions(false)
    setVariantOptions([])
    setSelectedProduct(null)
  }

  const handleQuickAction = (action: string) => {
    handleSend(action)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-8 right-8 z-40 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-amber to-amber/80 text-white shadow-[0_20px_60px_rgba(255,157,21,0.4)] transition-all hover:scale-110 hover:shadow-[0_25px_70px_rgba(255,157,21,0.5)]"
          aria-label="Open AI chat"
        >
          <Sparkles className="h-7 w-7" />
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-8 right-8 z-40 flex h-[600px] w-[420px] flex-col rounded-[28px] border border-black/10 bg-white shadow-[0_30px_80px_rgba(15,23,42,0.15)] backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-black/10 px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-amber to-amber/80 text-white">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display text-lg font-semibold text-charcoal">AI Assistant</p>
                <p className="text-xs text-black/50">Always here to help</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="flex h-9 w-9 items-center justify-center rounded-full text-black/40 transition-colors hover:bg-black/5 hover:text-charcoal"
              aria-label="Close chat"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5">
            {messages.length === 0 && (
              <div className="flex h-full flex-col items-center justify-center gap-6 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-amber/20 to-amber/10">
                  <Sparkles className="h-8 w-8 text-amber" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-semibold text-charcoal">
                    How can I help?
                  </h3>
                  <p className="mt-2 text-sm text-black/60">
                    Ask me anything about your ads, products, or analytics
                  </p>
                </div>
                <div className="grid w-full grid-cols-2 gap-2">
                  {quickActions.map((action) => {
                    const Icon = action.icon
                    return (
                      <button
                        key={action.label}
                        onClick={() => handleQuickAction(action.label)}
                        className="flex items-center gap-2 rounded-2xl border border-black/10 bg-white/80 px-4 py-3 text-sm font-medium text-charcoal transition-all hover:border-amber/30 hover:bg-amber/5"
                      >
                        <Icon className="h-4 w-4 text-amber" />
                        {action.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={`mb-4 flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    message.role === 'user'
                      ? 'bg-gradient-to-br from-charcoal to-black/90 text-white'
                      : 'border border-black/10 bg-white/80 text-charcoal'
                  }`}
                >
                  <p className="text-sm leading-relaxed">{message.content}</p>
                  <p
                    className={`mt-1 text-xs ${
                      message.role === 'user' ? 'text-white/60' : 'text-black/40'
                    }`}
                  >
                    {message.timestamp.toLocaleTimeString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="mb-4 flex justify-start">
                <div className="max-w-[80%] rounded-2xl border border-black/10 bg-white/80 px-4 py-3">
                  <div className="flex gap-1">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-amber [animation-delay:-0.3s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-amber [animation-delay:-0.15s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-amber" />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="border-t border-black/10 px-6 py-4">
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask me anything..."
                data-chat-input
                className="flex-1 rounded-full border border-black/10 bg-white/80 px-4 py-3 text-sm text-charcoal placeholder:text-black/40 focus:border-amber/50 focus:outline-none focus:ring-2 focus:ring-amber/20"
              />
              <button
                onClick={() => toast.info('Voice input coming soon!')}
                className="flex h-11 w-11 items-center justify-center rounded-full text-black/40 transition-colors hover:bg-black/5 hover:text-charcoal"
                aria-label="Voice input"
              >
                <Mic className="h-5 w-5" />
              </button>
              <button
                onClick={() => handleSend()}
                disabled={!input.trim()}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-amber to-amber/80 text-white shadow-lg transition-all hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
                aria-label="Send message"
              >
                <Send className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {showProductSelector && (
        <ProductSelectorModal
          onSelect={handleProductSelected}
          onClose={() => {
            setShowProductSelector(false)
            const cancelMessage: ChatMessage = {
              id: `msg-${Date.now()}-cancel`,
              role: 'assistant',
              content: 'No problem! Let me know if you want to generate variants later.',
              timestamp: new Date(),
            }
            setMessages((prev) => [...prev, cancelMessage])
          }}
          isGenerating={isGenerating}
        />
      )}

      {showVariantOptions && selectedProduct && (
        <VariantOptionsModal
          options={variantOptions}
          product={selectedProduct}
          onBack={() => setShowProductSelector(true)}
          onClose={() => {
            setShowVariantOptions(false)
            setVariantOptions([])
            setSelectedProduct(null)
            const cancelMessage: ChatMessage = {
              id: `msg-${Date.now()}-cancel`,
              role: 'assistant',
              content: 'No worries! The variant options are saved. Let me know if you need anything else.',
              timestamp: new Date(),
            }
            setMessages((prev) => [...prev, cancelMessage])
          }}
          onVariantsCreated={handleVariantsCreated}
        />
      )}
    </>
  )
}
