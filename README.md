
# Portal Pedidos

Aplicacao de pedidos com backend ASP.NET Core, PostgreSQL e frontend React/Vite.

## Ambiente local

1. Suba o banco:

```bash
docker compose up -d
```

2. Inicie o backend:

```bash
dotnet run --project backend/PortalPedidos.API.csproj
```

3. Inicie o frontend:

```bash
cd frontend
npm run dev
```

## Acesso inicial

- Empresa: `DEMO`
- Usuario: `admin`
- Senha: `123456`

## Configuracao

O arquivo `backend/appsettings.json` nao guarda segredos reais. Para desenvolvimento, os valores locais ficam em `backend/appsettings.Development.json`. Em producao, configure:

- `ConnectionStrings__DefaultConnection`
- `Jwt__Key`
- `Jwt__Issuer`
- `Jwt__Audience`
