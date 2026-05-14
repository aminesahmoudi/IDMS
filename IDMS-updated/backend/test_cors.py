import requests
import json

url = 'http://localhost:8000/api/token/'
payload = {
    'username': 'admin',
    'password': 'Admin123!'
}
headers = {
    'Origin': 'http://localhost:5173',
    'Content-Type': 'application/json',
}

try:
    print(f'POST {url}')
    print(f'Headers: {headers}')
    print(f'Body: {json.dumps(payload)}')
    r = requests.post(url, json=payload, headers=headers, timeout=10)
    print(f'\nStatus: {r.status_code}')
    cors_headers = {k: v for k, v in r.headers.items() if 'CORS' in k or 'Access-Control' in k}
    print(f'CORS Headers: {cors_headers if cors_headers else "NONE"}')
    print(f'All Headers: {dict(r.headers)}')
    print(f'\nBody: {r.text}')
except Exception as e:
    print(f'Error: {e}')
