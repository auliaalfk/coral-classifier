'use client'
import { useState, useRef } from 'react'

interface PredictionData {
  prediction: string
  confidence: number
  confidence_level: string
  probabilities: Record<string, number>
  predicted_class_index: number
}

interface ApiResponse {
  success: boolean
  data?: PredictionData
  error?: string
}

export default function UploadPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState<PredictionData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return
    const file = files[0]
    
    if (!file.type.startsWith('image/')) {
      setError('Hanya file gambar yang diperbolehkan')
      return
    }
    
    if (file.size > 10 * 1024 * 1024) {
      setError('Ukuran file maksimal 10MB')
      return
    }

    setSelectedFile(file)
    setError(null)
    setResult(null)
    
    const reader = new FileReader()
    reader.onloadend = () => setPreview(reader.result as string)
    reader.readAsDataURL(file)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    handleFileSelect(e.dataTransfer.files)
  }

  const handleAnalyze = async () => {
    if (!selectedFile) return

    setIsAnalyzing(true)
    setError(null)
    setResult(null)

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)

      const res = await fetch('/api/predict', {
        method: 'POST',
        body: formData,
      })

      const response: ApiResponse = await res.json()
      
      console.log('Raw response:', response)

      if (response.success && response.data) {
        // ✅ FIX: Ambil dari response.data
        setResult(response.data)
        saveToHistory(response.data)
      } else {
        setError(response.error || 'Gagal menganalisis gambar')
      }
    } catch (err: any) {
      console.error('Error:', err)
      setError('Tidak dapat terhubung ke server. Pastikan backend sudah berjalan.')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const saveToHistory = (data: PredictionData) => {
    try {
      const history = JSON.parse(localStorage.getItem('coral-analysis-history') || '[]')
      const newEntry = {
        id: Date.now(),
        date: new Date().toISOString(),
        filename: selectedFile?.name,
        image: preview,
        prediction: data.prediction,
        confidence: data.confidence,
        probabilities: data.probabilities,
        confidence_level: data.confidence_level
      }
      history.unshift(newEntry)
      if (history.length > 50) history.pop()
      localStorage.setItem('coral-analysis-history', JSON.stringify(history))
    } catch (e) {
      console.error('Error saving to history:', e)
    }
  }

  const resetForm = () => {
    setSelectedFile(null)
    setPreview(null)
    setResult(null)
    setError(null)
  }

  const getStatusColor = (prediction: string) => {
    const p = (prediction || '').toLowerCase()
    if (p.includes('healthy')) return { bg: 'bg-green-500', text: 'text-green-600', light: 'bg-green-50 border-green-200' }
    if (p.includes('bleached')) return { bg: 'bg-yellow-500', text: 'text-yellow-600', light: 'bg-yellow-50 border-yellow-200' }
    return { bg: 'bg-red-500', text: 'text-red-600', light: 'bg-red-50 border-red-200' }
  }

  const getStatusEmoji = (prediction: string) => {
    const p = (prediction || '').toLowerCase()
    if (p.includes('healthy')) return '🌿'
    if (p.includes('bleached')) return '⚠️'
    return '💀'
  }

  return (
    <div>
      {/* Header */}
      <header className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-[#001f3f] mb-2 m-0">
          Klasifikasi Terumbu Karang
        </h1>
        <p className="text-slate-600 text-lg m-0">
          Upload gambar untuk menganalisis kondisi kesehatan terumbu karang
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload Section */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl shadow-lg">
            <h3 className="text-lg font-bold text-[#001f3f] mb-4 m-0">Upload Gambar</h3>
            
            {!preview ? (
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-300 ${
                  isDragging
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'
                }`}
              >
                <div className="text-6xl mb-4">🪸</div>
                <h4 className="text-lg font-bold text-[#001f3f] mb-2 m-0">
                  Drag & Drop atau Klik
                </h4>
                <p className="text-slate-500 text-sm m-0">
                  Format: JPG, PNG (Maks. 10MB)
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-100">
                  <img src={preview} alt="Preview" className="w-full h-full object-contain" />
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl">📄</span>
                    <div className="min-w-0">
                      <div className="font-medium text-slate-800 truncate">{selectedFile?.name}</div>
                      <div className="text-xs text-slate-500">
                        {((selectedFile?.size || 0) / 1024 / 1024).toFixed(2)} MB
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={resetForm}
                    className="px-3 py-1 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleFileSelect(e.target.files)}
              className="hidden"
            />

            {/* TOMBOL KLASIFIKASI */}
            {preview && !result && (
              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className={`w-full mt-4 px-6 py-4 rounded-xl font-semibold text-lg transition-all duration-300 ${
                  isAnalyzing
                    ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white hover:-translate-y-1 hover:shadow-lg'
                }`}
              >
                {isAnalyzing ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                    </svg>
                    Menganalisis...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    🔬 Mulai Klasifikasi
                  </span>
                )}
              </button>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 p-4 rounded-2xl">
              <div className="flex items-center gap-3">
                <span className="text-2xl">❌</span>
                <div>
                  <div className="font-semibold text-red-800">Error</div>
                  <div className="text-sm text-red-600">{error}</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Result Section */}
        <div className="space-y-6">
          {result ? (
            <>
              {/* Main Result */}
              <div className={`bg-white p-6 rounded-3xl shadow-lg border-2 ${getStatusColor(result.prediction).light}`}>
                <h3 className="text-lg font-bold text-[#001f3f] mb-4 m-0">✅ Hasil Klasifikasi</h3>
                
                <div className="text-center py-6">
                  <div className="text-6xl mb-4">
                    {getStatusEmoji(result.prediction)}
                  </div>
                  <div className={`text-3xl font-bold ${getStatusColor(result.prediction).text} mb-2`}>
                    {result.prediction}
                  </div>
                  <div className="text-slate-600">
                    Confidence: <span className="font-bold">{(result.confidence * 100).toFixed(1)}%</span>
                  </div>
                  <div className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-medium ${
                    result.confidence_level === 'high' ? 'bg-green-100 text-green-700' :
                    result.confidence_level === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {result.confidence_level === 'high' ? '🎯 High Confidence' :
                     result.confidence_level === 'medium' ? '⚡ Medium Confidence' :
                     '⚠️ Low Confidence'}
                  </div>
                </div>

                {/* Confidence Bar */}
                <div className="mt-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-600">Tingkat Keyakinan</span>
                    <span className="font-semibold">{(result.confidence * 100).toFixed(1)}%</span>
                  </div>
                  <div className="h-4 bg-slate-200 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${getStatusColor(result.prediction).bg} transition-all duration-1000`}
                      style={{ width: `${result.confidence * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Probability Distribution */}
              {result.probabilities && Object.keys(result.probabilities).length > 0 && (
                <div className="bg-white p-6 rounded-3xl shadow-lg">
                  <h3 className="text-lg font-bold text-[#001f3f] mb-4 m-0">📊 Distribusi Probabilitas</h3>
                  <div className="space-y-4">
                    {Object.entries(result.probabilities)
                      .sort(([,a], [,b]) => b - a)
                      .map(([label, prob]) => (
                        <div key={label}>
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-slate-700 font-medium flex items-center gap-2">
                              {getStatusEmoji(label)} {label}
                            </span>
                            <span className="font-bold">{(prob * 100).toFixed(1)}%</span>
                          </div>
                          <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                              className={`h-full ${getStatusColor(label).bg} transition-all duration-1000`}
                              style={{ width: `${prob * 100}%` }}
                            />
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* Analyze Another */}
              <button
                onClick={resetForm}
                className="w-full px-6 py-4 bg-slate-100 hover:bg-slate-200 rounded-xl font-semibold text-slate-700 transition-all"
              >
                🔄 Analisis Gambar Lain
              </button>
            </>
          ) : (
            <div className="bg-white p-12 rounded-3xl shadow-lg text-center">
              <div className="text-6xl mb-4 opacity-50">🔬</div>
              <p className="text-slate-400 text-lg m-0">
                Upload gambar dan klik "Mulai Klasifikasi" untuk melihat hasil
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Info Card */}
      <div className="mt-8 bg-gradient-to-br from-cyan-50 to-blue-50 border border-cyan-200 p-6 rounded-2xl">
        <h4 className="font-bold text-[#001f3f] mb-3 m-0">💡 Kategori Klasifikasi</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="flex items-start gap-3 p-3 bg-white/50 rounded-xl">
            <span className="text-2xl">🌿</span>
            <div>
              <div className="font-semibold text-green-700">Healthy</div>
              <div className="text-slate-600">Terumbu karang dalam kondisi sehat, warna cerah dan struktur utuh</div>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 bg-white/50 rounded-xl">
            <span className="text-2xl">⚠️</span>
            <div>
              <div className="font-semibold text-yellow-700">Bleached</div>
              <div className="text-slate-600">Terumbu karang mengalami pemutihan akibat stress lingkungan</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}