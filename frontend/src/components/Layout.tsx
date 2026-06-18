import { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Beer, Gauge, Settings as SettingsIcon, Sun, Moon } from 'lucide-react'

interface LayoutProps {
  children: ReactNode
  darkMode: boolean
  setDarkMode: (v: boolean) => void
}

export default function Layout({ children, darkMode, setDarkMode }: LayoutProps) {
  const location = useLocation()

  const navItems = [
    { path: '/', label: 'Dashboard', icon: Beer },
    { path: '/devices', label: 'Devices', icon: Gauge },
    { path: '/settings', label: 'Settings', icon: SettingsIcon },
  ]

  return (
    <div className="min-h-screen bg-cream dark:bg-cream-dark">
      {/* Header */}
      <header className="bg-surf dark:bg-surf-dark shadow-sm border-b border-mist dark:border-mist-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center gap-2">
              <Beer className="h-8 w-8 text-brew-600" />
              <span className="text-xl font-serif text-charcoal dark:text-charcoal-dark">BrewTrack</span>
            </Link>
            <div className="flex items-center gap-4">
              <nav className="hidden sm:flex gap-1">
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      location.pathname === item.path
                        ? 'bg-brew-100 text-brew-800 dark:bg-brew-900 dark:text-brew-200'
                        : 'text-ash hover:bg-mist dark:text-ash-dark dark:hover:bg-mist-dark'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 rounded-lg text-ash hover:bg-mist dark:text-ash-dark dark:hover:bg-mist-dark"
              >
                {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile nav */}
      <nav className="sm:hidden bg-surf dark:bg-surf-dark border-b border-mist dark:border-mist-dark px-4 py-2 flex gap-1">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-lg text-xs font-medium ${
                location.pathname === item.path
                  ? 'bg-brew-100 text-brew-800 dark:bg-brew-900 dark:text-brew-200'
                  : 'text-ash dark:text-ash-dark'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>
    </div>
  )
}
