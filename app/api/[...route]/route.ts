import { Hono } from 'hono'
import { handle } from 'hono/vercel'

const app = new Hono().basePath('/api')

// Existing hello endpoint
app.get('/hello', (c) => {
  return c.json({
    message: 'Hello from Hono!'
  })
})

// ==========================================
// CORAL REEF PREDICTION ENDPOINTS
// ==========================================

/**
 * Health check for Python backend
 */
app.get('/predict/health', async (c) => {
  try {
    const PYTHON_BACKEND_URL = process.env.PYTHON_BACKEND_URL || 'http://localhost:5000'
    
    const response = await fetch(`${PYTHON_BACKEND_URL}/health`)
    const data = await response.json()
    
    return c.json({
      success: true,
      backend: data
    })
  } catch (error: any) {
    return c.json({
      success: false,
      error: 'Python backend not responding',
      message: error.message,
      hint: 'Make sure Python Flask server is running on port 5000'
    }, 503)
  }
})

/**
 * Get model information
 */
app.get('/predict/model-info', async (c) => {
  try {
    const PYTHON_BACKEND_URL = process.env.PYTHON_BACKEND_URL || 'http://localhost:5000'
    
    const response = await fetch(`${PYTHON_BACKEND_URL}/model-info`)
    const data = await response.json()
    
    return c.json(data)
  } catch (error: any) {
    return c.json({
      success: false,
      error: 'Failed to get model info',
      message: error.message
    }, 500)
  }
})

/**
 * Prediction endpoint - proxy to Python backend
 */
app.post('/predict', async (c) => {
  try {
    const PYTHON_BACKEND_URL = process.env.PYTHON_BACKEND_URL || 'http://localhost:5000'
    
    // Get form data from request
    const formData = await c.req.formData()
    const file = formData.get('file')
    
    if (!file || !(file instanceof File)) {
      return c.json({
        success: false,
        error: 'No file provided or invalid file'
      }, 400)
    }
    
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png']
    if (!allowedTypes.includes(file.type)) {
      return c.json({
        success: false,
        error: 'Invalid file type. Only JPG, JPEG, and PNG are allowed.'
      }, 400)
    }
    
    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      return c.json({
        success: false,
        error: 'File too large. Maximum size is 10MB.'
      }, 400)
    }
    
    // Create new FormData for Python backend
    const backendFormData = new FormData()
    backendFormData.append('file', file)
    
    // Forward to Python backend
    const response = await fetch(`${PYTHON_BACKEND_URL}/predict`, {
      method: 'POST',
      body: backendFormData,
    })
    
    if (!response.ok) {
      const errorData = await response.json()
      return c.json({
        success: false,
        error: 'Prediction failed',
        details: errorData
      }, response.status)
    }
    
    const result = await response.json()
    
    return c.json(result)
    
  } catch (error: any) {
    console.error('Prediction error:', error)
    return c.json({
      success: false,
      error: 'Internal server error',
      message: error.message
    }, 500)
  }
})

// ==========================================
// EXPORT HANDLERS
// ==========================================

export const GET = handle(app)
export const POST = handle(app)
export const PUT = handle(app)
export const PATCH = handle(app)
export const DELETE = handle(app)