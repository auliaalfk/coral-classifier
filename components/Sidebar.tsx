'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

const menuItems = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: '🏠',
    desc: 'Overview & Status'
  },
  {
    name: 'Klasifikasi',
    href: '/dashboard/upload',
    icon: '🔬',
    desc: 'Upload & Analisis'
  },
  {
    name: 'Riwayat',
    href: '/dashboard/analysis',
    icon: '📋',
    desc: 'Hasil Sebelumnya'
  },
]

export default function Sidebar() {
  const pathname = usePathname()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-3 bg-[#001f3f] text-white rounded-xl shadow-lg"
      >
        {isMobileMenuOpen ? '✕' : '☰'}
      </button>

      {/* Overlay for mobile */}
      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:sticky top-0 left-0 h-screen
          w-72 bg-white shadow-xl
          transform transition-transform duration-300 ease-in-out z-40
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="flex flex-col h-full">
          {/* Logo/Header */}
          <div className="p-6 border-b border-slate-200">
            <Link href="/" className="no-underline flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center text-white text-xl">
                🪸
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#001f3f] m-0">
                  Coral Classifier
                </h2>
                <p className="text-xs text-slate-500 m-0">ViT-Based Detection</p>
              </div>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 overflow-y-auto">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 px-4">
              Menu
            </div>
            <ul className="space-y-2 list-none p-0 m-0">
              {menuItems.map((item) => {
                const isActive = pathname === item.href
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`
                        flex items-center gap-3 px-4 py-3 rounded-xl
                        transition-all duration-200 no-underline
                        ${
                          isActive
                            ? 'bg-gradient-to-r from-[#001f3f] to-[#003366] text-white shadow-lg'
                            : 'text-slate-700 hover:bg-slate-100'
                        }
                      `}
                    >
                      <span className="text-2xl">{item.icon}</span>
                      <div>
                        <div className="font-medium">{item.name}</div>
                        <div className={`text-xs ${isActive ? 'text-slate-300' : 'text-slate-400'}`}>
                          {item.desc}
                        </div>
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          {/* Model Info */}
          <div className="p-4 border-t border-slate-200">
            <div className="p-4 bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl">
              <div className="text-xs font-semibold text-slate-500 mb-2">MODEL INFO</div>
              <div className="text-sm text-slate-700 font-medium">Vision Transformer</div>
              <div className="text-xs text-slate-500 mb-2">Coral Reef Classifier</div>
              <div className="flex gap-2 flex-wrap">
                <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium flex items-center gap-1">
                  🌿 Healthy
                </span>
                <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium flex items-center gap-1">
                  ⚠️ Bleached
                </span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-slate-200">
            <Link
              href="/"
              className="flex items-center gap-2 px-4 py-3 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors no-underline"
            >
              <span className="text-xl">←</span>
              <span className="font-medium">Kembali ke Home</span>
            </Link>
          </div>
        </div>
      </aside>
    </>
  )
}