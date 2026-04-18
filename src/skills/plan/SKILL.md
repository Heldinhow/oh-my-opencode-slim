---
name: plan
description: Invoke SDD (Spec-Driven Development) planner for formal feature planning. Produces constitution, spec, plan, and tasks as files in .omc/plans/<session_id>/
---

# Plan Skill

Invoke the SDD planner to conduct formal spec-driven planning for complex features.

## When to Use

- User wants formal planning before implementation
- Complex feature requiring user stories, requirements, and task breakdown
- User asks to "plan" something
- Need structured artifacts before delegation to @fixer

## Workflow

### Step 1: Invoke the Planner Agent

Delegate to the `planner` agent via background_task:

```
background_task(
  description="SDD Planning for [feature name]",
  prompt="Plan the following feature using SDD methodology:\n\n[user's feature description]\n\nProduce constitution.md, spec.md, plan.md, and tasks.md in .omc/plans/<session_id>/.",
  agent="planner"
)
```

### Step 2: Wait for Completion

Wait for the planner task to complete using `background_output`.

### Step 3: Present Results

Present the planner's output to the user, including:
- Summary of the plan
- File paths of generated artifacts
- Next recommended actions

## Artifacts Produced

The planner creates 4 files in `.omc/plans/<session_id>/`:

1. **constitution.md** - Governing principles (3-5 max)
2. **spec.md** - Feature spec with user stories and requirements
3. **plan.md** - Technical implementation plan
4. **tasks.md** - Phase-based task breakdown with [[P]]/[[S]] markers

## Example Usage

```
/plan User authentication with JWT tokens
```

This invokes the planner which will:
1. Research codebase patterns with @explorer
2. Research best practices with @librarian
3. Write constitution.md, spec.md, plan.md, tasks.md
4. Return a summary with file paths

## Next Steps

After planning:
- Review the generated artifacts
- Hand constitution.md and spec.md to @oracle for review if needed
- Delegate tasks to @fixer based on tasks.md
