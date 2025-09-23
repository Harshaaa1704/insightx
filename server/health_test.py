#!/usr/bin/env python3
"""
Simple health check test with longer timeout
"""

import requests
import time

def test_health():
    print("🔧 Testing health endpoint with 60s timeout...")
    try:
        response = requests.get("http://127.0.0.1:5000/api/health", timeout=60)
        if response.status_code == 200:
            print("✅ Health endpoint: WORKING")
            data = response.json()
            print(f"   Service: {data.get('service', 'Unknown')}")
            print(f"   Status: {data.get('status', 'Unknown')}")
            return True
        else:
            print(f"❌ Health endpoint failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Health endpoint error: {e}")
        return False

if __name__ == "__main__":
    test_health()