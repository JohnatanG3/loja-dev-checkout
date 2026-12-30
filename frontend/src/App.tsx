import { useEffect, useState } from 'react';
import { api, money, type Product } from './api';
import { Checkout } from './Checkout';
import { OrderStatus } from './OrderStatus';

export default function App() {
  const [products, setProducts] = useState<Product[]>();
  const [selected, setSelected] = useState<Product>();
  const [orderId, setOrderId] = useState(new URLSearchParams(location.search).get('pedido'));
  const [error, setError] = useState('');

  useEffect(() => {
    api<Product[]>('/products').then(setProducts).catch((e) => setError(e.message));
  }, []);

  // O pedido fica na URL: recarregar a página mantém o status.
  function showOrder(id: string | null) {
    history.replaceState(null, '', id ? `?pedido=${id}` : location.pathname);
    setOrderId(id);
    setSelected(undefined);
  }

  return (
    <main>
      <header>
        <h1>Loja do Dev</h1>
        <p>Itens para quem passa o dia no terminal.</p>
      </header>
      {orderId ? (
        <OrderStatus id={orderId} onBack={() => showOrder(null)} />
      ) : (
        <div className="shop">
          <ul>
            {error && <li className="error" role="alert">{error}</li>}
            {!products && !error && <li>Carregando produtos…</li>}
            {products?.map((p) => (
              <li key={p.id} className={selected?.id === p.id ? 'selected' : ''}>
                <div>
                  <h2>{p.name}</h2>
                  <p>{p.description}</p>
                </div>
                <strong>{money(p.priceCents)}</strong>
                <button onClick={() => setSelected(p)}>Comprar</button>
              </li>
            ))}
          </ul>
          {selected && <Checkout key={selected.id} product={selected} onCreated={showOrder} />}
        </div>
      )}
    </main>
  );
}