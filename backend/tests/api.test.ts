import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { db } from '../src/db';

const buyer = { productId: 1, quantity: 2, name: 'Maria Teste', email: 'maria@teste.com', cpf: '529.982.247-25' };

afterAll(() => db.end());

describe('pedidos e pagamentos', () => {
    it('calcula o total no backend e ignora preço enviado', async () => {
        const res = await request(app).post('/api/orders').send({ ...buyer, totalCents: 1 });
        expect(res.status).toBe(201);
        expect(res.body.totalCents).toBe(7980);
    });

    it('rejeita CPF inválido', async () => {
        const res = await request(app).post('/api/orders').send({ ...buyer, cpf: '111.111.111-11' });
        expect(res.status).toBe(400);
    });

    it('não duplica pagamento nem altera um já finalizado', async () => {
        const order = await request(app).post('/api/orders').send(buyer);
        const url = `/api/orders/${order.body.id}/payment`;
        const first = await request(app).post(url);
        const second = await request(app).post(url);
        expect(second.body.tradeNo).toBe(first.body.tradeNo);

        const mockUrl = `/api/mock/payments/${first.body.tradeNo}`;
        expect((await request(app).post(mockUrl).send({ status: 'paid' })).status).toBe(200);
        expect((await request(app).post(mockUrl).send({ status: 'failed' })).status).toBe(409);
        expect((await request(app).get(`/api/orders/${order.body.id}`)).body.status).toBe('paid');
    });
});