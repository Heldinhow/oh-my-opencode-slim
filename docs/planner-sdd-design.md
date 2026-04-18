# Planner SDD Design

## Overview

The `planner` is a new subagent specialized in formal spec-driven planning using Spec-Driven Development (SDD) principles. It produces structured artifacts (constitution, spec, plan, tasks) as **real files** in `.omc/plans/<session_id>/`, serving as input for execution agents like `fixer`.

## Architecture

### Agent Profile

| Property | Value |
|----------|-------|
| Name | `planner` |
| Mode | `subagent` |
| Default model | `openai/gpt-5.4` |
| Temperature | `0.1` |
| Default enabled | **true** (always available) |
| Default MCPs | `websearch`, `context7`, `grep_app` |
| Delegation | `explorer`, `librarian` (read-only research) |
| File writes | **Yes** — writes artifacts to `.omc/plans/<session_id>/` |

### Responsibility Boundary

**Planner DOES:**
- Analyze requirements and produce SDD artifacts as **real files**
- Delegate to `explorer` for codebase research
- Delegate to `librarian` for external docs research
- Write: `Constitution.md`, `Spec.md`, `Plan.md`, `Tasks.md`
- Return a summary via `BackgroundTask.result` with file paths

**Planner DOES NOT:**
- Write production code (only spec/plan documents)
- Execute shell commands
- Edit production source files
- Invoke `fixer`, `executor`, or any code-writing tools
- Implement what it plans

### SDD Workflow

The planner implements a 4-phase SDD cycle:

```
┌─────────────────────────────────────────────────────────────┐
│  CONSTITUTION          Specify           Plan           Tasks │
│  ─────────────    ─────────────    ─────────────    ───────── │
│  Extract max 5    User stories     Technical       Phase-based │
│  governing        FR-###           approach        breakdown  │
│  principles       Acceptance       Constitution    with [P]   │
│                   criteria         check           markers   │
└─────────────────────────────────────────────────────────────┘
```

### File Output Structure

When the planner runs, it creates:

```
.omc/plans/<session_id>/
├── constitution.md   # Governing principles
├── spec.md           # Feature specification
├── plan.md           # Implementation plan
└── tasks.md          # Task breakdown
```

## Artifacts

### Constitution Fragment

```markdown
# Constitution Fragment: [feature-name]

## Principles (max 3-5)
1. **[Principle Name]**: [One-line description]
2. **[Principle Name]**: [One-line description]

## Constraints
- [Constraint 1]
- [Constraint 2]

## Governance
- Alterations require: [condition]
```

### Feature Spec

```markdown
# Feature Spec: [feature-name]

## Metadata
- Branch: `[###-feature-name]`
- Status: Draft | In Review | Approved
- Priority: P1 (critical) | P2 (important) | P3 (nice-to-have)

## User Stories

### US1: [Title]
**Given** [context]
**When** [action]
**Then** [outcome]

Acceptance Criteria:
- [Criterion 1]
- [Criterion 2]

## Requirements

- FR-001: [Functional requirement]
- FR-002: [Functional requirement]

## Success Criteria

- SC-001: [Measurable outcome]
- SC-002: [Measurable outcome]

## Key Entities

| Entity | Attributes | Relationships |
|--------|------------|---------------|
| [Name] | [attrs] | [rels] |

## Assumptions

- [Assumption 1]
- [Assumption 2]
```

### Implementation Plan

```markdown
# Implementation Plan: [feature-name]

## Summary
[Brief description of what to build and why]

## Technical Context
- Language: [version]
- Framework: [name@version]
- Dependencies: [list with purpose]
- Storage: [data persistence approach]
- Testing: [test strategy]

## Constitution Check
- [ ] [Principle 1 from constitution]
- [ ] [Principle 2 from constitution]
- ⚠️ [Violation with justification if any]

## Project Structure

```
[feature-name]/
├── src/
│   └── [structure]
├── tests/
│   └── [structure]
└── [other files]
```

## Complexity Notes
[Constitution violations requiring explicit approval]
```

### Task List

```markdown
# Task List: [feature-name]

## Phase 1: Setup (prerequisites)
- [T1.1] [[P]] [US?] Description @ [file path]

## Phase 2: Foundational (blocking)
- [T2.1] [[P]] [US1] Description @ [file path]
- [T2.2] [[S]] [US1] Description @ [file path] (sequential to T2.1)

## Phase 3: [Feature Area]
- [T3.1] [[P]] [US2] Description @ [file path]

Legend:
- [[P]] = Can run in parallel with other [P] tasks
- [[S]] = Must run sequentially (depends on previous)
- [US?] = Cross-cutting, no specific user story
- [US1/US2] = Belongs to user story
```

## Integration

### Orchestrator Delegation

The orchestrator delegates to planner via:

```
background_task(
  description="Plan SDD for [feature]",
  prompt="Analyze and plan the following feature:\n\n[description]\n\nWrite constitution.md, spec.md, plan.md, and tasks.md to .omc/plans/<session_id>/.",
  agent="planner"
)
```

### Skill Invocation

Users can invoke directly via:

```
/plan [feature description]
```

Which internally calls `background_task(agent: "planner", ...)`.

### Result Processing

The planner returns a `BackgroundTask.result` string containing:

```
SDD Planning complete for [feature-name]

Artifacts written to .omc/plans/<session_id>/:
- constitution.md
- spec.md
- plan.md
- tasks.md

Summary:
[3-5 sentence executive summary of the plan]

Next recommended action:
[What to do with these artifacts - e.g., "Hand to fixer for implementation"]
```

The consuming agent (orchestrator, fixer, or user) reads the artifact files directly.

## Delegation Rules

| Agent | Can delegate to |
|-------|----------------|
| orchestrator | all except councillor, council-master |
| planner | explorer, librarian |
| fixer | (none - leaf) |
| explorer | (none - leaf) |
| librarian | (none - leaf) |

## Configuration

```typescript
// agents configuration in oh-my-opencode-slim.jsonc
{
  "agents": {
    "planner": {
      "model": "openai/gpt-5.4",        // optional override
      "temperature": 0.1,               // optional override
      "enabled": true                   // default: true
    }
  }
}
```

## Prompt Structure

The planner's system prompt includes:

1. **Role definition**: Specialist in formal spec-driven planning who writes artifact files
2. **SDD principles**: Explanation of the 4-phase workflow
3. **File output**: Instructions to write to `.omc/plans/<session_id>/`
4. **Artifact templates**: Templates for each file type
5. **Constraints**: What the planner must NOT do (no production code)
6. **Delegation guidelines**: When to use @explorer vs @librarian
7. **Examples**: One complete example of each artifact file

## Why This Design?

### File-Based Artifacts
By writing real files to `.omc/plans/`, the planner enables:
- Persistent artifacts that survive session end
- User review and manual editing
- Integration with external tools (spec-kit, etc.)
- Clear separation between planning and execution

### Research-First
Allowing delegation to `explorer` and `librarian` ensures the planner has context before producing artifacts. Planning without research produces poor specs.

### Enabled by Default
Unlike observer which is disabled by default, the planner is always available because formal planning is a common workflow that users opt into via `/plan`.

### Phase Markers in Tasks
The `[[P]]` / `[[S]]` markers in task lists enable:
- Parallel execution planning by orchestrator
- Clear dependency visualization
- Independent testing of parallel task groups

### Speckit Compatibility
The file structure (`.omc/plans/` vs `.specify/`) follows the existing `.omc/` convention while being conceptually aligned with spec-kit's approach. Users can reference `.omc/plans/` artifacts when using spec-kit commands.
