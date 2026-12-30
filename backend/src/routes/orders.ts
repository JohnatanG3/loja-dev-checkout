import { Router } from 'express';
import { z } from 'zod';
import { createOrder, findOrder, orderSchema } from '../services/orders';
import { startPayment } from '../services/payments';

export const orders = Router();

orders.post('/', async (req, res) => {
    const parsed = orderSchema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: 'Dados inválidos', fields: parsed.error.flatten().fieldErrors });
        return;
    }
    const order = await createOrder(parsed.data);
    if (!order) {
        res.status(404).json({ error: 'Produto não encontrado' });
        return;
    }
    res.status(201).json(order);
});

orders.get('/:id', async (req, res) => {
    const id = z.string().uuid().safeParse(req.params.id);
    const order = id.success ? await findOrder(id.data) : undefined;
    if (!order) {
        res.status(404).json({ error: 'Pedido não encontrado' });
        return;
    }
    res.json(order);
});

orders.post('/:id/payment', async (req, res) => {
    const id = z.string().uuid().safeParse(req.params.id);
    const payment = id.success ? await startPayment(id.data) : undefined;
    if (!payment) {
        res.status(404).json({ error: 'Pedido não encontrado' });
        return;
    }
    res.json(payment);
});