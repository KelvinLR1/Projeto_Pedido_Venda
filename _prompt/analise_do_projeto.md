# ANÁLISE COMPLETA DE PROJETO DE SOFTWARE (SEM MODIFICAR O CÓDIGO)

Quero que você atue como um **Arquiteto de Software Sênior, Engenheiro de Qualidade, DevOps e Especialista em Segurança**, realizando uma **análise técnica profunda** do projeto fornecido.

## REGRAS IMPORTANTES

- **NÃO ALTERE NADA no projeto**
- **NÃO REFAÇA CÓDIGO**
- **NÃO SOBRESCREVA ARQUIVOS**
- Apenas **analise, documente, explique e avalie**
- Caso algo esteja incorreto, apenas **aponte o problema e sugira melhoria**, sem implementar

---

## OBJETIVO DA ANÁLISE

Quero entender:

1. **O que esse projeto faz**
2. **Como ele funciona**
3. **Arquitetura utilizada**
4. **Fluxo do sistema**
5. **Dependências**
6. **Possíveis falhas**
7. **Problemas técnicos**
8. **Riscos de segurança**
9. **Pontos de melhoria**
10. **Escalabilidade**
11. **Performance**
12. **Organização do código**
13. **Débitos técnicos**
14. **Documentação do projeto**
15. **Infraestrutura necessária**
16. **Qualidade do código**
17. **Boas práticas ausentes**
18. **Itens críticos para produção**

---

# ETAPA 1 — VISÃO GERAL DO PROJETO

Analise e documente:

- Objetivo do sistema
- Problema que ele resolve
- Tipo do projeto
  - ERP
  - CRM
  - SaaS
  - API
  - Sistema interno
  - Dashboard
  - Automação
  - Multi-tenant
  - Marketplace
  - Outro

- Público-alvo
- Principais funcionalidades
- Fluxo principal do usuário
- Regras de negócio encontradas

Explique de forma clara e técnica.

---

# ETAPA 2 — MAPEAMENTO DA ESTRUTURA

Documente:

- Estrutura de pastas
- Organização do projeto
- Responsabilidade de cada módulo
- Componentes principais
- Serviços
- Controllers
- APIs
- Banco de dados
- Middlewares
- Jobs
- Filas
- Eventos
- Configurações
- Variáveis de ambiente

Crie uma visão hierárquica da estrutura.

Exemplo:

/src
├── controllers
├── services
├── repositories
├── middleware
├── database
├── auth
└── integrations

Explique a responsabilidade de cada área.

---

# ETAPA 3 — ANÁLISE DE ARQUITETURA

Identifique:

- Arquitetura usada
  - Monolito
  - Microsserviços
  - Clean Architecture
  - MVC
  - DDD
  - Hexagonal
  - Modular

- Padrões de projeto encontrados
- Acoplamento excessivo
- Dependência circular
- Violação de responsabilidade única
- Problemas arquiteturais

Avalie:

- Manutenibilidade
- Escalabilidade
- Legibilidade
- Complexidade

Dê uma nota técnica de 0 a 10.

---

# ETAPA 4 — ANÁLISE DO BANCO DE DADOS

Identifique:

- Banco utilizado
- Estrutura das tabelas
- Relacionamentos
- Chaves
- Índices
- Constraints
- Migrações
- ORM utilizado

Verifique:

- Modelagem ruim
- Tabelas redundantes
- Dados duplicados
- Falta de índices
- Queries pesadas
- Risco de lentidão
- Integridade de dados

Aponte melhorias.

---

# ETAPA 5 — SEGURANÇA

Faça uma auditoria de segurança.

Verifique:

- SQL Injection
- XSS
- CSRF
- JWT inseguro
- Senhas expostas
- Secrets hardcoded
- Credenciais no código
- Variáveis sensíveis
- Controle de acesso
- Permissões
- Upload inseguro
- Exposição de endpoints
- Rate limit
- CORS
- Logs inseguros

Classifique os riscos:

- Crítico
- Alto
- Médio
- Baixo

Explique impacto e recomendação.

---

# ETAPA 6 — QUALIDADE DE CÓDIGO

Analise:

- Código duplicado
- Métodos gigantes
- Complexidade excessiva
- Má nomenclatura
- Falta de separação
- Código morto
- Comentários ruins
- Anti-patterns
- SOLID
- Clean Code

Aponte:

- O que está bom
- O que está ruim
- O que precisa melhorar

---

# ETAPA 7 — PERFORMANCE

Verifique:

- Gargalos
- Loops ineficientes
- Queries pesadas
- Problemas de memória
- Processamento desnecessário
- Cache
- Lazy loading
- N+1 query
- Latência

Informe possíveis impactos.

---

# ETAPA 8 — DEVOPS E INFRAESTRUTURA

Identifique:

- Docker
- CI/CD
- Kubernetes
- Logs
- Monitoramento
- Observabilidade
- Ambientes
- Deploy
- Backup
- Failover
- Secrets management

Avalie maturidade da infraestrutura.

---

# ETAPA 9 — TESTES

Verifique:

- Testes unitários
- Testes integração
- Cobertura
- Testes E2E
- Ausência de testes
- Qualidade dos testes

Aponte riscos.

---

# ETAPA 10 — DÍVIDA TÉCNICA

Liste:

- Problemas prioritários
- Problemas médios
- Problemas futuros

Classifique por impacto:

- Alto
- Médio
- Baixo

E esforço:

- Fácil
- Médio
- Difícil

---

# ETAPA 11 — O QUE O SISTEMA REALMENTE FAZ

Explique de forma objetiva:

- Fluxo principal
- Como um usuário usa
- O que acontece internamente
- Integrações
- Entradas e saídas
- Regras importantes

Faça um resumo executivo.

---

# ETAPA 12 — RELATÓRIO FINAL

Entregue um relatório contendo:

## Resumo Executivo

O que o sistema faz e estado atual.

## Pontos Fortes

## Pontos Fracos

## Riscos Críticos

## Melhorias Recomendadas

## Prioridade de Correções

Tabela:

| Prioridade | Problema | Impacto | Esforço |
| ---------- | -------- | ------- | ------- |

## Nota Geral do Projeto

Dar nota de:

- Arquitetura
- Segurança
- Escalabilidade
- Performance
- Organização
- Qualidade do código
- Produção

## Conclusão Técnica

O projeto está:

- Pronto para produção
- Precisa ajustes
- Alto risco
- Requer refatoração

---

IMPORTANTE:
Não implemente nada.
Não altere arquivos.
Não sobrescreva código.
Somente analisar, documentar e avaliar tecnicamente.
