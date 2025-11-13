import type { ReactNode } from 'react'
import { Sidebar } from './Sidebar'
import { DashboardHeader } from './DashboardHeader'
import { AiChat } from './AiChat'
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts'

interface DashboardLayoutProps {
  children: ReactNode
  title?: string
  subtitle?: string
  showAutoMode?: boolean
  showLocationSelector?: boolean
}

export function DashboardLayout({ 
  children, 
  title, 
  subtitle, 
  showAutoMode = true,
  showLocationSelector = false 
}: DashboardLayoutProps) {
  useKeyboardShortcuts()

  return (
    <div className="flex h-screen bg-[#f8f9fb] overflow-hidden">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader 
          title={title} 
          subtitle={subtitle} 
          showAutoMode={showAutoMode}
          showLocationSelector={showLocationSelector}
        />
        
        <main className="flex-1 overflow-y-auto pb-20">
          {children}
        </main>
      </div>

      <AiChat />
    </div>
  )
}

