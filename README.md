# Loja do Dev

Loja virtual full stack com checkout Pix **simulado**. É um projeto pessoal para praticar o fluxo completo de uma compra: escolher o produto, criar o pedido, iniciar o pagamento e acompanhar o status.

## Funcionalidades

- Catálogo de produtos e checkout com validação de dados
- Total calculado no backend
- Um único pagamento por pedido, sem alteração depois de finalizado
- Status em tempo quase real (aprovado, cancelado ou falha)
- Layout responsivo
- Testes da API e ambiente com Docker Compose

## Tecnologias

- **Frontend:** React, TypeScript e Vite
- **Backend:** Node.js, Express, TypeScript e Zod
- **Banco de dados:** PostgreSQL
- **Testes e infraestrutura:** Vitest, Supertest e Docker Compose

No backend, `routes` trata o HTTP, `services` concentra as regras e o SQL, e `gateway` isola o pagamento.

## Como executar

Requisitos: Node.js 22 e Docker.

```bash
docker compose up -d --build                 # banco e API em http://localhost:3000
cd frontend && npm install && npm run dev    # http://localhost:5173
```

Para rodar a API fora do Docker:

```bash
docker compose up -d db
cd backend
cp .env.example .env
npm install
npm run dev
```

### Variáveis de ambiente

| Variável | Uso |
|---|---|
| `PORT` | porta da API |
| `DATABASE_URL` | conexão com o PostgreSQL |
| `FRONTEND_URL` | origem liberada no CORS |
| `PAYMENT_PROVIDER` | `mock` habilita a rota de simulação |
| `VITE_API_URL` | endereço da API usado pelo frontend |

## Pagamento simulado

Nenhuma gateway real está integrada e nenhum dinheiro é movimentado.

1. O pedido é criado como `pending`.
2. A API gera um código Pix fictício.
3. A rota de simulação faz o papel do webhook (`paid`, `cancelled` ou `failed`).
4. O frontend consulta o pedido a cada 3 segundos enquanto estiver pendente.

Os botões de simulação aparecem apenas com `npm run dev`.

## API

| Método e rota | Sucesso | Erros |
|---|---|---|
| `GET /api/products` | 200 | 500 |
| `POST /api/orders` | 201 | 400, 404, 500 |
| `GET /api/orders/:id` | 200 | 404, 500 |
| `POST /api/orders/:id/payment` | 200 | 404, 500 |
| `POST /api/mock/payments/:tradeNo` | 200 | 400, 409, 500 |

Exemplo de criação de pedido:

```
POST /api/orders
{"productId":1,"quantity":2,"name":"Maria Teste","email":"maria@teste.com","cpf":"529.982.247-25"}

201 {"id":"<uuid>","status":"pending","totalCents":7980}
```

## Testes

Com o banco no ar e o `.env` configurado:

```bash
cd backend && npm test
```

Os testes gravam pedidos no banco local.

## Próximos passos

- Integrar uma gateway real com validação de assinatura do webhook
- Adicionar autenticação e proteger o CPF armazenado
- Rodar os testes com GitHub Actions
- Publicar na AWS (EC2 e RDS)
