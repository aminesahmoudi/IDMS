import requests
import json

url = 'http://localhost:8000/api/token/'
payload = {
    'username': 'admin',
    'password': 'Admin123!'
}

try:
    print(f'POST {url}')
    print(f'Body: {json.dumps(payload)}')
    r = requests.post(url, json=payload, timeout=10)
    print(f'Status: {r.status_code}')
    print(f'Headers: {dict(r.headers)}')
    print(f'Body: {r.text}')
except Exception as e:
    print(f'Error: {e}')
