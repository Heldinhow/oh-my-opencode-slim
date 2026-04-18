# Planner SDD - Implementation Backlog

## Open Issues

---

### [ISSUE-001] Implement agent registration

**Status**: Backlog
**Priority**: P1
**Phase**: Phase 1

**Objective**: Register the planner agent in the system.

**Scope**:
- Create `src/agents/planner.ts` with minimal agent definition
- Add to `SUBAGENT_FACTORIES` in `src/agents/index.ts`
- Add to `SUBAGENT_NAMES` and `ALL_AGENT_NAMES` in `src/config/constants.ts`
- Add to `AGENT_DESCRIPTIONS` in `src/agents/orchestrator.ts`
- Update `oh-my-opencode-slim.schema.json`
- Note: planner is **enabled by default** (not in `DEFAULT_DISABLED_AGENTS`)

**Out of scope**:
- SDD prompt implementation
- Skill creation
- Tests

**Files/areas impacted**:
- `src/agents/planner.ts` (new)
- `src/agents/index.ts`
- `src/config/constants.ts`
- `src/agents/orchestrator.ts`
- `oh-my-opencode-slim.schema.json`

**Acceptance criteria**:
- `npm run build` succeeds
- Agent `planner` appears in agent list
- Agent is enabled by default

---

### [ISSUE-002] Define TypeScript types for SDD artifacts

**Status**: Backlog
**Priority**: P1
**Phase**: Phase 1

**Objective**: Define type-safe structures for planner output and artifacts.

**Scope**:
- Define `PlannerOutput` interface (summary + file paths)
- Define `ConstitutionFragment` interface
- Define `FeatureSpec` interface
- Define `ImplementationPlan` interface
- Define `TaskList` interface
- Define supporting types: `UserStory`, `Requirement`, `SuccessCriteria`, `Task`

**Out of scope**:
- Implementation of artifact generation
- File I/O logic

**Files/areas impacted**:
- `src/agents/planner.ts`

**Acceptance criteria**:
- All artifact types are defined with TypeScript
- No use of `any` types
- Types match the Markdown templates in design doc

---

### [ISSUE-003] Implement SDD prompt for planner

**Status**: Backlog
**Priority**: P1
**Phase**: Phase 2

**Objective**: Implement the 4-phase SDD workflow in the planner's system prompt.

**Scope**:
- Write `PLANNER_PROMPT` constant with:
  - Role definition (SDD planning specialist who writes files)
  - 4-phase workflow explanation (constitution, specify, plan, tasks)
  - File output instructions (write to `.omc/plans/<session_id>/`)
  - Artifact templates for: `constitution.md`, `spec.md`, `plan.md`, `tasks.md`
  - Delegation guidelines (@explorer for codebase, @librarian for docs)
  - One complete worked example with all 4 artifact files
- Export as `PLANNER_PROMPT`
- Support filesystem override via `planner.md` / `planner_append.md`

**Out of scope**:
- Examples beyond the one included in prompt

**Files/areas impacted**:
- `src/agents/planner.ts`

**Acceptance criteria**:
- Prompt includes all 4 phases with clear instructions
- Output templates match the design doc exactly
- Planner is instructed to write real files (not just return strings)
- Example demonstrates complete artifact generation for all 4 files
- Files are written to `.omc/plans/<session_id>/`

---

### [ISSUE-004] Configure delegation rules

**Status**: Backlog
**Priority**: P1
**Phase**: Phase 3

**Objective**: Configure how planner delegates to other agents.

**Scope**:
- Set `SUBAGENT_DELEGATION_RULES['planner'] = ['explorer', 'librarian']`
- Set `DEFAULT_MODELS['planner'] = 'openai/gpt-5.4'`
- Set `DEFAULT_AGENT_MCPS['planner'] = ['websearch', 'context7', 'grep_app']`

**Out of scope**:
- Testing delegation (separate issue)
- Skill configuration

**Files/areas impacted**:
- `src/config/constants.ts`
- `src/config/agent-mcps.ts`

**Acceptance criteria**:
- Planner can successfully delegate to explorer
- Planner can successfully delegate to librarian
- Planner CANNOT delegate to fixer or other execution agents

---

### [ISSUE-005] Create /plan skill

**Status**: Backlog
**Priority**: P2
**Phase**: Phase 4

**Objective**: Allow users to invoke planner via skill command.

**Scope**:
- Add skill definition to `src/cli/skills.ts`:
  - `name`: "plan"
  - `repo`: this repo
  - `skillName`: "plan"
  - `allowedAgents`: ['orchestrator']
  - `description`: "Invoke SDD planner for formal spec-driven planning. Writes constitution.md, spec.md, plan.md, and tasks.md to .omc/plans/<session_id>/."
- Skill delegates via `background_task(agent: "planner", ...)`

**Out of scope**:
- Skill documentation
- Advanced skill customization

**Files/areas impacted**:
- `src/cli/skills.ts`

**Acceptance criteria**:
- Skill appears in skill list
- `/plan [description]` starts a planner task
- Result includes file paths to generated artifacts

---

### [ISSUE-006] Write planner unit tests

**Status**: Backlog
**Priority**: P2
**Phase**: Phase 5

**Objective**: Ensure planner works correctly via automated tests.

**Scope**:
- Create `src/agents/planner.test.ts`
- Test artifact file creation (constitution.md, spec.md, plan.md, tasks.md)
- Test that prompt includes all required sections
- Test delegation rule enforcement
- Mock tests for agent behavior

**Out of scope**:
- Integration tests with real API calls
- E2E user journey tests

**Files/areas impacted**:
- `src/agents/planner.test.ts` (new)
- `src/agents/planner.ts`

**Acceptance criteria**:
- `npm test` passes
- Coverage for key planner behaviors
- No flakiness in mock-based tests

---

### [ISSUE-007] Document planner in AGENTS.md

**Status**: Backlog
**Priority**: P2
**Phase**: Phase 6

**Objective**: Add planner to the main agents documentation.

**Scope**:
- Add planner entry to `AGENTS.md`:
  - Description of role (SDD planning specialist)
  - When to use (complex features requiring formal planning)
  - How to invoke (skill or orchestrator delegation)
  - Output format summary (4 files in `.omc/plans/<session_id>/`)
- Add planner to agent table

**Out of scope**:
- Tutorial content
- Advanced usage patterns

**Files/areas impacted**:
- `AGENTS.md`

**Acceptance criteria**:
- Planner is documented alongside existing agents
- Usage guidance is clear

---

### [ISSUE-008] Add planner configuration docs

**Status**: Backlog
**Priority**: P3
**Phase**: Phase 6

**Objective**: Document planner configuration options.

**Scope**:
- Add planner section to `docs/configuration.md`:
  - Configuration options (model, temperature, enabled)
  - Example configuration
  - Interaction with delegation rules

**Out of scope**:
- Troubleshooting guide
- Performance tuning

**Files/areas impacted**:
- `docs/configuration.md`

**Acceptance criteria**:
- Configuration options are documented
- Example is accurate and works

---

### [ISSUE-009] Create planner examples document

**Status**: Backlog
**Priority**: P3
**Phase**: Phase 6

**Objective**: Provide usage examples for the planner.

**Scope**:
- Create `docs/planner-sdd-examples.md`
- Include 3 complete examples:
  1. Simple: "Plan a REST API endpoint"
  2. Medium: "Plan user authentication"
  3. Complex: "Plan a multi-feature module"
- Show input, SDD artifacts produced (4 files), and how to use output

**Out of scope**:
- Video or interactive tutorials
- Performance benchmarks

**Files/areas impacted**:
- `docs/planner-sdd-examples.md` (new)

**Acceptance criteria**:
- Examples are realistic and reproducible
- Output artifacts match design doc format

---

### [ISSUE-010] Final integration smoke tests

**Status**: Backlog
**Priority**: P1
**Phase**: Phase 7

**Objective**: Verify planner works end-to-end.

**Scope**:
- Run smoke tests:
  1. "Plan a REST API" → produces valid `spec.md`
  2. "Plan authentication" → produces valid `plan.md`
  3. "Plan feature with 3 user stories" → produces `tasks.md` with phases
- Verify `npm run build` succeeds
- Verify `npm run lint` passes
- Verify no regression in existing agents
- Verify 4 artifact files are created per session

**Out of scope**:
- Load testing
- Performance profiling

**Files/areas impacted**:
- CI pipeline (if exists)

**Acceptance criteria**:
- All smoke tests pass
- Build and lint clean
- No existing functionality broken
- All 4 files created: constitution.md, spec.md, plan.md, tasks.md

---

## Closed Issues

*(None yet - all issues are backlog)*

---

## Decision Log

Updated to reflect user decisions:

| Decision | Choice | Rationale | Ticket |
|----------|--------|-----------|--------|
| Artifact format | **D - Real files** | Persistent, reviewable, speckit-compatible | ISSUE-003 |
| Artifact location | `.omc/plans/<session_id>/` | Follows existing `.omc/` convention | - |
| Return to orchestrator | **A - BackgroundTask.result** | Summary with file paths | ISSUE-003 |
| Planner model | `openai/gpt-5.4` | Strategic planning benefits from capable model | ISSUE-004 |
| Default state | **A - Enabled** | Planner is opt-out, not opt-in | ISSUE-001 |
| Planner delegation | **B - explorer, librarian** | Research-first, no execution | ISSUE-004 |
| Prompt style | **A - TypeScript constant** | Matches existing agent pattern | ISSUE-003 |
| Skill invocation | **A - /plan skill** | Natural command for planning | ISSUE-005 |

### Key Changes from Original Plan

1. **Artifact format**: Changed from inline Markdown string → real files written to `.omc/plans/<session_id>/`
2. **Default state**: Changed from disabled → enabled by default
3. **Prompt scope**: Updated to include file-writing instructions for all 4 artifact types
4. **Skill result**: Now returns file paths, not inline content
5. **ISSUE-003 scope**: Expanded to include file output instructions
6. **ISSUE-010 acceptance criteria**: Added check for 4 files created

---

## Dependencies

```
ISSUE-001 (Agent Registration)
    │
    ├── ISSUE-002 (Types)
    │
    ├── ISSUE-003 (SDD Prompt + File Writing)
    │
    ├── ISSUE-004 (Delegation Rules)
    │       └── ISSUE-005 (Skill)
    │
    ├── ISSUE-006 (Tests)
    │
    └── ISSUE-007 (Docs AGENTS.md)
            │
            ├── ISSUE-008 (Config Docs)
            │
            └── ISSUE-009 (Examples)
                    │
                    └── ISSUE-010 (Final Validation)
```

**Critical path**: ISSUE-001 → ISSUE-002 → ISSUE-003 → ISSUE-004 → ISSUE-010

---

## Technical Notes

### File Writing Behavior

The planner writes files using the Write tool to:
```
.omc/plans/<session_id>/constitution.md
.omc/plans/<session_id>/spec.md
.omc/plans/<session_id>/plan.md
.omc/plans/<session_id>/tasks.md
```

The `<session_id>` should be the `parentSessionId` from the background task context.

### Session ID Resolution

When the planner executes as a background task:
- `parentSessionId` is available from `toolContext.sessionId`
- Planner uses this to construct the output path

### Background Task Result Format

```typescript
interface PlannerTaskResult {
  summary: string;
  artifacts: {
    constitution: string;  // file path
    spec: string;          // file path
    plan: string;          // file path
    tasks: string;         // file path
  };
  nextRecommendedAction: string;
}
```

The result is serialized as a Markdown summary with file paths for human readability.
