import { useEffect, useState } from 'react';
import { api, money, type Order, type Payment, type Status } from './api';

const titles: Record<Status, string> = {
  pending: 'Pagamento iniciado',
  paid: 'Pagamento aprovado',
  cancelled: 'Pagamento cancelado',
  failed: 'Pagamento não concluído',
};

export function OrderStatus({ id, onBack }: { id: string; onBack: () => void }) {
  const [order, setOrder] = useState<Order>();
  const [payment, setPayment] = useState<Payment>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const fail = (e: Error) => setError(e.message);

  // Iniciar o pagamento é seguro repetir: a API devolve o mesmo.
  useEffect(() => {
    setError('');
    api<Payment>(`/orders/${id}/payment`, {}).then(setPayment).catch(fail);
  }, [id, attempt]);

  // Consulta o pedido até ele sair de "pending".
  useEffect(() => {
    let timer: number;
    let active = true;
    const check = () =>
      api<Order>(`/orders/${id}`)
        .then((o) => {
          if (!active) return;
          setOrder(o);
          setError('');
          if (o.status === 'pending') timer = window.setTimeout(check, 3000);
        })
        .catch((e) => active && fail(e));
    check();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [id, attempt]);

  const simulate = (status: Status) =>
    api(`/mock/payments/${payment!.tradeNo}`, { status })
      .then(() => setAttempt((n) => n + 1))
      .catch(fail);

  return (
    <section className={`panel status ${order?.status ?? ''}`} aria-live="polite">
      <h2>{order ? titles[order.status] : 'Carregando pedido…'}</h2>
      {order && <p>Pedido {order.id.slice(0, 8)}: {money(order.totalCents)}</p>}
      {order?.status === 'pending' && payment && (
        <>
          <p>Código Pix (simulado, nada será cobrado):</p>
          <code>{payment.qrCode}</code>
          {import.meta.env.DEV && (
            <div className="simulate">
              <button onClick={() => simulate('paid')}>Simular aprovação</button>
              <button onClick={() => simulate('cancelled')}>Simular cancelamento</button>
              <button onClick={() => simulate('failed')}>Simular falha</button>
            </div>
          )}
        </>
      )}
      {error && (
        <>
          <p className="error" role="alert">{error}</p>
          <button onClick={() => setAttempt((n) => n + 1)}>Tentar novamente</button>
        </>
      )}
      <button className="link" onClick={onBack}>Voltar à loja</button>
    </section>
  );
}