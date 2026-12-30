import cors from 'cors';
import 'dotenv/config';
import express, { type ErrorRequestHandler } from 'express';
import { mock } from './routes/mock';
import { orders } from './routes/orders';
import { products } from './routes/products';

export const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL ?? 'http://localhost:5173' }));
app.use(express.json({ limit: '10kb' }));

app.use('/api/products', products);
app.use('/api/orders', orders);
if (process.env.PAYMENT_PROVIDER === 'mock') app.use('/api/mock', mock);

const onError: ErrorRequestHandler = (err, _req, res, _next) => {
    const status = err.status && err.status < 500 ? err.status : 500;
    if (status === 500) console.error(err);
    res.status(status).json({ error: status === 500 ? 'Erro interno' : 'Requisição inválida' });
};
app.use(onError);