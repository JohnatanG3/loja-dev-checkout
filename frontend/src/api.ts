const API = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export type Product = { id: number; name: string; description: string; priceCents: number };
export type Status = 'pending' | 'paid' | 'cancelled' | 'failed';
export type Order = { id: string; status: Status; quantity: number; totalCents: number };
export type Payment = { tradeNo: string; qrCode: string; status: Status };

export class ApiError extends Error {
    fields: Record<string, string[]>;
    constructor(message: string, fields: Record<string, string[]> = {}) {
        super(message);
        this.fields = fields;
    }
}

export async function api<T>(path: string, body?: unknown): Promise<T> {
    const res = await fetch(`${API}/api${path}`, body === undefined ? undefined : {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    }).catch(() => {
        throw new ApiError('Sem conexão com a loja. Tente novamente.');
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new ApiError(data.error ?? 'Algo deu errado. Tente novamente.', data.fields);
    return data as T;
}

export const money = (cents: number) =>
    (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });