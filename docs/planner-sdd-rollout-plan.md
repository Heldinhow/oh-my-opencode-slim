# Planner SDD Rollout Plan

## Rollout Strategy

Phased rollout to minimize risk and gather feedback.

### Phase 0: Design Review (current)

- [x] Architecture reviewed
- [x] Decision log documented (updated with file-based artifacts)
- [x] Integration points identified
- [x] Backlog created (updated)

**Exit criteria**: Design approved for implementation

---

## Implementation Phases

### Phase 1: Agent Registration

**Goal**: Make `planner` visible in the system without functionality.

| Step | Action | File |
|------|--------|------|
| 1.1 | Create stub `src/agents/planner.ts` | `src/agents/planner.ts` |
| 1.2 | Register in `SUBAGENT_FACTORIES` | `src/agents/index.ts` |
| 1.3 | Add constants (names, models) | `src/config/constants.ts` |
| 1.4 | Add agent description | `src/agents/orchestrator.ts` |
| 1.5 | Add to JSON schema | `oh-my-opencode-slim.schema.json` |
| 1.6 | Run build to verify | `npm run build` |

**Exit criteria**: Agent appears in `createAgents()` output without errors

---

### Phase 2: SDD Prompt Implementation

**Goal**: Implement the core SDD workflow in the planner's prompt.

| Step | Action | File |
|------|--------|------|
| 2.1 | Write `PLANNER_PROMPT` constant with 4-phase structure | `src/agents/planner.ts` |
| 2.2 | Include artifact templates (constitution, spec, plan, tasks) | `src/agents/planner.ts` |
| 2.3 | Add file-writing instructions (.omc/plans/<session_id>/) | `src/agents/planner.ts` |
| 2.4 | Add delegation guidelines | `src/agents/planner.ts` |
| 2.5 | Add one complete example | `src/agents/planner.ts` |
| 2.6 | Test prompt locally with sample input | Manual test |

**Exit criteria**: Prompt produces well-structured Markdown artifacts as files

---

### Phase 3: Delegation Configuration

**Goal**: Configure how planner interacts with other agents.

| Step | Action | File |
|------|--------|------|
| 3.1 | Set `SUBAGENT_DELEGATION_RULES['planner'] = ['explorer', 'librarian']` | `src/config/constants.ts` |
| 3.2 | Set `DEFAULT_MODELS['planner'] = 'openai/gpt-5.4'` | `src/config/constants.ts` |
| 3.3 | Set `DEFAULT_AGENT_MCPS['planner']` | `src/config/agent-mcps.ts` |
| 3.4 | Verify delegation restrictions | Manual test |

**Exit criteria**: Planner can research but cannot execute

---

### Phase 4: Skill Invocation

**Goal**: Allow users to invoke planner directly.

| Step | Action | File |
|------|--------|------|
| 4.1 | Create skill definition for `/plan` | `src/cli/skills.ts` |
| 4.2 | Register `planner` in `recommendedAgents` | `src/cli/skills.ts` |
| 4.3 | Document skill in `docs/skills.md` | `docs/skills.md` |
| 4.4 | Test skill invocation | Manual test |

**Exit criteria**: `/plan [task]` starts a planner background task

---

### Phase 5: Testing

**Goal**: Ensure planner works correctly and doesn't break existing flow.

| Step | Action | File |
|------|--------|------|
| 5.1 | Create `src/agents/planner.test.ts` | `src/agents/planner.test.ts` |
| 5.2 | Test artifact file creation | `src/agents/planner.test.ts` |
| 5.3 | Test delegation rules | `src/agents/planner.test.ts` |
| 5.4 | Run `npm test` | CI |
| 5.5 | Run `npm run lint` | CI |

**Exit criteria**: All tests pass

---

### Phase 6: Documentation

**Goal**: Document the planner for users and developers.

| Step | Action | File |
|------|--------|------|
| 6.1 | Write `docs/planner-sdd-design.md` | `docs/planner-sdd-design.md` |
| 6.2 | Update `AGENTS.md` with planner | `AGENTS.md` |
| 6.3 | Update `docs/configuration.md` | `docs/configuration.md` |
| 6.4 | Create usage examples | `docs/planner-sdd-examples.md` (new) |

**Exit criteria**: Documentation is complete and accurate

---

### Phase 7: Final Validation

**Goal**: Verify end-to-end functionality.

| Step | Action | Criteria |
|------|--------|----------|
| 7.1 | Smoke test: "plan a REST API" | Produces valid spec.md |
| 7.2 | Smoke test: "plan authentication" | Produces valid plan.md |
| 7.3 | Smoke test: "plan feature with 3 user stories" | Produces tasks.md with phases |
| 7.4 | Verify build succeeds | `npm run build` |
| 7.5 | Verify no regression in existing agents | All tests pass |

**Exit criteria**: Planner works in realistic scenarios

---

## Feature Flags

The planner is **enabled by default**. To disable:

```jsonc
// oh-my-opencode-slim.jsonc
{
  "agents": {
    "planner": {
      "enabled": false,
      "model": "openai/gpt-5.4"  // optional override
    }
  }
}
```

Or via skill invocation:
```
/plan [feature description]
```

---

## Rollout Checklist

Before each phase, verify:
- [ ] Previous phase exit criteria met
- [ ] No breaking changes to existing agents
- [ ] Build passes
- [ ] Tests pass

Before public announcement:
- [ ] All phases complete
- [ ] Documentation reviewed
- [ ] Smoke tests passed
- [ ] Performance acceptable (no excessive latency)

---

## Rollback Plan

If issues are found after rollout:

1. **Disable via config**:
   ```jsonc
   { "agents": { "planner": { "enabled": false } } }
   ```

2. **Remove skill** (if skill causes issues):
   - Remove from `src/cli/skills.ts`
   - Rebuild

3. **Full rollback**:
   - Revert PR changes
   - Re-enable previous state

---

## Success Metrics

| Metric | Target |
|--------|--------|
| Build succeeds | 100% |
| Tests pass | 100% |
| Smoke tests pass | 3/3 |
| Documentation complete | All sections covered |
| No breaking changes | 0 existing features broken |
| Artifacts created correctly | 4 files per planning session |
