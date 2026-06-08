# Relatório Final de Análise do Projeto "Portal Pedidos"

Este relatório técnico aborda a arquitetura, estrutura, segurança e qualidade do sistema "Portal Pedidos" com base na auditoria realizada sobre a base de código (Backend em C# / Frontend em React).

---

## Resumo Executivo

O **Portal Pedidos** é uma aplicação web (provavelmente para B2B) voltada para a criação e emissão de orçamentos e pedidos de venda. Ele possui uma frente visual baseada em React e um backend embrionário em C# (ASP.NET Core). Atualmente, a aplicação apresenta características de um Produto Mínimo Viável (MVP) ou de um sistema em estágio inicial, visto que a comunicação entre o frontend e o backend ainda é parcial, e muitas regras de negócio no frontend (como o carrinho de pedidos e histórico) dependem de dados *mockados* (mockDatabase) e armazenamento local (localStorage).

## Etapa 1 — Visão Geral do Projeto

- **Objetivo do sistema:** Facilitar a criação de orçamentos e pedidos de venda para clientes B2B.
- **Problema que resolve:** Eliminar processos manuais na emissão de pedidos, integrando futuramente com um ERP.
- **Tipo de projeto:** Dashboard / Sistema Interno / SaaS (Multi-tenant básico).
- **Público-alvo:** Representantes comerciais, vendedores internos e distribuidores.
- **Principais funcionalidades:** 
  - Login Multi-tenant.
  - Seleção de clientes e tipos de documentos (Orçamento vs Pedido).
  - Carrinho de compras com histórico, aplicação de descontos e cálculos dinâmicos.
  - Configuração de parcelas e meios de pagamento.
- **Fluxo principal:** Login -> Busca de cliente -> Inserção de itens (com ou sem histórico) -> Configuração de Pagamento -> Finalização (sincronização com ERP).
- **Regras de negócio:** Orçamentos não movimentam estoque; descontos limitados a 100%; controle de limite de crédito por cliente (atualmente mockado).

---

## Etapa 2 — Mapeamento da Estrutura

O projeto adota uma separação monolítica entre frontend (SPA) e backend (API).

```text
/c:/dev/Projeto_Pedido_Venda
├── backend/                  # ASP.NET Core Minimal/Web API
│   ├── Controllers/          # Ex: AuthController.cs (Endpoints)
│   ├── Data/                 # Ex: LocalDbContext.cs (Config EF Core SQLite)
│   ├── Models/               # Ex: Tenant.cs, Usuario.cs (Entidades do Domínio)
│   ├── Program.cs            # Entrypoint (Injeção de dependência, JWT, SQLite)
│   └── PortalPedidos.API.csproj 
└── frontend/                 # Vite + React SPA
    ├── src/
    │   ├── components/       # Componentes reusáveis (Ex: TopNav.jsx)
    │   ├── data/             # Dados estáticos/mockados (mockDatabase)
    │   ├── pages/            # Telas da aplicação (Dashboard, Login, NewOrder)
    │   ├── App.jsx           # Roteamento raiz
    │   └── main.jsx          # Entrypoint React
    ├── package.json          # Dependências Node.js
    └── vite.config.js        # Build e Dev Server
```

**Responsabilidades:**
- **Backend:** Fornece APIs RESTful. No momento, gerencia apenas Autenticação (JWT) e Tenants via SQLite local. O entrypoint prevê hospedar o frontend estático via `UseStaticFiles()`.
- **Frontend:** Consome APIs e orquestra o estado do usuário, além de renderizar as telas interativas.

---

## Etapa 3 — Análise de Arquitetura

- **Arquitetura usada:** Arquitetura Modular simples (Backend: MVC/Web API Padrão | Frontend: SPA baseada em Componentes). 
- **Padrões de projeto:** Controller-Service-Repository (parcialmente, pois o `AuthController` acessa diretamente o DbContext, configurando um "Fat Controller").
- **Acoplamento:** Alto no backend (Controllers acessam EF Core diretamente) e no frontend (Lógica de negócio misturada fortemente na UI em `NewOrder.jsx`).
- **Problemas arquiteturais:** A ausência de uma camada de `Services` no backend fere o princípio de Responsabilidade Única (SRP). O frontend sofre do mesmo problema, lidando com lógica complexa de carrinho, cálculos de descontos e manipulação do DOM em componentes de apresentação.

**Nota Técnica da Arquitetura: 4.0 / 10**

---

## Etapa 4 — Análise do Banco de Dados

- **Banco Utilizado:** SQLite (Arquivo local `portalpedidos.db`).
- **Estrutura e ORM:** Entity Framework Core gerando tabelas via Code-First (`EnsureCreated()`).
- **Relacionamentos:** `Tenant` possui um 1:N com `Usuario`.
- **Índices e Constraints:** Chave única (Unique Index) para `Tenant.Codigo` e `TenantId + Login` para Usuários.
- **Problemas:** 
  - SQLite local em um ambiente de API de produção concorrente pode gerar gargalos de escrita e problemas de lock (`database is locked`).
  - O uso de `EnsureCreated()` ao invés de Migrations (`dotnet ef migrations`) impede evolução e versionamento contínuo de banco de dados.

---

## Etapa 5 — Segurança

**Auditoria de Segurança:**
> [!CAUTION]
> **Riscos Críticos Encontrados:**
> 1. **Secrets Hardcoded:** A chave JWT (`Jwt:Key`) tem fallback direto no código: `"chave_secreta_super_segura_portal_pedidos_123"`. Isso é extremamente perigoso.
> 2. **Senhas em Texto Plano / Hashing ausente:** O `AuthController.cs` verifica senhas com `user.SenhaHash != request.Senha`, tratando hashes como texto plano ou não utilizando BCrypt/Argon2.
> 3. **CORS Permissivo:** `AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader()` habilitado globalmente (`AllowAll`).

- **Rate Limit:** Não implementado, abrindo porta para ataques de força bruta no endpoint de login.
- **SQL Injection:** Mitigado parcialmente pelo uso do EF Core LINQ.

---

## Etapa 6 — Qualidade de Código

- **O que está bom:** 
  - A separação de responsabilidades no React usando React Router e roteamento de páginas é decente. 
  - Interfaces fluidas, UX elaborada no frontend com uso de iconografia (Lucide-React).
- **O que está ruim:** 
  - **NewOrder.jsx (Frontend):** É um componente "Deus" (God Object) com +800 linhas. Mistura UI, cálculos de carrinho, busca, estado de histórico e persistência no localStorage.
  - **Falta de Injeção de Interfaces:** O backend não possui Repositórios/Interfaces, acoplando `LocalDbContext` diretamente nos endpoints.
  - **Falta de DTOs Genéricos:** Retornos de erro e sucesso estão com objetos anônimos não tipados.
- **Falta do SOLID:** SRP (Responsabilidade Única) violado no frontend e backend.

---

## Etapa 7 — Performance

- O sistema frontend depende ativamente do `localStorage` para a listagem e armazenamento de pedidos emitidos ("custom_orders"). À medida que os dados crescem (centenas de pedidos), ler/escrever objetos JSON imensos causará travamentos de Main Thread (UI blocking).
- Queries pesadas no Backend: Nenhuma evidenciada ainda pois o banco é quase vazio, mas a falta de paginação (e a potencial falta de Async Streams) pesará caso tabelas de Pedidos sejam adicionadas ao SQLite.

---

## Etapa 8 — DevOps e Infraestrutura

- **Maturidade da Infraestrutura:** Baixíssima (Inexistente).
- Não há Dockerfile, pipelines de CI/CD (GitHub Actions/GitLab CI), Kubernetes ou observabilidade (como Serilog/OpenTelemetry).
- A aplicação é construída prevendo rodar como um **Windows Service** (`builder.Host.UseWindowsService()`), indicando provável deployment manual On-Premise (Servidor Windows físico do cliente), em vez de uma abordagem Cloud Native escalável.

---

## Etapa 9 — Testes

> [!WARNING]
> **Risco Alto:** O sistema possui **0% de cobertura de testes**. 
Não foram encontrados projetos xUnit/NUnit no backend e nenhum setup de Jest/Cypress no frontend. Funcionalidades críticas como o cálculo de descontos em itens do pedido (`NewOrder.jsx`) estão altamente propensas a quebras silenciosas.

---

## Etapa 10 — Dívida Técnica (Resumo Executivo)

| Prioridade | Problema | Impacto | Esforço |
| ---------- | -------- | ------- | ------- |
| **Alta** | Hashes de senhas não implementados (TextPlain) | Crítico | Baixo |
| **Alta** | Chaves e Segredos Hardcoded (JWT) | Crítico | Baixo |
| **Alta** | Troca do DB (SQLite para PostgreSQL/SQLServer) | Alto | Médio |
| **Alta** | Migração do frontend p/ usar chamadas à API (Axios) | Alto | Difícil |
| **Média** | Refatoração do `NewOrder.jsx` (dividir componentes) | Médio | Médio |
| **Média** | Implementação de EF Migrations (Remover EnsureCreated) | Médio | Baixo |
| **Média** | Implementar Injeção de Serviço/DTOs no Controller | Baixo | Médio |
| **Média** | Pipeline de deploy e conteinerização (Docker) | Alto | Médio |
| **Baixa** | Adicionar testes unitários (Vitest/xUnit) | Alto | Difícil |

---

## Etapas Finais

### Pontos Fortes
- Design moderno do frontend (UX/UI muito amigável com suporte a rascunhos em grids de múltiplos itens).
- Autenticação por JWT já estruturada (base).
- Suporte a multi-tenancy (Empresas/Tenant).

### Pontos Fracos
- Fortemente ancorado em dados falsos no Frontend (`mockDatabase`).
- Segurança extremamente falha no tratamento de chaves e senhas.
- Arquitetura pouco escalável (SQLite em Windows Services e forte acoplamento no código).

### Nota Geral do Projeto

- **Arquitetura:** 4.0
- **Segurança:** 2.0
- **Escalabilidade:** 3.0
- **Performance:** 7.0 (Por ser rodado 100% no cliente atualmente)
- **Organização:** 5.0
- **Qualidade do código:** 4.0
- **Produção:** 1.0 (Completamente inadequado para produção atual)

### Conclusão Técnica

**O projeto está: DE ALTO RISCO E REQUER REFATORAÇÃO.**

Apesar de a interface do usuário estar visualmente bem acabada, a fundação sistêmica está num formato de protótipo de MVP. É imperativo resolver os riscos de segurança (hashing, JWT key, CORS) e finalizar a integração real dos endpoints (criar, listar e gravar Pedidos no DB com persistência de verdade, abandonando o localStorage) antes que este sistema chegue perto de um ambiente produtivo B2B.
