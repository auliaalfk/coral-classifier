'use client'
import Link from 'next/link'
import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'

export default function Home() {
  const [isExpanding, setIsExpanding] = useState(false)
  const [showAbout, setShowAbout] = useState(false)
  const [showTeam, setShowTeam] = useState(false)
  const buttonRef = useRef<HTMLAnchorElement>(null)
  const router = useRouter()

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    setIsExpanding(true)
    setTimeout(() => router.push('/dashboard'), 800)
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex items-center justify-center bg-black">
      {/* Navigation Buttons */}
      <div className="absolute top-4 right-4 md:top-8 md:right-8 z-20 flex flex-col sm:flex-row gap-2 sm:gap-4">
        <button
          onClick={() => setShowAbout(true)}
          className="px-4 py-2 md:px-6 md:py-3 bg-white/10 backdrop-blur-md text-white text-sm md:text-base rounded-full font-medium transition-all duration-300 hover:bg-white/20 hover:-translate-y-1 border border-white/20"
        >
          About
        </button>
        <button
          onClick={() => setShowTeam(true)}
          className="px-4 py-2 md:px-6 md:py-3 bg-white/10 backdrop-blur-md text-white text-sm md:text-base rounded-full font-medium transition-all duration-300 hover:bg-white/20 hover:-translate-y-1 border border-white/20"
        >
          Team
        </button>
      </div>

      {/* Video Background */}
      <div className="absolute inset-0 z-0">
        <video
          autoPlay loop muted playsInline preload="metadata" poster="/poster.jpg"
          className="w-full h-full object-cover opacity-70"
        >
          <source src="/video.mp4" type="video/mp4" />
          <div className="w-full h-full bg-linear-to-b from-blue-900 to-blue-950"></div>
        </video>
        <div className="absolute inset-0 bg-linear-to-b from-blue-900/30 via-transparent to-blue-950/50"></div>
      </div>

      {/* Content */}
      <main className="relative z-10 max-w-7xl px-4 sm:px-6 md:px-8 text-center animate-fadeInUp">
        <div className="flex flex-col items-center gap-4 sm:gap-6 md:gap-8">

          {/* Title */}
          <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl xl:text-8xl font-extrabold text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.5)] leading-tight animate-float px-2">
            Neural Ocean Detection
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-white/90 max-w-3xl leading-relaxed drop-shadow-[0_2px_10px_rgba(0,0,0,0.3)] px-4">
            Platform klasifikasi kondisi kesehatan terumbu karang berbasis AI
          </p>

          {/* CTA Button */}
          <Link
            ref={buttonRef}
            href="/dashboard"
            onClick={handleClick}
            className="group relative inline-flex items-center gap-2 sm:gap-3 px-6 sm:px-8 md:px-12 py-3 sm:py-4 md:py-5 text-base sm:text-lg md:text-xl font-semibold text-[#001f3f] bg-white rounded-full transition-all duration-500 shadow-[0_10px_30px_rgba(0,0,0,0.3)] hover:shadow-[0_15px_40px_rgba(0,0,0,0.5)] hover:-translate-y-1 active:translate-y-0 mt-2 sm:mt-4"
          >
            <span>Mulai Klasifikasi</span>
            <span className="text-xl sm:text-2xl transition-all duration-300 group-hover:translate-x-1">→</span>
          </Link>

          {/* Expanding Animation */}
          <AnimatePresence>
            {isExpanding && (
              <motion.div
                initial={{
                  position: 'fixed',
                  top: buttonRef.current?.getBoundingClientRect().top,
                  left: buttonRef.current?.getBoundingClientRect().left,
                  width: buttonRef.current?.offsetWidth,
                  height: buttonRef.current?.offsetHeight,
                  borderRadius: '9999px',
                }}
                animate={{ top: 0, left: 0, width: '100vw', height: '100vh', borderRadius: '0px' }}
                transition={{ duration: 0.2, ease: [0.43, 0.13, 0.23, 0.96] }}
                className="bg-white z-9999"
              />
            )}
          </AnimatePresence>

          {/* Classification Categories - CENTERED dengan flex */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 md:gap-8 mt-6 sm:mt-8 md:mt-12 w-full max-w-2xl px-2">
            <div className="w-full sm:w-auto sm:flex-1 max-w-[280px] flex flex-col items-center gap-3 sm:gap-4 p-5 sm:p-6 md:p-8 bg-green-500/20 backdrop-blur-md rounded-2xl sm:rounded-3xl border border-green-400/30 transition-all duration-300 hover:bg-green-500/30 hover:-translate-y-2">
              <span className="text-4xl sm:text-5xl">🌿</span>
              <p className="text-white font-medium text-base sm:text-lg m-0">Healthy</p>
              <p className="text-white/70 text-xs sm:text-sm m-0 text-center">Terumbu karang sehat</p>
            </div>

            <div className="w-full sm:w-auto sm:flex-1 max-w-[280px] flex flex-col items-center gap-3 sm:gap-4 p-5 sm:p-6 md:p-8 bg-yellow-500/20 backdrop-blur-md rounded-2xl sm:rounded-3xl border border-yellow-400/30 transition-all duration-300 hover:bg-yellow-500/30 hover:-translate-y-2">
              <span className="text-4xl sm:text-5xl">⚠️</span>
              <p className="text-white font-medium text-base sm:text-lg m-0">Bleached</p>
              <p className="text-white/70 text-xs sm:text-sm m-0 text-center">Mengalami pemutihan</p>
            </div>
          </div>
        </div>
      </main>

      {/* About Modal */}
      <AnimatePresence>
        {showAbout && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowAbout(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-100"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-3xl md:max-h-[90vh] bg-white rounded-3xl shadow-2xl z-101 overflow-y-auto"
            >
              <div className="p-6 md:p-10">
                <button onClick={() => setShowAbout(false)} className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center bg-slate-100 hover:bg-slate-200 rounded-full transition-colors">✕</button>
                <h2 className="text-3xl font-bold text-[#001f3f] mb-4 m-0">Tentang Project</h2>
                <p className="text-gray-700 leading-relaxed mb-6">
                  Sistem klasifikasi kesehatan terumbu karang berbasis deep learning menggunakan 
                  arsitektur Vision Transformer. Model ini dilatih untuk mendeteksi 2 kondisi 
                  utama terumbu karang dari gambar. Sehingga dapat memberikan solusi dan membantu pelestarian ekosistem laut.
                </p>
                {/* Cards centered dengan flex */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
                  <div className="w-full sm:w-auto sm:flex-1 max-w-[200px] p-4 bg-green-50 rounded-2xl text-center">
                    <div className="text-3xl mb-2">🌿</div>
                    <div className="font-bold text-green-700">Healthy</div>
                    <div className="text-xs text-gray-600">Kondisi optimal</div>
                  </div>
                  <div className="w-full sm:w-auto sm:flex-1 max-w-[200px] p-4 bg-yellow-50 rounded-2xl text-center">
                    <div className="text-3xl mb-2">⚠️</div>
                    <div className="font-bold text-yellow-700">Bleached</div>
                    <div className="text-xs text-gray-600">Pemutihan karang</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Team Modal */}
      <AnimatePresence>
        {showTeam && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowTeam(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-100"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-4xl md:max-h-[90vh] bg-white rounded-3xl shadow-2xl z-101 overflow-y-auto"
            >
              <div className="p-6 md:p-10">
                <button onClick={() => setShowTeam(false)} className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center bg-slate-100 hover:bg-slate-200 rounded-full transition-colors">✕</button>
                <h2 className="text-3xl font-bold text-[#001f3f] mb-6 m-0">Tim Peneliti</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {[
                    { name: 'Dea Kayla P D', role: 'Lead Researcher', emoji: '👩‍🔬' },
                    { name: 'Dinda Ayu P', role: 'Data Scientist', emoji: '👨‍💻' },
                    { name: 'Izza Karimah', role: 'ML Engineer', emoji: '🤖' },
                    { name: 'Aulia Laifa K', role: 'Software Engineer', emoji: '⚙️' },
                    { name: 'Wahyu Ikbal M', role: 'Backend Dev', emoji: '🔧' },
                  ].map((member, i) => (
                    <div key={i} className="p-4 bg-slate-50 rounded-2xl text-center">
                      <div className="text-4xl mb-2">{member.emoji}</div>
                      <h3 className="text-sm font-bold text-[#001f3f] mb-1 m-0">{member.name}</h3>
                      <p className="text-cyan-600 text-xs font-medium m-0">{member.role}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}