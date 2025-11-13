import { useEffect } from 'react'
import { useSetAtom } from 'jotai'
import { isChatOpenAtom } from '../store/atoms'

/**
 * Hook to handle global keyboard shortcuts
 */
export function useKeyboardShortcuts() {
  const setIsChatOpen = useSetAtom(isChatOpenAtom)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in inputs
      const target = e.target as HTMLElement
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        // Exception: '/' to focus chat works even in inputs if chat is closed
        if (e.key === '/' && !e.ctrlKey && !e.metaKey) {
          const chatInput = document.querySelector('[data-chat-input]') as HTMLInputElement
          if (chatInput && !chatInput.contains(target)) {
            e.preventDefault()
            setIsChatOpen(true)
            // Focus chat input after a brief delay to ensure chat is open
            setTimeout(() => {
              chatInput?.focus()
            }, 100)
          }
        }
        return
      }

      // '?' - Show keyboard shortcuts help
      if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        e.preventDefault()
        showKeyboardShortcutsHelp()
      }

      // '/' - Focus chat
      if (e.key === '/' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault()
        setIsChatOpen(true)
        setTimeout(() => {
          const chatInput = document.querySelector('[data-chat-input]') as HTMLInputElement
          chatInput?.focus()
        }, 100)
      }

      // 'Escape' - Close chat if open
      if (e.key === 'Escape') {
        setIsChatOpen(false)
      }

      // 'k' with Cmd/Ctrl - Open chat (common pattern)
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setIsChatOpen((prev) => !prev)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [setIsChatOpen])
}

/**
 * Show keyboard shortcuts help modal/toast
 */
function showKeyboardShortcutsHelp() {
  // Create a custom modal div
  const modal = document.createElement('div')
  modal.className = 'fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm'
  modal.onclick = (e) => {
    if (e.target === modal) {
      document.body.removeChild(modal)
    }
  }

  const content = document.createElement('div')
  content.className = 'rounded-3xl border border-black/10 bg-white/95 p-8 shadow-2xl backdrop-blur max-w-md mx-4'
  content.innerHTML = `
    <div class="mb-6">
      <h2 class="font-display text-2xl font-semibold text-charcoal">Keyboard Shortcuts</h2>
      <p class="mt-2 text-sm text-black/60">Navigate faster with these shortcuts</p>
    </div>
    <div class="space-y-3">
      <div class="flex items-center justify-between">
        <span class="text-sm text-charcoal">Open/Close AI Chat</span>
        <kbd class="rounded-lg border border-black/10 bg-black/5 px-3 py-1.5 font-mono text-xs font-medium text-charcoal">⌘ K</kbd>
      </div>
      <div class="flex items-center justify-between">
        <span class="text-sm text-charcoal">Focus Chat Input</span>
        <kbd class="rounded-lg border border-black/10 bg-black/5 px-3 py-1.5 font-mono text-xs font-medium text-charcoal">/</kbd>
      </div>
      <div class="flex items-center justify-between">
        <span class="text-sm text-charcoal">Close Chat/Modals</span>
        <kbd class="rounded-lg border border-black/10 bg-black/5 px-3 py-1.5 font-mono text-xs font-medium text-charcoal">Esc</kbd>
      </div>
      <div class="flex items-center justify-between">
        <span class="text-sm text-charcoal">Show This Help</span>
        <kbd class="rounded-lg border border-black/10 bg-black/5 px-3 py-1.5 font-mono text-xs font-medium text-charcoal">?</kbd>
      </div>
    </div>
    <div class="mt-6 flex justify-end">
      <button class="rounded-full bg-charcoal px-6 py-2 text-sm font-medium text-white transition-all hover:bg-black">
        Got it
      </button>
    </div>
  `

  const closeButton = content.querySelector('button')
  if (closeButton) {
    closeButton.onclick = () => {
      document.body.removeChild(modal)
    }
  }

  modal.appendChild(content)
  document.body.appendChild(modal)
}

