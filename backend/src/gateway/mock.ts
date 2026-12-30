import { randomUUID } from 'node:crypto';

// SIMULAÇÃO: nenhum dinheiro é movimentado. Será trocada pela Pagsmile.
export async function createPixCharge(_orderId: string, _totalCents: number) {
    const tradeNo = `mock_${randomUUID()}`;
    return { tradeNo, qrCode: `PIX-SIMULADO-${tradeNo}` };
}