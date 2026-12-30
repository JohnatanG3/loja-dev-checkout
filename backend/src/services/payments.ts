import { db } from '../db';
import { createPixCharge } from '../gateway/mock';

export type FinalStatus = 'paid' | 'cancelled' | 'failed';

const findPayment = async (orderId: string) => {
    const { rows } = await db.query(
        `SELECT provider_trade_no AS "tradeNo", qr_code AS "qrCode", status
     FROM payments WHERE order_id = $1`,
        [orderId],
    );
    return rows[0];
};

// Chamar duas vezes devolve o mesmo pagamento.
export async function startPayment(orderId: string) {
    const existing = await findPayment(orderId);
    if (existing) return existing;

    const { rows } = await db.query('SELECT total_cents FROM orders WHERE id = $1', [orderId]);
    if (!rows[0]) return undefined;

    const charge = await createPixCharge(orderId, rows[0].total_cents);
    await db.query(
        `INSERT INTO payments (order_id, provider, provider_trade_no, qr_code)
     VALUES ($1, 'mock', $2, $3) ON CONFLICT (order_id) DO NOTHING`,
        [orderId, charge.tradeNo, charge.qrCode],
    );
    return findPayment(orderId);
}

// Só altera pagamento pendente; pagamento e pedido mudam na mesma instrução.
export async function applyPaymentStatus(tradeNo: string, status: FinalStatus) {
    const { rowCount } = await db.query(
        `WITH p AS (
       UPDATE payments SET status = $2, updated_at = now()
       WHERE provider_trade_no = $1 AND status = 'pending'
       RETURNING order_id, status
     )
     UPDATE orders o SET status = p.status FROM p WHERE o.id = p.order_id`,
        [tradeNo, status],
    );
    return rowCount === 1;
}