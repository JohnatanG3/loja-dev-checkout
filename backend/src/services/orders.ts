import { z } from 'zod';
import { db } from '../db';

function isValidCpf(cpf: string) {
    if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false;
    const digit = (size: number) => {
        let sum = 0;
        for (let i = 0; i < size; i++) sum += Number(cpf[i]) * (size + 1 - i);
        return ((sum * 10) % 11) % 10;
    };
    return digit(9) === Number(cpf[9]) && digit(10) === Number(cpf[10]);
}

export const orderSchema = z.object({
    productId: z.number().int().positive(),
    quantity: z.number().int().min(1).max(10),
    name: z.string().trim().min(3).max(100),
    email: z.string().trim().email(),
    cpf: z.string().transform((v) => v.replace(/\D/g, '')).refine(isValidCpf, 'CPF inválido'),
});

// O total é calculado no banco: o navegador nunca envia preço.
export async function createOrder(data: z.infer<typeof orderSchema>) {
    const { rows } = await db.query(
        `INSERT INTO orders (product_id, quantity, total_cents, customer_name, customer_email, customer_cpf)
     SELECT id, $2::int, price_cents * $2::int, $3, $4, $5 FROM products WHERE id = $1
     RETURNING id, status, total_cents AS "totalCents"`,
        [data.productId, data.quantity, data.name, data.email, data.cpf],
    );
    return rows[0];
}

// Não devolve CPF nem e-mail.
export async function findOrder(id: string) {
    const { rows } = await db.query(
        `SELECT id, status, quantity, total_cents AS "totalCents", created_at AS "createdAt"
     FROM orders WHERE id = $1`,
        [id],
    );
    return rows[0];
}