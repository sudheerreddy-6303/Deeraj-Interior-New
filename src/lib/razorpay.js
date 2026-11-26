import { api } from './api.js';

// Razorpay Checkout (the payment popup) for "Pay online".
// The server creates the Razorpay order; this opens the popup and confirms the payment with the server.
let loading = null;
export function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(true);
  if (!loading) {
    loading = new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.async = true;
      s.onload = () => resolve(true);
      s.onerror = () => { loading = null; resolve(false); };
      document.body.appendChild(s);
    });
  }
  return loading;
}

/**
 * Opens Razorpay for an order. Resolves with the updated (paid) order.
 * Rejects with { dismissed: true } when the customer closes the popup,
 * or with { failed: true, message } when the payment fails.
 */
export async function payWithRazorpay(pay) {
  const ok = await loadRazorpay();
  if (!ok || !window.Razorpay) throw Object.assign(new Error('Could not open the payment window. Check your internet connection and try again.'), { failed: true });
  return new Promise((resolve, reject) => {
    let settled = false;
    const rzp = new window.Razorpay({
      key: pay.keyId,
      order_id: pay.orderId,
      amount: pay.amount,
      currency: pay.currency,
      name: pay.name,
      description: pay.description,
      image: `${window.location.origin}/logo-mark.png`,
      prefill: pay.prefill,
      theme: { color: '#c2410c' },
      modal: {
        confirm_close: true,
        ondismiss: () => { if (!settled) { settled = true; reject(Object.assign(new Error('Payment was not completed.'), { dismissed: true })); } }
      },
      handler: async (resp) => {
        settled = true;
        try {
          const order = await api('/payments/razorpay/verify', { method: 'POST', body: resp });
          resolve(order);
        } catch (e) { reject(Object.assign(e, { failed: true })); }
      }
    });
    rzp.on('payment.failed', (r) => {
      // Razorpay keeps the popup open so the customer can try another method; we only remember the reason
      rzp.__lastError = (r && r.error && r.error.description) || 'Payment failed.';
    });
    rzp.open();
  });
}
