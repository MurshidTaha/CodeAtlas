export const sample=[
{path:'api/orders.py',text:`from payments.gateway import charge_card
from storage import save_order
from retry import retry_transient

def checkout(customer, cart):
    """Create an order and charge the customer's payment method."""
    order = save_order(customer, cart)
    receipt = retry_transient(lambda: charge_card(order.total))
    return {"order": order.id, "receipt": receipt}

def cancel_order(order_id):
    """Mark an existing order cancelled."""
    return update_status(order_id, "cancelled")`},
{path:'payments/gateway.py',text:`import requests

def charge_card(amount):
    """Submit a payment authorization to the PSP."""
    if amount <= 0:
        raise ValueError("Invalid payment total")
    response = requests.post(PAYMENT_URL, json={"amount": amount}, timeout=5)
    response.raise_for_status()
    return response.json()

def refund_payment(transaction_id):
    """Return funds to the original payment method."""
    return requests.post(REFUND_URL, json={"id": transaction_id})`},
{path:'retry.py',text:`import time

def retry_transient(operation, attempts=3):
    """Repeat temporary network failures with exponential backoff."""
    for number in range(attempts):
        try:
            return operation()
        except TimeoutError:
            if number == attempts - 1:
                raise
            time.sleep(2 ** number)`},
{path:'storage.py',text:`def save_order(customer, cart):
    """Persist basket contents and customer data in the database."""
    record = Order(customer_id=customer.id, items=cart.items)
    db.add(record)
    db.commit()
    return record

def update_status(order_id, status):
    record = db.get(Order, order_id)
    record.status = status
    db.commit()
    return record`},
{path:'auth/session.py',text:`def validate_session(token):
    """Verify a signed access token and expiration."""
    claims = jwt.decode(token, PUBLIC_KEY, algorithms=["RS256"])
    return claims["sub"]

def revoke_session(token):
    """Invalidate a session to prevent subsequent access."""
    revoked_tokens.add(token)`}
];
