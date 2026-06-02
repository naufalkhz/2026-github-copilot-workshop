# Procurement MVP Runbook (PO Backlog)

## Purpose
Execute the workshop MVP with a strict PO-first delivery sequence while protecting baseline PR functionality.

## Scope Guardrails
- In scope: PO module only (PO list/create/detail pages, PO API integration, PO business validations, PO-focused tests).
- Out of scope: GR implementation, enterprise hardening features, unrelated refactors.
- Optional after PO completion: Bookmark feature.

## Strict Task Sequence With Checkpoints

### C0 - Baseline Gate
- Start DB/backend/frontend successfully.
- Verify existing PR baseline flow still works: dashboard, PR list, PR create, PR detail.
- Exit criteria: baseline is healthy before PO changes.

### C1 - Backend Contract Gate
- Verify required PO endpoints behavior:
  - `POST /api/purchase-orders`
  - `POST /api/purchase-orders/:id/submit`
  - `GET /api/purchase-orders/:id`
  - `GET /api/purchase-orders/:id/open-lines`
- Verify PO business rules:
  - Allocation qty <= PR line remaining qty.
  - PR must be `APPROVED` for PO allocation.
  - PO status transition only `DRAFT -> SUBMITTED`.
- Exit criteria: backend contract and domain errors are stable for frontend use.

### C2 - Frontend Foundations Gate
- Add PO API client methods in `frontend/src/api.js`.
- Add PO routes in `frontend/src/router/index.js`.
- Add PO navigation entry in `frontend/src/App.vue`.
- Exit criteria: PO routes load with no runtime errors.

### C3 - PO List Gate
- Implement PO list page using baseline PR list pattern.
- Show core fields: PO number, vendor, status, created date, detail navigation.
- Exit criteria: list renders real backend PO data.

### C4 - PO Detail Gate
- Implement PO detail page using baseline PR detail pattern.
- Show PO header, lines, and allocation traceability to PR lines.
- Add submit action only when status is `DRAFT`.
- Exit criteria: submit updates status and invalid re-submit is handled clearly.

### C5 - PO Create Gate
- Implement PO create page using baseline PR create form patterns.
- Build line allocation UX from approved PR open lines.
- Enforce client-side guardrail: ordered qty <= remaining qty.
- Submit payload to PO create endpoint and handle server validation/domain errors.
- Exit criteria: create flow works end-to-end from approved PR lines.

### C6 - Testing Gate
- Keep/add focused Jest coverage for PO validation rules as needed.
- Add Playwright PO scenario coverage:
  - PO list visibility
  - PO create happy path
  - PO submit flow
  - over-allocation negative case
- Exit criteria: PO-focused test suite passes locally.

### C7 - MVP Acceptance Gate
- Run final checks: backend tests, frontend build, PO E2E, PR smoke regression.
- Validate done criteria against workshop plan.
- Exit criteria: PO backlog complete without breaking PR baseline.

## Implementation Quality Checklist

### Code Quality
- [ ] Names are explicit and self-documenting.
- [ ] No debug artifacts (`console.log`, temporary code) remain.
- [ ] Request validation and clear errors are present.
- [ ] Business rules stay in services; routes remain thin.
- [ ] Files remain workshop-readable (target under 200-250 lines when practical).

### Testing Discipline
- [ ] Unit tests cover PO business edge cases.
- [ ] Over-allocation and status transition rules are validated.
- [ ] E2E covers PO happy path and key failure paths.
- [ ] Test runs pass locally before completion.

### Documentation Discipline
- [ ] Non-obvious PO rules are documented with brief inline comments.
- [ ] Endpoint behavior is clear in code and/or route-level notes.
- [ ] Any schema-impacting changes are documented.
- [ ] Commits explain business intent in concise language.

## Suggested Verification Commands
From repository root:

```bash
docker compose up -d db
cd backend && npm test
cd ../frontend && npm run build
cd .. && npx playwright test
```

## Done Definition (PO Backlog)
- PO list/create/detail UI implemented and usable.
- Required PO endpoints integrated and working.
- Allocation and status rules enforced in behavior and tests.
- PR baseline still works after PO delivery.
