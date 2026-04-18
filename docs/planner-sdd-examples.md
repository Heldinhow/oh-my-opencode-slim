# Planner SDD Examples

This document provides examples of using the `/plan` skill for Spec-Driven Development planning.

## Example 1: Simple REST API Endpoint

**User Request:**
```
/plan Create a REST API endpoint to list all users
```

**Artifacts Produced:**

### constitution.md
```markdown
# Constitution Fragment: List Users API

## Principles (max 3-5)
1. **RESTful**: Follow REST conventions for endpoint design
2. **Performance**: Return paginated results by default
3. **Security**: No sensitive data in responses

## Constraints
- Maximum 100 results per page
- Requires authentication header

## Governance
- Alterations require: Team lead approval
```

### spec.md
```markdown
# Feature Spec: List Users API

## Metadata
- Branch: `001-list-users-api`
- Status: Draft
- Priority: P1

## User Stories

### US1: List Users
**Given** valid API authentication
**When** GET /users is called with optional page参数
**Then** returns paginated user list

Acceptance Criteria:
- Returns 200 with array of users
- Each user has id, name, email (no password)
- Supports ?page=1&limit=20 parameters

## Requirements

- FR-001: GET /users returns user list
- FR-002: Response includes pagination metadata
- FR-003: Sensitive fields excluded

## Success Criteria

- SC-001: Endpoint responds within 200ms
- SC-002: Pagination works correctly
```

### plan.md
```markdown
# Implementation Plan: List Users API

## Summary
Simple REST endpoint returning paginated user list.

## Technical Context
- Language: TypeScript
- Framework: Express.js
- Dependencies: none (uses existing DB)
- Storage: PostgreSQL users table
- Testing: Jest + supertest

## Constitution Check
- [x] RESTful: Using GET /users
- [x] Performance: Pagination with limit
- [x] Security: Password excluded from response
```

### tasks.md
```markdown
# Task List: List Users API

## Phase 1: Setup
- [T1.1] [[P]] [US1] Add GET /users route @ src/users/routes.ts

## Phase 2: Foundational
- [T2.1] [[P]] [US1] Implement listUsers controller @ src/users/controller.ts
- [T2.2] [[S]] [US1] Add pagination query @ src/users/repository.ts

## Phase 3: Testing
- [T3.1] [[P]] [US1] Write integration test @ tests/users/list.test.ts
```

---

## Example 2: User Authentication

**User Request:**
```
/plan User authentication with JWT tokens
```

**Artifacts Produced:** (see working example in `src/agents/planner.ts`)

Full JWT authentication example with:
- Login endpoint
- Token refresh with rotation
- Protected route middleware

---

## Example 3: Multi-Feature Module

**User Request:**
```
/plan Payment processing module with Stripe integration
```

**Artifacts Produced:**

### tasks.md (excerpt)
```markdown
# Task List: Payment Processing Module

## Phase 1: Setup
- [T1.1] [[P]] [US1] Create payment routes skeleton @ src/payment/routes.ts
- [T1.2] [[P]] [US1] Install Stripe SDK @ package.json

## Phase 2: Foundational
- [T2.1] [[P]] [US1] Implement create-payment-intent @ src/payment/service.ts
- [T2.2] [[P]] [US2] Implement webhook handler @ src/payment/webhook.ts
- [T2.3] [[S]] [US1] Add Stripe API error handling @ src/payment/errors.ts

## Phase 3: Features
- [T3.1] [[P]] [US3] Implement refund flow @ src/payment/refund.ts
- [T3.2] [[P]] [US4] Add payment status endpoint @ src/payment/status.ts

## Phase 4: Testing
- [T4.1] [[P]] [US1] Test payment intent creation @ tests/payment/create.test.ts
- [T4.2] [[P]] [US2] Test webhook processing @ tests/payment/webhook.test.ts
- [T4.3] [[P]] [US3] Test refund flow @ tests/payment/refund.test.ts
```

**Key Points:**
- Parallel tasks marked with [[P]]
- Sequential dependencies marked with [[S]]
- User story grouping for independent implementation

---

## How to Use the Output

After planning:

1. **Review artifacts** - Read all 4 files to understand the full scope

2. **Security review** (optional) - Hand `constitution.md` and `spec.md` to @oracle for review

3. **Implement in phases**:
   - Phase 1 (Setup) first - no dependencies
   - Phase 2 (Foundational) blocks everything else
   - Later phases can parallelize

4. **Delegate to @fixer**:
   - Give fixer the `tasks.md` with file paths
   - Fixer implements phase by phase

5. **Verify** - Run tests after each phase

---

## Invocation Examples

```bash
# Basic planning
/plan Add caching layer to API

# Complex feature
/plan Redesign user dashboard with real-time updates

# Integration work
/plan Integrate Stripe webhooks for subscription billing
```
