# Loja do Dev

Loja virtual com checkout Pix, feita para o desafio Full Stack Júnior. O objetivo é demonstrar o fluxo completo: escolher um produto, criar o pedido, iniciar o pagamento e consultar o status.

## Tecnologias e arquitetura

React, TypeScript e Vite no frontend; Node.js, Express, TypeScript e Zod no backend; PostgreSQL; Vitest e Supertest; Docker Compose.

No backend, `routes` trata o HTTP, `services` concentra as regras e o SQL, e `gateway` isola a integração de pagamento.

## Como executar

Requisitos: Node.js 22 e Docker.

```bash
docker compose up -d --build        # banco e API em http://localhost:3000
cd frontend && npm install && npm run dev   # http://localhost:5173
```

Para rodar a API fora do Docker:

```bash
docker compose up -d db
cd backend
cp .env.example .env
npm install
npm run dev
```

Sem Docker: crie o banco `loja`, execute `psql -d loja -f backend/db/schema.sql` e ajuste a `DATABASE_URL`.

### Variáveis de ambiente

| Variável | Uso |
|---|---|
| `PORT` | porta da API |
| `DATABASE_URL` | conexão com o PostgreSQL |
| `FRONTEND_URL` | origem liberada no CORS |
| `PAYMENT_PROVIDER` | `mock` habilita a rota de simulação |
| `VITE_API_URL` | endereço da API usado pelo frontend |

## Pagamento: SIMULAÇÃO

**Nenhuma gateway real está integrada e nenhum dinheiro é movimentado.** Solicitei o sandbox da Pagsmile por e-mail e WhatsApp e não recebi resposta até a entrega. No Juntos Se Faz fiz o cadastro, mas a liberação das credenciais exige um Pix de R$ 8,90, que optei por não pagar. Por isso usei a simulação prevista no enunciado.

1. `POST /api/orders` cria o pedido (`pending`), com o total calculado no backend.
2. `POST /api/orders/:id/payment` cria um único pagamento por pedido.
3. `POST /api/mock/payments/:tradeNo` faz o papel do webhook (`paid`, `cancelled` ou `failed`).
4. O frontend consulta o pedido a cada 3 segundos enquanto estiver pendente.

Só pagamentos pendentes mudam de status. Os botões de simulação aparecem apenas com `npm run dev`.

## API

| Método e rota | Sucesso | Erros |
|---|---|---|
| `GET /api/products` | 200 | 500 |
| `POST /api/orders` | 201 | 400, 404, 500 |
| `GET /api/orders/:id` | 200 | 404, 500 |
| `POST /api/orders/:id/payment` | 200 | 404, 500 |
| `POST /api/mock/payments/:tradeNo` | 200 | 400, 409, 500 |

```
GET /api/products
200 [{"id":1,"name":"Caneca Dev","description":"Caneca de cerâmica de 350 ml","priceCents":3990}]

POST /api/orders
{"productId":1,"quantity":2,"name":"Maria Teste","email":"maria@teste.com","cpf":"529.982.247-25"}
201 {"id":"<uuid>","status":"pending","totalCents":7980}

GET /api/orders/<uuid>
200 {"id":"<uuid>","status":"pending","quantity":2,"totalCents":7980,"createdAt":"2026-12-29T17:09:30.614Z"}

POST /api/orders/<uuid>/payment
200 {"tradeNo":"mock_<uuid>","qrCode":"PIX-SIMULADO-mock_<uuid>","status":"pending"}

POST /api/mock/payments/mock_<uuid>
{"status":"paid"}
200 {"status":"paid"}
```

## Testes

Com o banco no ar e o `.env` configurado: `cd backend && npm test`. Os testes gravam pedidos no banco local.

## Uso de inteligência artificial

Usei o Claude (Anthropic) no planejamento, na modelagem do banco e para gerar o código do backend e do frontend, os testes, a configuração Docker e este README, além de apoio na correção de erros de execução.

Validação manual feita por mim: aprovação, cancelamento e falha, CPF inválido, recarga da tela de status, backend fora do ar e layout em modo celular.

## Limitações e próximos passos

Sem autenticação; CPF salvo sem criptografia; a rota de simulação é aberta. Próximos passos: integrar a gateway real com validação de assinatura do webhook e publicar na AWS (EC2 e RDS).