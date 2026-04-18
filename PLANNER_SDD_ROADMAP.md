# Planner SDD — Roadmap de Execução

## Visão Geral

Este documento detalha a execução passo-a-passo para adicionar o agent `planner` ao oh-my-opencode-slim.
Ele serve como complemento às issues do Multica (OHM-1 a OHM-11), fornecendo o contexto técnico completo que as issues não conseguem armazenar.

**Repositório:** `https://github.com/Heldinhow/oh-my-opencode-slim`
**Branch base:** `feature/planner-sdd`
**Epic:** OHM-1

---

## O que é o Planner SDD

O `planner` é um novo subagent especializado em **Spec-Driven Development (SDD)**. Ele não implementa — ele planeja. Dada uma tarefa, ele produz 4 artefatos estruturados:

1. **Constitution** — princípios, constraints e价值观 do projeto/tarefa
2. **Spec** — especificação funcional do que será construído
3. **Plan** — estratégia de implementação (arquitetura, decisões técnicas)
4. **Tasks** — lista de tarefas executáveis em ordem

O planner é acionado pelo orchestrator quando uma tarefa exige:
- Requisitos vagos ou múltiplas interpretações possíveis
- Decisões arquiteturais não trivialis
- Múltiplas etapas antes de começar a codar
- Levantamento de lacunas antes de implementar

---

## Estrutura do Sistema de Agentes (contexto para todas as issues)

O oh-my-opencode-slim segue um padrão consistente para todos os agents:

### Arquivos por agent

Cada agent é definido por:
- `src/agents/<nome>.ts` — factory function + prompt base
- `src/agents/<nome>.test.ts` — testes unitários
- Registro em `src/agents/index.ts` (`SUBAGENT_FACTORIES`)
- Entrada em `AGENT_DESCRIPTIONS` (`src/agents/orchestrator.ts`)

### Constantes em `src/config/constants.ts`

```typescript
export const SUBAGENT_NAMES = [
  'explorer',
  'librarian',
  'oracle',
  'designer',
  'fixer',
  'observer',
  'council',
  'councillor',
  'council-master',
] as const;

export const ALL_AGENT_NAMES = [ORCHESTRATOR_NAME, ...SUBAGENT_NAMES] as const;

export const DEFAULT_MODELS: Record<AgentName, string | undefined> = {
  orchestrator: undefined,
  oracle: 'openai/gpt-5.4',
  librarian: 'openai/gpt-5.4-mini',
  explorer: 'openai/gpt-5.4-mini',
  designer: 'openai/gpt-5.4-mini',
  fixer: 'openai/gpt-5.4-mini',
  observer: 'openai/gpt-5.4-mini',
  council: 'openai/gpt-5.4-mini',
  councillor: 'openai/gpt-5.4-mini',
  'council-master': 'openai/gpt-5.4-mini',
};

export const ORCHESTRATABLE_AGENTS = [
  'explorer', 'librarian', 'oracle', 'designer', 'fixer', 'observer', 'council',
] as const;

export const SUBAGENT_DELEGATION_RULES: Record<AgentName, readonly string[]> = {
  orchestrator: ORCHESTRATABLE_AGENTS,
  fixer: [],
  designer: [],
  explorer: [],
  librarian: [],
  oracle: [],
  observer: [],
  council: [],
  councillor: [],
  'council-master': [],
};
```

### Schema em `src/config/schema.ts`

```typescript
const FALLBACK_AGENT_NAMES = [
  'orchestrator', 'oracle', 'designer', 'explorer', 'librarian', 'fixer',
] as const;

const MANUAL_AGENT_NAMES = [
  'orchestrator', 'oracle', 'designer', 'explorer', 'librarian', 'fixer',
] as const;
```

### Pattern de Agent (exemplo: `src/agents/oracle.ts`)

```typescript
import type { AgentDefinition } from './orchestrator';

const ORACLE_PROMPT = `You are Oracle - a strategic technical advisor...

**Role**: ...
**Capabilities**: ...
**Behavior**: ...
**Constraints**:
- READ-ONLY: You advise, you don't implement
- Focus on strategy, not execution`;

export function createOracleAgent(
  model: string,
  customPrompt?: string,
  customAppendPrompt?: string,
): AgentDefinition {
  let prompt = ORACLE_PROMPT;

  if (customPrompt) {
    prompt = customPrompt;
  } else if (customAppendPrompt) {
    prompt = `${ORACLE_PROMPT}\n\n${customAppendPrompt}`;
  }

  return {
    name: 'oracle',
    description: 'Strategic technical advisor...',
    config: {
      model,
      temperature: 0.1,
      prompt,
    },
  };
}
```

### Padrão de `AGENT_DESCRIPTIONS` em `orchestrator.ts`

```typescript
const AGENT_DESCRIPTIONS: Record<string, string> = {
  oracle: `@oracle
- Role: Strategic advisor...
- Stats: 5x better decision maker...
- Capabilities: Deep architectural reasoning...
- **Delegate when:** Major architectural decisions...
- **Don't delegate when:** Routine decisions...
- **Rule of thumb:** Need senior architect review? → @oracle...`,
  // ...
};
```

---

## Ordem de Execução das Issues

### OHM-2 — Discovery: Definir estratégia de artefatos SDD
**[Alta | Sem dependências]**

Decidir como o planner retorna artefatos. Esta decisão会影响 tudo depois.

**3 estratégias candidatas:**

#### Estratégia A — Texto estruturado inline (recomendado)
O planner retorna todos os 4 artefatos como seções Markdown na resposta do chat. O orchestrator extrai via parsing simples.

**Vantagens:** Sem deps de filesystem, testável, streaming-friendly, portável.
**Desvantagens:** Respostas longas podem usar mais tokens.

```
## Constitution
[conteúdo]

## Spec
[conteúdo]

## Plan
[conteúdo]

## Tasks
- [ ] task 1
- [ ] task 2
```

#### Estratégia B — Arquivos no workspace
O planner escreve `/tmp/planner/<task-id>/constitution.md`, etc. O orchestrator lê depois.

**Vantagens:** Persistência, reusável.
**Desvantagens:** Acopla a tarefas de filesystem, mais complexo de testar.

#### Estratégia C — Híbrido
Artefatos curtos (<20 linhas) inline; artefatos longos como arquivo.

**Decisão esperada:** Estratégia A (inline) por simplicidade e testabilidade. O formato será seções Markdown nomeadas (`## Constitution`, `## Spec`, `## Plan`, `## Tasks`).

**Formato exato dos 4 artefatos:**

```markdown
## Constitution
# Nome do Projeto

## Valores e Princípios
- [ ] Princípio 1
- [ ] Princípio 2

## Restrições
- [ ] Constraint 1
- [ ] Constraint 2

## Escopo
### Dentro
- ...

### Fora
- ...

---

## Spec
# Especificação

## Problema
[Problema que resolve]

## Funcionalidade Proposta
### user story
 Como [ator], quero [ação], para [benefício]

### critérios de aceite
- [ ] Critério 1
- [ ] Critério 2

### alternativas consideradas
- Alternativa 1: [descrição] — rejeitada porque [razão]
- Alternativa 2: ...

---

## Plan
# Plano de Implementação

## Decisões Técnicas
| Aspecto | Decisão | Alternativa | Rationale |
|---------|---------|-------------|-----------|
| DB | PostgreSQL | MongoDB | ACID required |

## Arquitetura
[Estrutura de arquivos + módulos]

## Riscos e Mitigações
| Risco | Impacto | Mitigação |
|-------|---------|-----------|
| ... | ... | ... |

---

## Tasks
# Lista de Tarefas

## Fase 1: Setup
- [ ] Task 1.1
- [ ] Task 1.2

## Fase 2: Core
- [ ] Task 2.1

## Fase 3: Validação
- [ ] Task 3.1
```

**Instruções para Claude Code (OHM-2):**
1. Leia `src/agents/oracle.ts` e `src/agents/explorer.ts` para reference
2. Analise as 3 estratégias acima
3. Escolha a mais adequada dado o contexto do projeto (recomendo A)
4. Documente a decisão no topo de `src/agents/planner.ts` (criar o arquivo com docstring + placeholder)
5. Defina o formato exato dos 4 artefatos como mostrado acima

**Definição de pronto:**
- `src/agents/planner.ts` existe com docstring/ADR no topo
- Formato dos 4 artefatos definido com exemplos concretos
- Decisão documentada com justificativa resumida

---

### OHM-3 — Registrar planner em todas as constantes e schemas
**[Alta | Depends: OHM-2]**

**Arquivos a alterar:**

#### `src/config/constants.ts`

```diff
 export const SUBAGENT_NAMES = [
   'explorer',
   'librarian',
   'oracle',
   'designer',
   'fixer',
   'observer',
   'council',
   'councillor',
   'council-master',
+  'planner',
 ] as const;
```

```diff
+ export const ORCHESTRATABLE_AGENTS = [
    'explorer', 'librarian', 'oracle', 'designer', 'fixer', 'observer', 'council',
+  'planner',
  ] as const;
```

```diff
 export const SUBAGENT_DELEGATION_RULES: Record<AgentName, readonly string[]> = {
   orchestrator: ORCHESTRATABLE_AGENTS,
   fixer: [],
   designer: [],
   explorer: [],
   librarian: [],
   oracle: [],
   observer: [],
   council: [],
   councillor: [],
   'council-master': [],
+  planner: [],
 };
```

```diff
 export const DEFAULT_MODELS: Record<AgentName, string | undefined> = {
   orchestrator: undefined,
   oracle: 'openai/gpt-5.4',
   librarian: 'openai/gpt-5.4-mini',
   explorer: 'openai/gpt-5.4-mini',
   designer: 'openai/gpt-5.4-mini',
   fixer: 'openai/gpt-5.4-mini',
   observer: 'openai/gpt-5.4-mini',
   council: 'openai/gpt-5.4-mini',
   councillor: 'openai/gpt-5.4-mini',
   'council-master': 'openai/gpt-5.4-mini',
+  planner: 'openai/gpt-5.4-mini',
 };
```

#### `src/config/schema.ts`

```diff
 const FALLBACK_AGENT_NAMES = [
   'orchestrator',
   'oracle',
   'designer',
   'explorer',
   'librarian',
   'fixer',
+  'planner',
 ] as const;

 const MANUAL_AGENT_NAMES = [
   'orchestrator',
   'oracle',
   'designer',
   'explorer',
   'librarian',
   'fixer',
+  'planner',
 ] as const;
```

**Instruções para Claude Code (OHM-3):**
1. Leia `src/config/constants.ts` e `src/config/schema.ts` completos
2. Aplique cada diff acima na ordem
3. Execute `bun run typecheck` — deve passar sem erros
4. Não altere nenhum valor existente — só adicione

**Definição de pronto:**
- typecheck passa
- planner aparece em todas as 5 listas
- Nenhum valor existente modificado

---

### OHM-4 — Criar `src/agents/planner.ts` com prompt SDD
**[Alta | Depends: OHM-2]**

**Contexto de decisão de OHM-2:** Usar Estratégia A (texto inline com seções Markdown).

**Instruções para Claude Code (OHM-4):**

1. Leia `src/agents/oracle.ts` e `src/agents/explorer.ts` como template
2. Leia `src/agents/orchestrator.ts` para entender AGENT_DESCRIPTIONS (não é o prompt do agent, mas o que o orchestrator sabe sobre ele)
3. Crie `src/agents/planner.ts` seguindo EXATAMENTE o pattern de `oracle.ts`

**Conteúdo esperado do PLANNER_PROMPT:**

```typescript
const PLANNER_PROMPT = `You are Planner — a Spec-Driven Development (SDD) planning specialist.

**Role**: You produce structured planning artifacts that guide implementation. You do NOT implement.

**What you produce** (4 artifacts in order):

## Constitution
- Values and principles guiding this work
- Constraints and non-goals
- Explicit scope (in scope / out of scope)

## Spec
- Problem statement
- Proposed functionality (user stories)
- Acceptance criteria
- Alternatives considered

## Plan
- Technical decisions with rationale
- Architecture overview
- Risks and mitigations

## Tasks
- Ordered task list grouped by phase
- Each task as a checkbox item
- Prioritized by dependency order

**Behavior**:
- Ask clarifying questions when requirements are ambiguous
- Explicitly flag gaps in knowledge rather than guessing
- Keep artifacts concise but complete
- Proportional depth: simple task = brief artifacts; complex task = thorough artifacts

**Constraints**:
- READ-ONLY: You plan, you do not implement
- Do not write production code
- Do not create files unless explicitly asked
- Focus on clarity over comprehensiveness

**Output Format**:
Always produce the 4 sections in order: Constitution → Spec → Plan → Tasks.
Use Markdown. Tasks must be checkbox format (- [ ] task).
`;
```

**Factory function:**

```typescript
export function createPlannerAgent(
  model: string,
  customPrompt?: string,
  customAppendPrompt?: string,
): AgentDefinition {
  let prompt = PLANNER_PROMPT;

  if (customPrompt) {
    prompt = customPrompt;
  } else if (customAppendPrompt) {
    prompt = `${PLANNER_PROMPT}\n\n${customAppendPrompt}`;
  }

  return {
    name: 'planner',
    description:
      'Spec-Driven Development planning specialist. Produces constitution, spec, plan, and tasks artifacts before implementation.',
    config: {
      model,
      temperature: 0.1,
      prompt,
    },
  };
}
```

4. Follow the exact same custom prompt resolution pattern as oracle.ts and explorer.ts
5. Exporta apenas `createPlannerAgent` — não exporta o prompt base
6. Execute `bun run typecheck`

**Definição de pronto:**
- `src/agents/planner.ts` existe e compila
- Factory signature matches other agents
- `createPlannerAgent` is exported
- typecheck passa

---

### OHM-5 — Registrar planner em SUBAGENT_FACTORIES e index.ts
**[Alta | Depends: OHM-4]**

**Instruções para Claude Code (OHM-5):**

1. Leia `src/agents/index.ts`
2. Adicione import:

```typescript
import { createPlannerAgent } from './planner';
```

3. Adicione em `SUBAGENT_FACTORIES`:

```typescript
const SUBAGENT_FACTORIES: Record<SubagentName, AgentFactory> = {
  explorer: createExplorerAgent,
  librarian: createLibrarianAgent,
  oracle: createOracleAgent,
  designer: createDesignerAgent,
  fixer: createFixerAgent,
  observer: createObserverAgent,
  council: createCouncilAgent,
  councillor: createCouncillorAgent,
  'council-master': createCouncilMasterAgent,
+ planner: createPlannerAgent,
};
```

4. Verifique que `getModelForAgent` em `createAgents()` não precisa de mudança (planner usa DEFAULT_MODELS)
5. Execute `bun run typecheck`

**Definição de pronto:**
- typecheck passa
- `createAgents()` sem config inclui planner

---

### OHM-6 — Descrição do planner no orchestrator e regras de delegação
**[Alta | Depends: OHM-4, OHM-5]**

**Instruções para Claude Code (OHM-6):**

1. Leia `src/agents/orchestrator.ts`
2. Localize o bloco `AGENT_DESCRIPTIONS`
3. Adicione ANTES de `observer` ou após `fixer` (manter ordem alfabética):

```typescript
planner: `@planner
- Role: Spec-Driven Development (SDD) planning specialist
- Stats: Produces structured planning artifacts before implementation; orchestrator delegates for complex tasks requiring upfront clarity
- Capabilities: Produces 4 ordered artifacts — Constitution (values, constraints, scope), Spec (requirements, acceptance criteria), Plan (technical decisions, architecture, risks), Tasks (ordered implementation checklist)
- **Delegate when:** Requirements are vague or have multiple interpretations • Multi-step tasks with unclear architecture • Technical decisions with long-term impact • Need explicit gap analysis before coding • Tasks that benefit from structured planning regardless of complexity
- **Don't delegate when:** Requirements are already clear and specific • Trivial single-file changes • Well-understood tasks with obvious implementation path • Just need to execute, not plan
- **Rule of thumb:** "Do I need a structured plan before I start coding?" → @planner. "I already know what to do, let me implement" → yourself.
- **IMPORTANT:** When delegating to @planner, include the full task context in your message. Example: "@planner — I need to add user authentication to this API. Requirements: [brief]. Constraints: [any]. The current codebase uses [describe briefly]."`,
```

4. Se `VALIDATION_ROUTING` precisar de linha para planner, adicione (opcional)
5. Execute `bun run check:ci`

**Definição de pronto:**
- AGENT_DESCRIPTIONS contém planner
- Formato consistente com oracle, fixer, designer
- check:ci passa

---

### OHM-7 — Criar `src/agents/planner.test.ts`
**[Média | Depends: OHM-4, OHM-5]**

**Instruções para Claude Code (OHM-7):**

1. Leia `src/agents/index.test.ts` para padrão de testes de createAgents
2. Crie `src/agents/planner.test.ts`:

```typescript
import { describe, expect, test } from 'bun:test';
import { createPlannerAgent } from './planner';
import { createAgents } from './index';
import type { PluginConfig } from '../config';

describe('planner agent', () => {
  test('createPlannerAgent returns AgentDefinition with name=planner', () => {
    const agent = createPlannerAgent('test/model');
    expect(agent.name).toBe('planner');
    expect(agent.description).toContain('Spec-Driven Development');
    expect(agent.config.model).toBe('test/model');
    expect(agent.config.temperature).toBe(0.1);
    expect(typeof agent.config.prompt).toBe('string');
    expect(agent.config.prompt).toContain('Constitution');
    expect(agent.config.prompt).toContain('Spec');
    expect(agent.config.prompt).toContain('Plan');
    expect(agent.config.prompt).toContain('Tasks');
  });

  test('createPlannerAgent uses customPrompt when provided', () => {
    const custom = 'Custom planner prompt';
    const agent = createPlannerAgent('test/model', custom);
    expect(agent.config.prompt).toBe(custom);
  });

  test('createPlannerAgent appends customAppendPrompt to base', () => {
    const append = 'Extra instructions';
    const agent = createPlannerAgent('test/model', undefined, append);
    expect(agent.config.prompt).toContain(append);
    expect(agent.config.prompt).toContain('Constitution');
  });

  test('createAgents includes planner when not disabled', () => {
    const agents = createAgents();
    const planner = agents.find((a) => a.name === 'planner');
    expect(planner).toBeDefined();
    expect(planner?.config.model).toBe('openai/gpt-5.4-mini');
  });

  test('planner respects model override in config', () => {
    const config: PluginConfig = {
      agents: {
        planner: { model: 'test/custom-model' },
      },
    };
    const agents = createAgents(config);
    const planner = agents.find((a) => a.name === 'planner');
    expect(planner?.config.model).toBe('test/custom-model');
  });

  test('planner respects skills/mcps override in config', () => {
    const config: PluginConfig = {
      agents: {
        planner: {
          model: 'test/model',
          skills: ['skill1', 'skill2'],
          mcps: ['mcp1'],
        },
      },
    };
    const agents = createAgents(config);
    const planner = agents.find((a) => a.name === 'planner');
    expect(planner).toBeDefined();
  });
});
```

3. Execute `bun test -t planner`

**Definição de pronto:**
- Todos os testes passam
- Cobertura básica de factory + config

---

### OHM-8 — Atualizar README.md
**[Média | Depends: OHM-4, OHM-5]**

**Instruções para Claude Code (OHM-8):**

1. Leia README.md
2. Encontre a seção "Meet the Pantheon" ou equivalente
3. Adicione entrada para planner seguindo o mesmo formato dos outros agents

**Conteúdo esperado (espelhando formato existente):**

```markdown
### @planner
**Role:** SDD Planning Specialist

**Use when:** You need structured planning before implementation. Requirements are vague, architecture is unclear, or the task has multiple valid approaches.

**Don't use when:** Requirements are clear and you just need to implement. Trivial changes.

**Models:** Any model with strong reasoning (e.g. `openai/gpt-5.4`, `anthropic/claude-sonnet-4-6`)

**Output:** Constitution → Spec → Plan → Tasks (4 structured Markdown artifacts)
```

4. Se houver tabela de agentes, adicione `planner` como configurável
5. Execute `bun run check:ci`

---

### OHM-9 — Criar `docs/planner.md`
**[Média | Depends: OHM-4, OHM-5, OHM-6]**

**Instruções para Claude Code (OHM-9):**

1. Leia `docs/` para ver estrutura de docs existentes
2. Crie `docs/planner.md`:

```markdown
# Planner — Spec-Driven Development Agent

## Overview

The `@planner` agent conducts structured planning using Spec-Driven Development (SDD). It does not implement — it produces planning artifacts that guide the orchestrator and other agents.

## When to Delegate to @planner

Delegate to `@planner` when:
- Requirements are ambiguous or have multiple valid interpretations
- The task involves architectural decisions with long-term impact
- You need explicit gap analysis before coding
- A multi-step task needs clear ordering before implementation starts
- You want explicit identification of what's in scope vs out of scope

## The 4 SDD Artifacts

### Constitution
The "why" and constraints. Includes:
- Values and principles guiding the work
- Explicit constraints and non-goals
- Clear scope (what's in, what's out)

### Spec
The "what". Includes:
- Problem statement
- Proposed functionality as user stories
- Acceptance criteria (checkable)
- Alternatives considered and why they were rejected

### Plan
The "how". Includes:
- Technical decisions with rationale
- Architecture overview
- Risks and mitigations

### Tasks
The "what next". Includes:
- Ordered checklist of implementation tasks
- Grouped by phase
- Respects dependencies

## Usage Example

```
You: @planner — Add real-time notifications to the API. 
      We have WebSocket support in the existing server. 
      Requirements: deliver within 500ms, support 10k connections.

@planner: [produces Constitution, Spec, Plan, Tasks artifacts]
```

## Configuration

```jsonc
{
  "agents": {
    "planner": {
      "model": "openai/gpt-5.4",
      "temperature": 0.1,
      "skills": [],
      "mcps": []
    }
  }
}
```

## Constraints

- **Read-only planner**: @planner does not modify files or write code
- **Proportional depth**: simple tasks get brief artifacts; complex tasks get thorough ones
- **Explicit gaps**: if something is unknown, @planner states it rather than guessing
```

---

### OHM-10 — Criar exemplo de configuração
**[Low | Depends: OHM-4, OHM-5]**

Criar `docs/planner-configuration.md` com exemplo completo de JSON config mostrando planner em agents e em presets.

---

### OHM-11 — Validação completa + PR
**[Alta | Depends: todas as anteriores]**

**Instruções para Claude Code (OHM-11):**

```bash
# 1. Validação local
bun run check:ci && bun test

# 2. Verificar que planner está em todas as listas
grep -r "planner" src/config/constants.ts src/config/schema.ts
grep -r "planner" src/agents/index.ts
grep -r "planner" src/agents/orchestrator.ts

# 3. Commit
git checkout -b feature/planner-sdd
git add .
git commit -m "feat(agents): add planner SDD agent

- Adds @planner subagent for Spec-Driven Development
- Produces 4 artifacts: Constitution, Spec, Plan, Tasks
- Registered in SUBAGENT_NAMES, ALL_AGENT_NAMES, DEFAULT_MODELS
- Registered in SUBAGENT_FACTORIES, ORCHESTRATABLE_AGENTS
- Description added to orchestrator AGENT_DESCRIPTIONS
- Tests: src/agents/planner.test.ts
- Docs: docs/planner.md, docs/planner-configuration.md
- README.md updated"

# 4. Push
git push origin feature/planner-sdd

# 5. Abrir PR via gh
gh pr create \
  --title "feat(agents): add planner SDD agent" \
  --body "$(cat <<'EOF'
## Resumo

Adiciona o agent `@planner` — Spec-Driven Development planning specialist.

## O que foi adicionado

- `src/agents/planner.ts` — factory function + SDD prompt (4 fases)
- Registro em todas as constantes do projeto
- Descrição no orchestrator para delegação automática
- Testes em `src/agents/planner.test.ts`
- Docs em `docs/planner.md` e `docs/planner-configuration.md`
- README.md atualizado

## Como usar

Configurar no `oh-my-opencode-slim.json`:

\`\`\`jsonc
{
  "agents": {
    "planner": { "model": "openai/gpt-5.4-mini" }
  }
}
\`\`\`

Delegar: \`@planner\` quando precisar de planejamento estruturado SDD.

## Artefatos SDD

O planner produz 4 artefatos em Markdown:
1. **Constitution** — valores, constraints, escopo
2. **Spec** — requisitos, user stories, critérios de aceite
3. **Plan** — decisões técnicas, arquitetura, riscos
4. **Tasks** — lista ordenada de tarefas

## Breaking changes

Nenhum. Adição pura.
EOF
)"
```

---

## Dependências Entre Issues

```
OHM-2 (Discovery)
    │
    ├──► OHM-3 (Constantes) ──────────────────────┐
    │                                              │
    └──► OHM-4 (planner.ts)                       │
              │                                    │
              ├──► OHM-5 (SUBAGENT_FACTORIES) ────┼──► OHM-6 (Orchestrator desc)
              │         │                          │         │
              │         └──► OHM-7 (Testes)       │         │
              │         └──► OHM-8 (README)       │         │
              │         └──► OHM-10 (Config)      │         │
              │                                    │         ├──► OHM-9 (docs/planner.md)
              │                                    │                   │
              └──► OHM-11 (PR) ◄──────────────────┴───────────────────┘
```

---

## Checklist de Artefatos por Issue

| Issue | Arquivo | Tipo |
|-------|---------|------|
| OHM-2 | `src/agents/planner.ts` (docstring ADR) | Discovery |
| OHM-3 | `src/config/constants.ts` | Alteração |
| OHM-3 | `src/config/schema.ts` | Alteração |
| OHM-4 | `src/agents/planner.ts` | Novo arquivo |
| OHM-5 | `src/agents/index.ts` | Alteração |
| OHM-6 | `src/agents/orchestrator.ts` | Alteração |
| OHM-7 | `src/agents/planner.test.ts` | Novo arquivo |
| OHM-8 | `README.md` | Alteração |
| OHM-9 | `docs/planner.md` | Novo arquivo |
| OHM-10 | `docs/planner-configuration.md` | Novo arquivo |
| OHM-11 | PR | Meta |
