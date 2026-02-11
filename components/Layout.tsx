import { Topbar } from "@/components/Topbar"
import { TeamSelector } from "@/components/TeamSelector"

export function Layout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Topbar />
      <div className="flex-1 container mx-auto px-4 py-6 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Feed - Coluna Esquerda */}
          <main className="lg:col-span-8 space-y-6">
            {children}
          </main>
          
          {/* Sidebar - Coluna Direita */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-4">
              <TeamSelector />
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
