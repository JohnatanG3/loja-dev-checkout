import { useState, type FormEvent } from 'react';
import { api, ApiError, money, type Order, type Product } from './api';

const inputs = [
  { key: 'name', label: 'Nome completo', type: 'text', auto: 'name', error: 'Informe pelo menos 3 letras.' },
  { key: 'email', label: 'E-mail', type: 'email', auto: 'email', error: 'Informe um e-mail válido.' },
  { key: 'cpf', label: 'CPF', type: 'text', auto: 'off', error: 'Confira o CPF digitado.' },
] as const;

export function Checkout({ product, onCreated }: { product: Product; onCreated: (id: string) => void }) {
  const [form, setForm] = useState({ name: '', email: '', cpf: '' });
  const [quantity, setQuantity] = useState(1);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<ApiError>();

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSending(true);
    setError(undefined);
    try {
      const order = await api<Order>('/orders', { productId: product.id, quantity, ...form });
      onCreated(order.id);
    } catch (err) {
      setError(err as ApiError);
      setSending(false);
    }
  }

  return (
    <form className="panel" onSubmit={submit}>
      <h2>{product.name}</h2>
      <label>
        Quantidade
        <select value={quantity} onChange={(e) => setQuantity(Number(e.target.value))}>
          {Array.from({ length: 10 }, (_, i) => <option key={i + 1}>{i + 1}</option>)}
        </select>
      </label>
      {inputs.map((f) => (
        <label key={f.key}>
          {f.label}
          <input
            required
            type={f.type}
            autoComplete={f.auto}
            value={form[f.key]}
            aria-invalid={Boolean(error?.fields[f.key])}
            onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
          />
          {error?.fields[f.key] && <span className="error">{f.error}</span>}
        </label>
      ))}
      {error && <p className="error" role="alert">{error.message}</p>}
      <button disabled={sending}>
        {sending ? 'Criando pedido…' : `Pagar ${money(product.priceCents * quantity)} com Pix`}
      </button>
    </form>
  );
}