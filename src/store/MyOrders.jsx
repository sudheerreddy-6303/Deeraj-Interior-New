import { useEffect, useState } from 'react';
import { useSite } from '../lib/site.jsx';
import { Modal } from 'react-bootstrap';
import { api } from '../lib/api.js';
import { useToast } from '../components/Toasts.jsx';
import useConfirm from '../components/Confirm.jsx';
import { money, lineName, fmtDate, PAY, STEPS, STATUS } from './storeUtils.jsx';
import { payWithRazorpay } from '../lib/razorpay.js';

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || '') || d; } catch (e) { return d; } };

function Timeline({ o }) {
  if (o.status === 'cancelled') return <div className="tl cancelled"><span>Order cancelled</span></div>;
  const idx = STEPS.findIndex((s) => s[0] === o.status);
  return <ol className="tl">{STEPS.map((s, i) => <li key={s[0]} className={i <= idx ? 'on' : ''}><i />{s[1]}</li>)}</ol>;
}

// "My orders": customers look up their orders with the mobile number they ordered with.
export default function MyOrders({ show, onHide }) {
  const { wa } = useSite();
  const notify = useToast();
  const [phone, setPhone] = useState(() => load('di-phone', ''));
  const [code, setCode] = useState(''); // order number (needed on a new phone/computer)
  const digits = (p) => String(p || '').replace(/\D/g, '').slice(-10);
  // order numbers this browser placed with this mobile number
  const remembered = (ph) => load('di-orders', []).filter((o) => digits(o.phone) === digits(ph)).map((o) => o.code);
  const [orders, setOrders] = useState(null);
  const [busy, setBusy] = useState(false);
  const [confirm, confirmEl] = useConfirm();

  const lookup = async (ph = phone) => {
    if (!/^[6-9]\d{9}$/.test(String(ph).replace(/\D/g, '').slice(-10))) { notify('Enter the 10-digit mobile number you ordered with.', 'danger'); return; }
    setBusy(true);
    try {
      // previous: body: { phone: ph } – the mobile number alone is no longer enough (privacy)
      const typed = code.trim().toUpperCase();
      const codes = [...new Set([...(typed ? [typed] : []), ...remembered(ph)])];
      if (!codes.length) { setOrders(null); notify('Enter your order number too. It starts with DI and is in your order confirmation.', 'danger'); return; }
      const list = await api('/orders/lookup', { method: 'POST', body: { phone: ph, codes } });
      setOrders(list);
      try {
        localStorage.setItem('di-phone', JSON.stringify(ph));
        // remember a typed order number so it shows next time without typing
        if (typed && list.some((o) => o.code === typed)) {
          const mine = load('di-orders', []);
          if (!mine.some((o) => o.code === typed)) localStorage.setItem('di-orders', JSON.stringify([{ code: typed, phone: digits(ph) }, ...mine].slice(0, 60)));
        }
      } catch (e) { /* ignore */ }
    } catch (e) { notify(e.message, 'danger'); } finally { setBusy(false); }
  };
  // previous: used the number known when the page opened, so a just-placed order did not show
  useEffect(() => {
    if (!show) { setOrders(null); return; }
    const ph = phone || load('di-phone', '');
    if (ph) { setPhone(ph); lookup(ph); }
  }, [show]); // eslint-disable-line react-hooks/exhaustive-deps

  const [paying, setPaying] = useState('');
  const isUnpaidOnline = (o) => o.payment === 'online' && o.status === 'placed' && o.paymentStatus !== 'paid';
  // Pay now for an online order whose payment was not completed
  const payNow = async (o) => {
    setPaying(o.code);
    try {
      const r = await api('/payments/razorpay/retry', { method: 'POST', body: { code: o.code, phone: o.customer.phone } });
      const paid = await payWithRazorpay(r.pay);
      setOrders((list) => list.map((x) => (x.code === paid.code ? paid : x)));
      notify(`Payment successful. Order ${paid.code} is confirmed`);
    } catch (e) {
      if (e.dismissed) notify('Payment not completed.', 'info'); else notify(e.message, 'danger');
    } finally { setPaying(''); }
  };

  const cancel = async (o) => {
    // previous text: 'The items go back into stock and the order cannot be reopened.'
    const paidOnline = o.payment === 'online' && o.paymentStatus === 'paid';
    const body = paidOnline ? `The items go back into stock and the order cannot be reopened. Your payment of ${money(o.total)} will be refunded to the same account or card within 5–7 working days.` : 'The items go back into stock and the order cannot be reopened.';
    if (!(await confirm({ title: `Cancel order ${o.code}?`, body, ok: 'Cancel order', danger: true }))) return;
    try {
      const upd = await api(`/orders/${o.code}/cancel`, { method: 'POST', body: { phone: o.customer.phone } });
      setOrders((list) => list.map((x) => (x.code === upd.code ? upd : x)));
      notify(`Order ${o.code} cancelled`);
    } catch (e) { notify(e.message, 'danger'); }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered scrollable className="di-modal" aria-labelledby="mo-title">
      <Modal.Header closeButton className="border-0 pb-0">
        <Modal.Title as="h2" id="mo-title" className="sheet-title">My orders</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <form className="d-flex gap-2 mb-3" onSubmit={(e) => { e.preventDefault(); lookup(); }}>
          <label className="visually-hidden" htmlFor="mo-phone">Mobile number</label>
          <input id="mo-phone" className="form-control" type="tel" inputMode="tel" placeholder="Mobile number you ordered with" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <label className="visually-hidden" htmlFor="mo-code">Order number</label>
          <input id="mo-code" className="form-control mo-code" placeholder={remembered(phone).length ? 'Order no. (optional)' : 'Order no. e.g. DI…'} value={code} onChange={(e) => setCode(e.target.value)} autoCapitalize="characters" />
          <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? <span className="spinner-border spinner-border-sm" aria-hidden="true" /> : 'Find orders'}</button>
        </form>
        {orders && !orders.length && (
          <div className="empty"><b>No orders found</b><span>Check the mobile number and order number (it starts with DI). You can also ask on <a href={wa()}>WhatsApp</a>.</span></div>
        )}
        {orders && orders.length > 0 && (
          <div className="olist">
            {orders.map((o) => (
              <article className="ord" key={o.code}>
                <div className="ord-h">
                  <div><b>Order {o.code}</b><span>{fmtDate(o.createdAt)} · {o.payment === 'online' ? (o.paymentStatus === 'paid' ? 'Paid online' : o.paymentStatus === 'refunded' ? 'Paid online · refunded' : 'Online payment pending') : PAY[o.payment]}</span></div>
                  <span className={'pill ' + o.status}>{STATUS[o.status]}</span>
                </div>
                <Timeline o={o} />
                <div className="rev-items">
                  {o.items.map((i, k) => <div key={k}><span>{lineName(i)} × {i.qty}</span><b>{money(i.price * i.qty)}</b></div>)}
                  <div><span><b>Total</b></span><b>{money(o.total)}</b></div>
                </div>
                {isUnpaidOnline(o) && (
                  <div className="mo-pay">
                    <span>Payment not completed. Unpaid orders are cancelled 30 minutes after ordering.</span>
                    <button type="button" className="btn btn-primary btn-sm" disabled={paying === o.code} onClick={() => payNow(o)}>
                      {paying === o.code ? <><span className="spinner-border spinner-border-sm" aria-hidden="true" /> Opening…</> : `Pay ${money(o.total)} now`}
                    </button>
                  </div>
                )}
                {o.status === 'placed' && <button type="button" className="linkbtn danger" onClick={() => cancel(o)}>Cancel order</button>}
              </article>
            ))}
          </div>
        )}
      </Modal.Body>
      {confirmEl}
    </Modal>
  );
}
