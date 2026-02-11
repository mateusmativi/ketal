"use client"

import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/useAuth"
import { LogOut } from "lucide-react"

export function Topbar() {
  const { logout, loading } = useAuth()

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight">C-Ketal</h1>
          <span className="text-sm text-muted-foreground hidden sm:inline-block">
            Prontuário Eletrônico
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            onClick={logout}
            disabled={loading}
            className="gap-2"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sair</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
