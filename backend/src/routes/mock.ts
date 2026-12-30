import { Router } from 'express';
import { z } from 'zod';
import { applyPaymentStatus } from '../services/payments';

// Faz o papel do webhook na simulação. Só existe com PAYMENT_PROVIDER=mock.
export const mock = Router();

const body = z.object({ status: z.enum(['paid', 'cancelled', 'failed']) });

mock.post('/payments/:tradeNo', async (req, res) => {
    const parsed = body.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: 'Status inválido' });
        return;
    }
    const changed = await applyPaymentStatus(req.params.tradeNo, parsed.data.status);
    if (!changed) {
        res.status(409).json({ error: 'Pagamento inexistente ou já finalizado' });
        return;
    }
    res.json({ status: parsed.data.status });
});