import { NavLink, Outlet } from 'react-router-dom'

const tabs = [
  { to: '/', label: 'Log' },
  { to: '/history', label: 'History' },
  { to: '/presets', label: 'Presets' },
  { to: '/goals', label: 'Goals' },
]

export default function AppLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1">
        <Outlet />
      </div>

      <nav className="flex bg-white border-t border-gray-200 safe-bottom">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            className={({ isActive }) =>
              `flex-1 py-3 text-center text-sm font-medium ${
                isActive ? 'text-emerald-600' : 'text-gray-500'
              }`
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
