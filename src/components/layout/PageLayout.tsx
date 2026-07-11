import type { ReactNode } from 'react'
import { NavSidebar } from './NavSidebar'
import { TopBar } from './TopBar'
import { ToastStack } from './ToastStack'
import { HumanDecisionRecordModal } from './HumanDecisionRecordModal'
import { CardDetailDrawer } from '../drawers/CardDetailDrawer'
import { DatalinesWithGrid } from '../neonblade-ui/datalines-with-grid'

export function PageLayout({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-void">
      <NavSidebar />
      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
        <div className="pointer-events-none absolute inset-0 motion-reduce:hidden">
          <DatalinesWithGrid
            lineColor="#7C5CFF"
            shadowColor="#7C5CFF"
            bgGridColor="rgba(124,92,255,0.05)"
            cellSize={48}
            maxLines={8}
            baseSpeed={1.5}
            lineLength={130}
            spawnProbability={0.06}
          />
        </div>
        <div className="relative z-10 flex min-h-0 flex-1 flex-col">
          <TopBar title={title} subtitle={subtitle} />
          <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
        </div>
      </div>
      <ToastStack />
      <HumanDecisionRecordModal />
      <CardDetailDrawer />
    </div>
  )
}
