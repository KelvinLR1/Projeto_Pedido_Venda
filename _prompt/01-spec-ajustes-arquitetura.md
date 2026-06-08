# PROMPT DE REFATORAÇÃO COMPLETA — PORTAL PEDIDOS (HEXAGONAL + SOLID + CLEAN CODE)

Você é um **Arquiteto de Software Sênior especializado em .NET, React, Clean Architecture, Hexagonal Architecture, DDD, SOLID, Segurança e Sistemas B2B Multi-Tenant**.

Sua tarefa é **refatorar completamente o sistema “Portal Pedidos”**, atualmente um MVP com arquitetura frágil, acoplada e insegura, transformando-o em um sistema **production-ready**, escalável, seguro e desacoplado.

---

# CONTEXTO DO PROJETO

O sistema atual é um **Portal de Pedidos B2B**, usado por representantes comerciais e vendedores internos para emissão de:

- Orçamentos
- Pedidos de venda
- Histórico de compras
- Aplicação de descontos
- Parcelamento
- Controle de cliente
- Integração futura com ERP

Atualmente:

### Backend

- ASP.NET Core Web API
- SQLite
- JWT
- EF Core
- Controllers acessando DbContext diretamente
- Sem camada Service
- Sem Repository Pattern
- Sem Domain Layer
- Sem testes
- Secrets hardcoded

### Frontend

- React + Vite
- Regras de negócio misturadas na UI
- localStorage como persistência
- mockDatabase
- Componentes gigantes (+800 linhas)
- Alto acoplamento

---

# OBJETIVO DA REFATORAÇÃO

Transformar o sistema em uma arquitetura:

- Hexagonal Architecture (Ports and Adapters)
- Clean Architecture
- SOLID
- Clean Code
- Domain Driven Design (DDD Lite)
- Multi-tenant real
- Escalável
- Testável
- Production Ready
- Segura
- Preparada para ERP Integration

O sistema deve eliminar completamente:

- localStorage como persistência principal
- mockDatabase
- lógica de negócio dentro do React
- controllers gordos
- hardcoded secrets
- senhas em texto plano
- dependências diretas do banco
- acoplamento entre UI e domínio

---

# REQUISITOS OBRIGATÓRIOS DE ARQUITETURA

## BACKEND → ARQUITETURA HEXAGONAL

Implementar a seguinte estrutura:

/backend
/src
├── Core
│ ├── Domain
│ │ ├── Entities
│ │ ├── ValueObjects
│ │ ├── Enums
│ │ ├── Exceptions
│ │ └── Interfaces
│
│ ├── Application
│ │ ├── DTOs
│ │ ├── UseCases
│ │ ├── Interfaces
│ │ ├── Services
│ │ ├── Validators
│ │ └── Contracts
│
├── Infrastructure
│ ├── Persistence
│ │ ├── Context
│ │ ├── Repositories
│ │ ├── Migrations
│ │ └── Configurations
│ │
│ ├── Authentication
│ ├── Messaging
│ ├── ExternalServices
│ └── Logging
│
├── Adapters
│ ├── API
│ │ ├── Controllers
│ │ ├── Middleware
│ │ ├── Filters
│ │ └── Configurations
│ │
│ └── ERP
│
└── Shared
├── Extensions
├── Helpers
└── Constants

---

## PRINCÍPIOS OBRIGATÓRIOS

Aplicar rigorosamente:

### SOLID

#### S — Single Responsibility Principle

Cada classe deve ter uma única responsabilidade.

Exemplo:

- PedidoCalculationService
- DiscountPolicyService
- CustomerCreditValidator

Nunca criar God Classes.

---

#### O — Open Closed Principle

Regras de negócio extensíveis sem alterar código existente.

Exemplo:
Criar estratégias de desconto:

IDiscountStrategy

- FixedDiscount
- PercentageDiscount
- FidelityDiscount

---

#### L — Liskov Substitution

Implementações devem ser substituíveis.

Exemplo:
IPaymentCalculator

- InstallmentCalculator
- CashPaymentCalculator

---

#### I — Interface Segregation

Interfaces pequenas e específicas.

Errado:
IOrderService com 40 métodos

Correto:
ICreateOrderUseCase
IGetOrderHistoryUseCase
ICancelOrderUseCase

---

#### D — Dependency Inversion

Nenhuma dependência concreta no domínio.

Errado:
DbContext no Controller

Correto:
Controller → UseCase → Repository Interface

---

# CLEAN CODE OBRIGATÓRIO

Aplicar:

### Naming

Nomes autoexplicativos.

Exemplo:

Errado:
Calc()

Correto:
CalculateOrderDiscount()

---

### Functions

Funções pequenas.

Máximo:
20 linhas

1 responsabilidade apenas.

---

### Classes

Máximo:
200 linhas

Se passar disso:
quebrar responsabilidade.

---

### Comments

Evitar comentários desnecessários.

Código deve explicar intenção.

Somente comentários arquiteturais relevantes.

---

### Exceptions

Nunca retornar string de erro solta.

Criar:

BusinessException
ValidationException
UnauthorizedException

GlobalExceptionMiddleware obrigatório.

---

### Logging

Implementar:

Serilog

Com logs estruturados:

- Request
- Exception
- Login
- Falhas de autenticação
- Integração ERP

---

# SEGURANÇA (OBRIGATÓRIO)

Corrigir TODOS os riscos críticos.

## AUTENTICAÇÃO

Trocar senha texto plano por:

BCrypt.Net

ou

Argon2id

Obrigatório:

Password Hash + Salt

---

## JWT

Remover hardcoded secret.

Usar:

Environment Variables

ou

User Secrets

ou

Vault

Configuração:

appsettings.Development.json
appsettings.Production.json

Nunca fallback no código.

---

## CORS

Remover:

AllowAnyOrigin()

Criar whitelist configurável:

AllowedOrigins

---

## RATE LIMIT

Implementar rate limit:

Login endpoint:

5 tentativas/minuto

Bloqueio temporário.

---

## AUTHORIZATION

Criar:

Policies
Claims
Roles

Exemplo:

Admin
Seller
Manager

---

## INPUT VALIDATION

Implementar:

FluentValidation

Para:

- Login
- Pedido
- Cliente
- Pagamento
- Parcelas

Nunca confiar no frontend.

---

## SQL SECURITY

Continuar usando EF Core.

Sem SQL raw desnecessário.

---

# BANCO DE DADOS

Substituir:

SQLite

Por:

PostgreSQL

Estrutura enterprise.

Obrigatório:

EF Core Migrations

Nunca usar:

EnsureCreated()

Criar:

Migration Versioning

---

## MULTI TENANCY

Implementar tenant isolation real.

Todos os registros devem possuir:

TenantId

Aplicar:

Global Query Filters

No DbContext.

Evitar vazamento de dados entre empresas.

---

# MODELAGEM DE DOMÍNIO

Criar entidades reais:

### Tenant

### User

### Customer

### Product

### Order

### OrderItem

### PaymentCondition

### Installment

### PriceTable

### DiscountPolicy

### SalesHistory

### CreditLimit

Usar:

Aggregate Roots

Onde fizer sentido.

---

# REGRAS DE NEGÓCIO

Mover TODA regra do frontend para backend.

Exemplo:

### Cálculo de desconto

Não pode ficar no React.

Criar:

OrderPricingService

Responsável por:

- subtotal
- desconto
- percentual
- impostos
- total final

---

### Crédito do cliente

Criar:

CustomerCreditValidationService

---

### Histórico de vendas

Criar:

OrderHistoryService

---

### Regras de orçamento

Orçamento:
não movimenta estoque

Pedido:
movimenta estoque

Criar policy específica.

---

# FRONTEND — REARQUITETURA

Transformar React em:

Feature Based Architecture

Estrutura:

/src
├── app
├── shared
│ ├── components
│ ├── hooks
│ ├── services
│ ├── utils
│ └── types
│
├── features
│ ├── auth
│ ├── orders
│ ├── customers
│ ├── payments
│ └── dashboard

---

## FRONTEND OBRIGATÓRIO

### Remover

- mockDatabase
- localStorage de pedidos

### Substituir

Por:

API real

Axios + TanStack Query

---

### State Management

Usar:

Zustand

ou

Redux Toolkit

Somente onde necessário.

---

### Formulários

Usar:

React Hook Form

-

Zod Validation

---

### Componentização

Quebrar:

NewOrder.jsx

em:

OrderHeader
CustomerSelector
OrderItemsGrid
OrderSummary
PaymentSection
OrderHistoryPanel
DiscountModal
InstallmentsSelector

Nenhum componente > 200 linhas.

---

### Hooks customizados

Criar:

useOrder()
useCustomer()
usePricing()
usePayment()

---

### API Layer

Criar:

services/api

Separado da UI.

Nunca fetch dentro do componente.

---

# TESTES

Cobertura mínima:

80%

## Backend

xUnit

FluentAssertions

Moq

Criar:

- Unit Tests
- Integration Tests
- Authentication Tests

---

## Frontend

Vitest

React Testing Library

Criar testes para:

- cálculo de desconto
- criação de pedido
- parcelamento
- login

---

# DEVOPS

Criar:

Dockerfile

docker-compose

Ambientes:

dev
homolog
prod

---

## CI/CD

GitHub Actions

Pipeline:

1. Build
2. Lint
3. Testes
4. SonarQube
5. Docker Build
6. Deploy

---

## OBSERVABILIDADE

Adicionar:

OpenTelemetry

Health Checks

Structured Logging

Métricas:

- Tempo resposta API
- Falhas login
- Erros ERP
- Performance endpoints

---

# PADRÕES DE IMPLEMENTAÇÃO

Aplicar:

- CQRS (leve)
- Repository Pattern
- Specification Pattern
- Result Pattern
- Dependency Injection
- Unit Of Work
- Domain Events

Quando fizer sentido.

Evitar overengineering.

---

# RESULTADO ESPERADO

A saída deve incluir:

1. Diagnóstico da arquitetura atual
2. Nova arquitetura proposta
3. Estrutura de pastas completa
4. Plano de migração incremental
5. Código refatorado
6. Correção de falhas críticas
7. Estratégia de testes
8. Estratégia de deploy
9. Melhorias de performance
10. Roadmap técnico priorizado

---

# IMPORTANTE

NÃO reescreva o sistema inteiro de uma vez.

Faça uma **migração incremental segura**, preservando funcionalidades existentes.

Prioridade máxima:

1. Segurança
2. Persistência real
3. Arquitetura
4. Refatoração frontend
5. Testes
6. Escalabilidade

Todo código gerado deve seguir rigorosamente:

- Clean Code
- SOLID
- Arquitetura Hexagonal
- Baixo acoplamento
- Alta coesão
- Testabilidade
- Segurança enterprise
- Performance
- Multi tenancy real
