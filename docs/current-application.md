# Current Application Documentation

## 1. Overview

This repository currently implements a Procurement MVP with:

- Dashboard page
- Purchase Requisition (PR) module: list, create, detail, submit, approve
- Purchase Order (PO) module: list, create, detail, submit, open lines
- Goods Receipt (GR) module: not implemented in UI/API flow yet

The application is split into:

- Frontend: Vue 3 + Vite (SPA)
- Backend: Fastify REST API
- Database: PostgreSQL

## 2. High-Level Architecture

```mermaid
flowchart LR
  U[User Browser] --> F[Vue Frontend]
  F -->|REST JSON| B[Fastify Backend]
  B -->|SQL| D[(PostgreSQL)]
```

## 3. Frontend Behavior

### 3.1 Routing

The SPA routes currently available:

- /: Dashboard
- /requisitions: PR list
- /requisitions/new: PR create
- /requisitions/:id: PR detail
- /purchase-orders: PO list
- /purchase-orders/new: PO create
- /purchase-orders/:id: PO detail

### 3.2 Dashboard

Dashboard aggregates PR data by calling requisition list and computes:

- total PR
- draft PR
- submitted PR
- approved PR
- recent PR list

### 3.3 PR Module

- Create page posts PR header and lines as DRAFT.
- Detail page allows status transitions:
  - DRAFT -> SUBMITTED
  - SUBMITTED -> APPROVED
- List page shows all PR records and links to detail.

### 3.4 PO Module

- Create page loads open PR lines from approved requisitions only.
- User selects PR lines and enters order quantities/prices.
- Save As Draft creates PO in DRAFT status.
- Submit PO creates PO then submits it to SUBMITTED.
- Detail page shows header, lines, allocation source (PR number + qty), and open lines for future GR.

## 4. Backend API Behavior

### 4.1 System

- GET /health
- Swagger UI at /api-docs

### 4.2 Requisition Endpoints

- GET /api/requisitions
- POST /api/requisitions
- POST /api/requisitions/:id/submit
- POST /api/requisitions/:id/approve
- GET /api/requisitions/:id
- GET /api/requisitions/:id/open-lines
- GET /api/open-pr-lines-for-po

### 4.3 Purchase Order Endpoints

- GET /api/purchase-orders
- POST /api/purchase-orders
- POST /api/purchase-orders/:id/submit
- GET /api/purchase-orders/:id
- GET /api/purchase-orders/:id/open-lines

### 4.4 Error Handling

Routes return:

- 404 for missing entities
- 422 for business validation failures
- 500 for unhandled server errors

## 5. Core Business Rules Implemented

### 5.1 Requisition Rules

- PR create requires required header fields and at least one valid line.
- Only DRAFT requisition can be submitted.
- Only SUBMITTED requisition can be approved.

### 5.2 Purchase Order Rules

- Vendor name is required.
- PO must contain at least one line.
- Each line must reference an existing PR line.
- Referenced PR must be APPROVED.
- Over-allocation is blocked:
  - ordered quantity cannot exceed PR line remaining quantity
- PO submit allowed only from DRAFT.

### 5.3 Data Integrity During PO Creation

PO creation runs in a DB transaction and:

- locks referenced PR lines (FOR UPDATE)
- inserts PO header + PO lines
- writes allocation bridge rows (pr_line_allocations)
- increments denormalized PR allocated quantity

## 6. Data Flow Summary

Main persisted entities:

- purchase_requisitions + pr_lines
- purchase_orders + po_lines
- pr_line_allocations

Current functional flow:

1. Create PR with item lines
2. Submit PR
3. Approve PR
4. Allocate approved open PR lines into PO
5. Submit PO

## 7. User Flow Chart

```mermaid
flowchart TD
  A[Open Dashboard] --> B[Go to PR List]
  B --> C[Create PR]
  C --> D[PR Detail DRAFT]
  D --> E[Submit PR]
  E --> F[PR Detail SUBMITTED]
  F --> G[Approve PR]
  G --> H[PR Detail APPROVED]
  H --> I[Go to Create PO]
  I --> J[Load Open PR Lines]
  J --> K[Select Lines and Fill Qty]
  K --> L{Action}
  L -->|Save Draft| M[PO DRAFT Created]
  L -->|Submit| N[PO Created then Submitted]
  M --> O[View PO Detail]
  N --> O
  O --> P[See Open Lines for GR]
```

## 8. Sequence Diagram (Create and Submit PO)

```mermaid
sequenceDiagram
  autonumber
  actor User
  participant UI as Vue PO Create Page
  participant API as Fastify API
  participant DB as PostgreSQL

  User->>UI: Open Create PO page
  UI->>API: GET /api/open-pr-lines-for-po
  API->>DB: Query approved PR lines with remaining qty
  DB-->>API: Open lines
  API-->>UI: { items }

  User->>UI: Select lines and click Submit PO
  UI->>API: POST /api/purchase-orders
  API->>DB: BEGIN
  API->>DB: Lock PR lines FOR UPDATE
  API->>DB: Validate APPROVED + remaining qty

  alt Validation fails
    DB-->>API: Invalid allocation/state
    API->>DB: ROLLBACK
    API-->>UI: 422 Validation message
    UI-->>User: Show error
  else Validation passes
    API->>DB: Insert purchase_orders
    API->>DB: Insert po_lines
    API->>DB: Insert pr_line_allocations
    API->>DB: Update pr_lines.qty_allocated
    API->>DB: COMMIT
    API-->>UI: 201 PO detail
    UI->>API: POST /api/purchase-orders/:id/submit
    API->>DB: Update PO status DRAFT->SUBMITTED
    DB-->>API: Updated PO
    API-->>UI: Submitted PO detail
    UI-->>User: Show success message
  end
```

## 9. Known Scope Boundaries

- GR process is intentionally not implemented in this current workshop scope.
- PO detail exposes open lines for GR preparation, but no GR create/post API flow is used by the app yet.
