import { Router } from 'express';
import { db } from '../db';

export const products = Router();

products.get('/', async (_req, res) => {
    const { rows } = await db.query(
        'SELECT id, name, description, price_cents AS "priceCents" FROM products ORDER BY id',
    );
    res.json(rows);
});