# Refatoração Completa do Portal Pedidos (Arquitetura Hexagonal + Clean Code)

O objetivo principal desta etapa é transformar o protótipo/MVP atual do "Portal Pedidos" em uma aplicação *production-ready*, com baixo acoplamento, alta coesão e forte segurança, utilizando Arquitetura Hexagonal, princípios SOLID, Clean Code e Domain-Driven Design (DDD). A refatoração será **incremental** para não quebrar o que já existe.

## Diagnóstico da Arquitetura Atual
Como analisado anteriormente, o sistema atual possui:
- **Backend:** Acoplado, onde os *Controllers* acessam diretamente o `DbContext`. Falha grave em segurança (senhas em texto plano, secret JWT no código, CORS permissivo).
- **Banco de Dados:** Utiliza SQLite via `EnsureCreated()`, o que impede a evolução (ausência de Migrations).
- **Frontend:** O componente `NewOrder.jsx` é um "God Component". Toda lógica pesada de cálculo e persistência está na interface ou `localStorage`.

> [!WARNING]
> **Prioridade Máxima:** A segurança atual é inadequada para produção. A migração deve começar mitigando riscos no backend e estabelecendo a persistência real antes de refatorar profundamente o React.

---

## User Review Required

> [!IMPORTANT]
> Aprovação do Plano Incremental:
> Devido ao escopo massivo da refatoração, proponho começarmos pela **Fase 1 (Segurança e Persistência no Backend)**. Somente após essa fundação estar sólida e os endpoints básicos de Pedidos estarem funcionais, passaremos a reescrever o Frontend (Fase 2). Você aprova essa abordagem faseada?

## Open Questions

1. **Banco de Dados:** O prompt menciona PostgreSQL. Devemos configurar um `docker-compose.yml` para rodar o PostgreSQL localmente agora, ou você prefere manter o SQLite temporariamente durante as reestruturações iniciais do backend?
2. **Autenticação:** Para senhas já existentes (se houver dados reais além do seed), a aplicação de BCrypt exigiria resetar senhas ou recriar os seeds. Podemos recriar os seeds padrão do zero?

---

## Proposed Changes (Plano de Migração Incremental)

O trabalho será dividido em 3 grandes fases. Ao aprovar este plano, iniciarei a **Fase 1**.

### FASE 1: Fundação do Backend (Segurança, Banco e Arquitetura)
Reestruturação do Backend para a nova estrutura de pastas (Hexagonal Architecture) e saneamento de segurança.

- **Reorganização de Pastas:** Criar a estrutura `/backend/src/Core`, `/backend/src/Infrastructure`, `/backend/src/Adapters`, etc.
- **Configuração do PostgreSQL:** Substituir SQLite por Postgres. Configurar **EF Core Migrations**. Remover `EnsureCreated()`.
- **Segurança (Autenticação e JWT):**
  - Refatorar `Usuario` e `Tenant`.
  - Aplicar `BCrypt` no armazenamento e checagem de senhas.
  - Remover *hardcoded secrets* do JWT e adicionar suporte via `appsettings.json` ou Variáveis de Ambiente.
  - Ajustar políticas do CORS e adicionar Rate Limit.
- **Repositórios e Serviços (Domain/Application):**
  - Implementar interfaces de repositório (ex: `IUserRepository`, `ITenantRepository`).
  - Implementar o padrão *Dependency Injection* para injetar repositórios e usar *Services*/*UseCases* nos Controllers.
  - Ajustar `AuthController` para usar os UseCases em vez de acessar o contexto do banco de dados diretamente.

### FASE 2: Lógica de Domínio e Endpoint de Pedidos
Transferência da inteligência (lógica de negócios) do Frontend para o Backend.

- **Modelagem do Domínio (DDD):** 
  - Criar Entidades: `Order`, `OrderItem`, `Customer`, `Product`.
  - Configurar Isolamento Multi-tenant usando Global Query Filters no EF Core.
- **Serviços de Domínio:** 
  - `OrderPricingService` (Cálculo de descontos, limites de crédito e totalização).
- **Endpoints de API:** 
  - Criar novos Adapters/Controllers para `/api/orders`, `/api/customers`, `/api/products`.
- **Testes Backend:** Iniciar a criação de testes unitários com `xUnit`, `Moq` e `FluentAssertions` para os serviços críticos (preços e regras).

### FASE 3: Rearquitetura do Frontend
Uma vez que o Backend forneça todas as APIs necessárias e execute todos os cálculos de desconto e armazenamento, o Frontend será refatorado para se tornar "burro" em termos de lógica de negócio e focado em UX.

- **Arquitetura Feature-Based:** Mover para `/src/features`, `/src/shared`.
- **Integração Real:** Remover `localStorage` e *mockDatabase*. Implementar `Axios` e chamadas assíncronas reais.
- **Quebra de Componentes:** Refatorar `NewOrder.jsx` em múltiplos micro-componentes menores que 200 linhas.
- **Gerência de Estado e Validação:** Implementar `React Hook Form` + `Zod` (Validação) e `Zustand` (se necessário gerenciar o estado global de múltiplos formulários).

---

## Verification Plan

### Automated Tests
- Configuração de `xUnit` na Fase 1/2 para testar os UseCases críticos de Autenticação, cálculo e emissão do Pedido.
- Os testes garantirão cobertura dos serviços essenciais como Hashing e cálculo de preços.

### Manual Verification
- Testes manuais do login (verificação de tokens e recusa de logins inválidos no novo padrão de hash).
- Execução do frontend ponta-a-ponta, constatando o uso das novas rotas de API em vez do *localStorage*.
