import { defineConfig } from 'vitest/config';

export default defineConfig({ test: { env: { PAYMENT_PROVIDER: 'mock' } } });
