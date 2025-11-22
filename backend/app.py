"""
Flask Backend Server for Coral Reef Classification
Author: Aulia - Neuro Computing Project
With Swagger API Documentation
"""

import os
import json
from flask import Flask, request, jsonify, render_template_string
from flask_cors import CORS
from werkzeug.utils import secure_filename
from predict import CoralPredictor
import traceback

# Initialize Flask app
app = Flask(__name__)
CORS(app)  # Enable CORS for Next.js frontend

# Configuration
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg'}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = MAX_FILE_SIZE

# Create upload folder if not exists
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Initialize predictor
try:
    MODEL_PATH = '../models'
    print(f"🔍 Attempting to load model from: {os.path.abspath(MODEL_PATH)}")
    print(f"📁 Files in models directory:")
    for file in os.listdir(MODEL_PATH):
        print(f"   - {file}")
    
    predictor = CoralPredictor(MODEL_PATH)
    print(f"✅ Model loaded successfully from {MODEL_PATH}")
except Exception as e:
    print(f"❌ Error loading model: {e}")
    print(traceback.format_exc())
    predictor = None


def allowed_file(filename):
    """Check if file extension is allowed"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


# ============================================
# API DOCUMENTATION (Swagger-like)
# ============================================

SWAGGER_HTML = """
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Coral Reef API Documentation</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 16px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 40px;
            text-align: center;
        }
        .header h1 { font-size: 2.5em; margin-bottom: 10px; }
        .header p { font-size: 1.1em; opacity: 0.9; }
        .status {
            display: inline-block;
            padding: 8px 16px;
            background: rgba(255,255,255,0.2);
            border-radius: 20px;
            margin-top: 15px;
            font-size: 0.9em;
        }
        .status.online { background: #10b981; }
        .status.offline { background: #ef4444; }
        .content { padding: 40px; }
        .endpoint {
            background: #f9fafb;
            border: 2px solid #e5e7eb;
            border-radius: 12px;
            padding: 24px;
            margin-bottom: 24px;
            transition: all 0.3s ease;
        }
        .endpoint:hover {
            border-color: #667eea;
            box-shadow: 0 4px 12px rgba(102, 126, 234, 0.1);
        }
        .endpoint-header {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 16px;
        }
        .method {
            padding: 6px 12px;
            border-radius: 6px;
            font-weight: bold;
            font-size: 0.85em;
            text-transform: uppercase;
        }
        .method.get { background: #10b981; color: white; }
        .method.post { background: #3b82f6; color: white; }
        .path {
            font-family: 'Courier New', monospace;
            font-size: 1.2em;
            color: #374151;
            font-weight: 600;
        }
        .description {
            color: #6b7280;
            margin-bottom: 16px;
            line-height: 1.6;
        }
        .params, .response {
            background: white;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            padding: 16px;
            margin-top: 12px;
        }
        .params h4, .response h4 {
            color: #374151;
            margin-bottom: 12px;
            font-size: 0.95em;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        pre {
            background: #1f2937;
            color: #10b981;
            padding: 16px;
            border-radius: 8px;
            overflow-x: auto;
            font-size: 0.9em;
            line-height: 1.5;
        }
        .param-item {
            padding: 8px 0;
            border-bottom: 1px solid #f3f4f6;
        }
        .param-item:last-child { border-bottom: none; }
        .param-name {
            font-family: 'Courier New', monospace;
            color: #667eea;
            font-weight: 600;
        }
        .param-type {
            color: #9ca3af;
            font-size: 0.85em;
            margin-left: 8px;
        }
        .footer {
            text-align: center;
            padding: 24px;
            background: #f9fafb;
            color: #6b7280;
            font-size: 0.9em;
        }
        .test-button {
            background: #667eea;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 6px;
            cursor: pointer;
            font-weight: 600;
            margin-top: 12px;
            transition: all 0.2s;
        }
        .test-button:hover {
            background: #5568d3;
            transform: translateY(-1px);
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🪸 Coral Reef Classification API</h1>
            <p>AI-Powered Coral Health Detection System</p>
            <span class="status {{ 'online' if model_loaded else 'offline' }}">
                {{ 'Model Online ✓' if model_loaded else 'Model Offline ✗' }}
            </span>
        </div>

        <div class="content">
            <div class="endpoint">
                <div class="endpoint-header">
                    <span class="method get">GET</span>
                    <span class="path">/</span>
                </div>
                <p class="description">Health check endpoint - Returns API status and basic information</p>
                <div class="response">
                    <h4>Response Example</h4>
                    <pre>{
  "status": "running",
  "message": "Coral Reef Classification API",
  "version": "1.0.0",
  "model_loaded": true
}</pre>
                </div>
                <button class="test-button" onclick="testEndpoint('/')">Test Endpoint</button>
            </div>

            <div class="endpoint">
                <div class="endpoint-header">
                    <span class="method get">GET</span>
                    <span class="path">/health</span>
                </div>
                <p class="description">Detailed health check with model information</p>
                <div class="response">
                    <h4>Response Example</h4>
                    <pre>{
  "status": "healthy",
  "model_loaded": true,
  "model_info": {
    "model_name": "Coral Reef Classifier",
    "version": "1.0.0",
    "classes": {"0": "Bleached", "1": "Healthy"}
  }
}</pre>
                </div>
                <button class="test-button" onclick="testEndpoint('/health')">Test Endpoint</button>
            </div>

            <div class="endpoint">
                <div class="endpoint-header">
                    <span class="method post">POST</span>
                    <span class="path">/predict</span>
                </div>
                <p class="description">Upload an image to classify coral health status</p>
                <div class="params">
                    <h4>Parameters</h4>
                    <div class="param-item">
                        <span class="param-name">file</span>
                        <span class="param-type">(multipart/form-data)</span>
                        <div style="margin-top: 4px; color: #6b7280;">
                            Image file - Allowed formats: PNG, JPG, JPEG (Max 10MB)
                        </div>
                    </div>
                </div>
                <div class="response">
                    <h4>Response Example</h4>
                    <pre>{
  "success": true,
  "data": {
    "prediction": "Healthy",
    "confidence": 0.95,
    "confidence_level": "high",
    "probabilities": {
      "Bleached": 0.05,
      "Healthy": 0.95
    }
  }
}</pre>
                </div>
            </div>

            <div class="endpoint">
                <div class="endpoint-header">
                    <span class="method get">GET</span>
                    <span class="path">/model-info</span>
                </div>
                <p class="description">Get detailed model architecture and configuration</p>
                <div class="response">
                    <h4>Response Example</h4>
                    <pre>{
  "success": true,
  "data": {
    "model_name": "Coral Reef Classifier",
    "version": "1.0.0",
    "classes": {"0": "Bleached", "1": "Healthy"},
    "input_shape": "(None, 224, 224, 3)",
    "preprocessing": {
      "input_size": [224, 224],
      "rescale": 0.00392156862745098
    }
  }
}</pre>
                </div>
                <button class="test-button" onclick="testEndpoint('/model-info')">Test Endpoint</button>
            </div>
        </div>

        <div class="footer">
            <p>Created by Aulia - Neuro Computing Project 2025</p>
            <p style="margin-top: 8px;">Base URL: <code>http://localhost:5000</code></p>
        </div>
    </div>

    <script>
        async function testEndpoint(path) {
            try {
                const response = await fetch(path);
                const data = await response.json();
                alert('Response:\\n\\n' + JSON.stringify(data, null, 2));
            } catch (error) {
                alert('Error: ' + error.message);
            }
        }
    </script>
</body>
</html>
"""

@app.route('/docs')
def docs():
    """API Documentation page"""
    return render_template_string(SWAGGER_HTML, model_loaded=(predictor is not None))


# ============================================
# API ENDPOINTS
# ============================================

@app.route('/')
def home():
    """Health check endpoint"""
    return jsonify({
        'status': 'running',
        'message': 'Coral Reef Classification API',
        'version': '1.0.0',
        'model_loaded': predictor is not None,
        'docs': '/docs'
    })


@app.route('/health')
def health():
    """Detailed health check"""
    if predictor is None:
        return jsonify({
            'status': 'error',
            'model_loaded': False,
            'message': 'Model not loaded',
            'docs': '/docs'
        }), 500
    
    return jsonify({
        'status': 'healthy',
        'model_loaded': True,
        'model_info': predictor.get_model_info(),
        'docs': '/docs'
    })


@app.route('/predict', methods=['POST'])
def predict():
    """Prediction endpoint"""
    try:
        # Check if model is loaded
        if predictor is None:
            return jsonify({
                'success': False,
                'error': 'Model not loaded. Check server logs for details.'
            }), 500

        # Check if file is present
        if 'file' not in request.files:
            return jsonify({
                'success': False,
                'error': 'No file provided'
            }), 400

        file = request.files['file']

        # Check if file is selected
        if file.filename == '':
            return jsonify({
                'success': False,
                'error': 'No file selected'
            }), 400

        # Check file extension
        if not allowed_file(file.filename):
            return jsonify({
                'success': False,
                'error': f'Invalid file type. Allowed: {", ".join(ALLOWED_EXTENSIONS)}'
            }), 400

        # Save file temporarily
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)

        # Predict
        result = predictor.predict(filepath)

        # Clean up: delete temporary file
        try:
            os.remove(filepath)
        except:
            pass

        # Return result
        return jsonify({
            'success': True,
            'data': result
        })

    except Exception as e:
        print(f"❌ Prediction error: {str(e)}")
        print(traceback.format_exc())
        return jsonify({
            'success': False,
            'error': str(e),
            'traceback': traceback.format_exc()
        }), 500


@app.route('/model-info')
def model_info():
    """Get model information"""
    if predictor is None:
        return jsonify({
            'success': False,
            'error': 'Model not loaded'
        }), 500
    
    return jsonify({
        'success': True,
        'data': predictor.get_model_info()
    })


@app.errorhandler(413)
def file_too_large(e):
    """Handle file size exceed"""
    return jsonify({
        'success': False,
        'error': f'File too large. Maximum size: {MAX_FILE_SIZE / (1024*1024)}MB'
    }), 413


if __name__ == '__main__':
    print("\n" + "="*50)
    print("🚀 Starting Flask Backend Server")
    print("="*50)
    print(f"📂 Upload folder: {UPLOAD_FOLDER}")
    print(f"🤖 Model loaded: {predictor is not None}")
    if predictor is None:
        print(f"⚠️  WARNING: Model failed to load!")
        print(f"   Check the error messages above for details")
    print(f"🌐 Server running on: http://localhost:5000")
    print(f"📡 Endpoints:")
    print(f"   - GET  /         → Health check")
    print(f"   - GET  /health   → Detailed health")
    print(f"   - POST /predict  → Image prediction")
    print(f"   - GET  /model-info → Model information")
    print(f"   - GET  /docs     → API Documentation 📚")
    print("="*50 + "\n")
    
    app.run(host='0.0.0.0', port=5000, debug=True)