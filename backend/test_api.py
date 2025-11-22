import requests
import json
import os


def test_health():
    """Test health endpoint"""
    print("\n" + "="*50)
    print("🧪 Testing /health endpoint")
    print("="*50)
    
    try:
        response = requests.get('http://localhost:5000/health')
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Error: {e}")
        return False


def test_predict(image_path):
    """Test prediction endpoint"""
    print("\n" + "="*50)
    print("🧪 Testing /predict endpoint")
    print("="*50)
    
    if not os.path.exists(image_path):
        print(f"❌ Image not found: {image_path}")
        return False
    
    try:
        with open(image_path, 'rb') as f:
            files = {'file': f}
            response = requests.post('http://localhost:5000/predict', files=files)
        
        print(f"Status Code: {response.status_code}")
        result = response.json()
        print(f"Response: {json.dumps(result, indent=2)}")
        
        if result.get('success'):
            print("\n✅ Prediction successful!")
            data = result['data']
            print(f"   Prediction: {data['prediction']}")
            print(f"   Confidence: {data['confidence']:.2%}")
        
        return response.status_code == 200
        
    except Exception as e:
        print(f"❌ Error: {e}")
        return False


if __name__ == "__main__":
    print("🧪 Flask API Testing")
    print("Make sure server is running on http://localhost:5000\n")
    
    test_health()
    
    image_path = input("\n📸 Enter test image path (or Enter to skip): ").strip()
    if image_path and os.path.exists(image_path):
        test_predict(image_path)
