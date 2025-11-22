'use client'
import Link from 'next/link'
import { useState, useEffect } from 'react'

interface BackendStatus {
  status: 'loading' | 'online' | 'offline'
  modelLoaded?: boolean
  modelName?: string
}

interface AnalysisStats {
  total: number
  healthy: number
  bleached: number
}

export default function Dashboard() {
  const [backendStatus, setBackendStatus] = useState<BackendStatus>({ status: 'loading' })
  const [stats, setStats] = useState<AnalysisStats>({ total: 0, healthy: 0, bleached: 0 })

  useEffect(() => {
    checkBackendHealth()
    loadStats()
  }, [])

  const checkBackendHealth = async () => {
    try {
      const res = await fetch('/api/predict/health')
      const data = await res.json()
      if (data.success) {
        setBackendStatus({
          status: 'online',
          modelLoaded: data.backend?.model_loaded,
          modelName: data.backend?.model_name
        })
      } else {
        setBackendStatus({ status: 'offline' })
      }
    } catch {
      setBackendStatus({ status: 'offline' })
    }
  }

  const loadStats = () => {
    const history = JSON.parse(localStorage.getItem('coral-analysis-history') || '[]')
    const newStats: AnalysisStats = { total: history.length, healthy: 0, bleached: 0 }
    history.forEach((item: any) => {
      const label = (item.prediction || '').toLowerCase()
      if (label.includes('healthy')) newStats.healthy++
      else if (label.includes('bleached')) newStats.bleached++
    })
    setStats(newStats)
  }

  return (
    <div>
      {/* Header */}
      <header className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-[#001f3f] mb-2 m-0">
          Dashboard
        </h1>
        <p className="text-slate-600 text-lg m-0">
          Coral Reef Health Classification System
        </p>
      </header>

      {/* Backend Status Card */}
      <div className={`p-4 rounded-2xl mb-6 flex items-center gap-4 ${
        backendStatus.status === 'online' 
          ? 'bg-green-50 border border-green-200' 
          : backendStatus.status === 'offline'
          ? 'bg-red-50 border border-red-200'
          : 'bg-slate-50 border border-slate-200'
      }`}>
        <div className={`w-3 h-3 rounded-full ${
          backendStatus.status === 'online' ? 'bg-green-500 animate-pulse' 
          : backendStatus.status === 'offline' ? 'bg-red-500'
          : 'bg-slate-400 animate-pulse'
        }`} />
        <div className="flex-1">
          <div className="font-semibold text-slate-800">
            {backendStatus.status === 'loading' && 'Checking backend...'}
            {backendStatus.status === 'online' && 'Backend Online'}
            {backendStatus.status === 'offline' && 'Backend Offline'}
          </div>
          {backendStatus.status === 'online' && backendStatus.modelLoaded && (
            <div className="text-sm text-slate-600">
              Model: {backendStatus.modelName || 'ViT Coral Classifier'}
            </div>
          )}
          {backendStatus.status === 'offline' && (
            <div className="text-sm text-red-600">
              Jalankan: cd backend && python app.py
            </div>
          )}
        </div>
        <button 
          onClick={checkBackendHealth}
          className="px-4 py-2 bg-white rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
        >
          Refresh
        </button>
      </div>

      {/* Stats Cards - Hanya 3: Total, Healthy, Bleached */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-6 rounded-2xl shadow-lg">
          <div className="text-3xl mb-2">📊</div>
          <div className="text-3xl font-bold text-[#001f3f]">{stats.total}</div>
          <div className="text-sm text-slate-500">Total Analisis</div>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-2xl shadow-lg text-white">
          <div className="text-3xl mb-2">🌿</div>
          <div className="text-3xl font-bold">{stats.healthy}</div>
          <div className="text-green-100">Healthy Coral</div>
        </div>
        <div className="bg-gradient-to-br from-yellow-500 to-orange-500 p-6 rounded-2xl shadow-lg text-white">
          <div className="text-3xl mb-2">⚠️</div>
          <div className="text-3xl font-bold">{stats.bleached}</div>
          <div className="text-yellow-100">Bleached Coral</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-6 md:p-8 rounded-3xl shadow-lg mb-8">
        <h3 className="text-xl md:text-2xl font-bold text-[#001f3f] mb-6 m-0">
          Mulai Analisis
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            href="/dashboard/upload"
            className={`flex items-center gap-4 p-6 rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-md no-underline group ${
              backendStatus.status === 'online' 
                ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white' 
                : 'bg-slate-100 text-slate-400 pointer-events-none'
            }`}
          >
            <div className="text-4xl">🔬</div>
            <div>
              <div className="text-lg font-bold">
                Klasifikasi Gambar
              </div>
              <div className="text-sm opacity-80">
                Upload & analisis kondisi terumbu karang
              </div>
            </div>
          </Link>
          <Link
            href="/dashboard/analysis"
            className="flex items-center gap-4 p-6 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-md no-underline group"
          >
            <div className="text-4xl">📋</div>
            <div>
              <div className="text-lg font-bold text-[#001f3f] group-hover:text-blue-600 transition-colors">
                Riwayat Analisis
              </div>
              <div className="text-sm text-slate-500">
                Lihat hasil klasifikasi sebelumnya
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* Info Card - Hanya 2 kategori */}
      <div className="bg-gradient-to-br from-cyan-50 to-blue-50 border border-cyan-200 p-6 rounded-2xl">
        <h4 className="font-bold text-[#001f3f] mb-3 m-0 flex items-center gap-2">
          <span className="text-2xl">🪸</span> Tentang Klasifikasi
        </h4>
        <p className="text-slate-600 text-sm m-0 leading-relaxed mb-4">
          Sistem ini menggunakan model Vision Transformer (ViT) untuk mengklasifikasikan 
          kondisi kesehatan terumbu karang menjadi 2 kategori. 
          Upload gambar terumbu karang untuk mendapatkan hasil klasifikasi instan.
        </p>
        {/* Kategori Cards */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 flex items-center gap-3 p-3 bg-green-100 rounded-xl">
            <span className="text-2xl">🌿</span>
            <div>
              <div className="font-semibold text-green-700">Healthy</div>
              <div className="text-xs text-green-600">Terumbu karang sehat</div>
            </div>
          </div>
          <div className="flex-1 flex items-center gap-3 p-3 bg-yellow-100 rounded-xl">
            <span className="text-2xl">⚠️</span>
            <div>
              <div className="font-semibold text-yellow-700">Bleached</div>
              <div className="text-xs text-yellow-600">Mengalami pemutihan</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}