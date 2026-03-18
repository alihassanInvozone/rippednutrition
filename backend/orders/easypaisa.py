"""
EasyPaisa payment integration for Pakistan.
Supports Paykassma-style API: create payment with amount (PKR), phone (03xxxxxxxxx), order reference.
Set EASYPAISA_API_URL and EASYPAISA_SECRET in settings to use live API; otherwise simulates for testing.
"""
import requests
from django.conf import settings


def create_payment(amount_pkr: float, order_number: str, phone_number: str, label: str = None):
    """
    Initiate EasyPaisa payment request. Customer receives push on their EasyPaisa app to confirm.
    phone_number: 11 digits, format 03xxxxxxxxx
    Returns: dict with success, order_id (EasyPaisa ref), message
    """
    api_url = getattr(settings, 'EASYPAISA_API_URL', None)
    secret = getattr(settings, 'EASYPAISA_SECRET', None)

    # Normalize phone: ensure 03xxxxxxxxx (11 chars)
    phone = (phone_number or '').strip().replace(' ', '')
    if not phone.startswith('0'):
        phone = '0' + phone
    if len(phone) != 11 or not phone.startswith('03'):
        return {'success': False, 'order_id': None, 'message': 'Invalid phone. Use 03xxxxxxxxx (11 digits).'}

    if not api_url or not secret:
        # Simulate: no API configured, return pending ref for testing
        return {
            'success': True,
            'order_id': f'EP-SIM-{order_number}',
            'message': 'Payment request created (simulation). Configure EASYPAISA_API_URL and EASYPAISA_SECRET for live payments.',
        }

    # Paykassma-style create payment API
    # POST https://api.{server}/api/v1/payment/create/easypaisa_api?secret=...
    url = f"{api_url.rstrip('/')}/api/v1/payment/create/easypaisa_api"
    params = {'secret': secret}
    payload = {
        'amount': round(amount_pkr, 2),
        'currency': 'PKR',
        'label': label or order_number,
        'custom_transaction_id': order_number,
        'phone_number': phone,
    }
    try:
        resp = requests.post(url, params=params, json=payload, timeout=15)
        data = resp.json() if resp.headers.get('content-type', '').startswith('application/json') else {}
        if resp.status_code == 200 and data.get('status') == 'success':
            order_id = (data.get('data') or {}).get('order_id') or data.get('order_id')
            return {'success': True, 'order_id': str(order_id), 'message': 'Payment request sent to your EasyPaisa app.'}
        return {
            'success': False,
            'order_id': None,
            'message': data.get('message') or resp.text or f'HTTP {resp.status_code}',
        }
    except requests.RequestException as e:
        return {'success': False, 'order_id': None, 'message': str(e)}
