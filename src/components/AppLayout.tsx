import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { UtensilsCrossed, CalendarDays, Bookmark, Target } from 'lucide-react'
import { cn } from '@/lib/utils'
import ThemeToggle from './ThemeToggle'
import EntryFormScreen from '@/screens/EntryFormScreen'

const tabs = [
  { to: '/', label: 'Log', icon: UtensilsCrossed },
  { to: '/history', label: 'History', icon: CalendarDays },
  { to: '/presets', label: 'Presets', icon: Bookmark },
  { to: '/goals', label: 'Goals', icon: Target },
]

export default function AppLayout() {
  const location = useLocation()

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-lg mx-auto flex h-14 items-center justify-between px-4">
          <span className="text-lg font-bold text-primary tracking-tight">DietTracker</span>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1">
        <div
          key={location.pathname}
          className="animate-in fade-in-0 slide-in-from-bottom-2 duration-200"
        >
          <Outlet />
        </div>
      </main>

      <nav
        className="sticky bottom-0 z-50 w-full border-t bg-background/90 backdrop-blur-lg"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="max-w-lg mx-auto flex items-center justify-around">
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                cn(
                  'flex flex-1 flex-col items-center justify-center gap-1 py-3 text-xs font-medium transition-colors',
                  isActive
                    ? 'text-primary bg-primary/10'
                    : 'text-muted-foreground hover:text-foreground'
                )
              }
            >
              <tab.icon className="h-5 w-5" />
              <span>{tab.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      <EntryFormScreen />
    </div>
  )
}
