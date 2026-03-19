# Architecture Improvement Blueprint

## Goals
- Preserve filesystem-first ergonomics while supporting API-first integrations and automations.
- Increase resilience so event ingestion, projections, and CLI actions survive failures gracefully.
- Enable modular growth: swap data stores, scale services, and isolate features without rewriting the core.

## Current Friction
- CLI, API, and worker share code informally, making dependency flow and change impact opaque.
- Event log replay is synchronous and single-threaded, so large backfills or reseeds can block real-time workloads.
- Vault markdown, SQLite, and potential third-party projections use different validation paths, risking drift.
- Operational visibility is minimal; diagnosing sync gaps or schema mismatches requires manual log spelunking.

## Targeted Enhancements

### Layered Packages
- Split the TypeScript codebase into workspaces (`@fscrm/domain`, `@fscrm/event-log`, `@fscrm/cli`, `@fscrm/projections`) to clarify contracts and enable independent versioning.
- Publish a lightweight SDK exposing entity schemas, ULID helpers, and projection adapters for external tools.

### Event Infrastructure
- Introduce an append-only SQLite or Postgres event store with optimistic concurrency and idempotency tokens.
- Add pluggable projection runners using a job queue (BullMQ or custom) so markdown, SQLite, and future targets advance independently.
- Ship a deterministic replay tool (`fscrm replay --from <event-id>`) with throttling and snapshot support.

### Validation & Schema Governance
- Centralize schema definitions in a single package with automated semantic versioning and migration manifests.
- Implement projection conformance tests that compare vault files, database rows, and API responses from the same event batch.
- Add schema diff reports to PR checks to surface downstream impact (CLI prompts, API contracts, worker jobs).

### Observability & Operations
- Standardize structured logging with request/event correlation IDs for CLI, API, and worker processes.
- Emit health metrics (lag, queue depth, projection duration) to an internal dashboard; start with OpenTelemetry + Grafana stack.
- Provide a self-serve incident playbook with commands for pausing projections, replaying events, and verifying vault integrity.

### Deployment Foundations
- Containerize the CLI runtime, API, and worker with shared base images and reproducible build steps.
- Define IaC blueprints (Terraform) for a minimal solo-founder environment and a scale-ready multi-tenant environment.
- Support feature-flagged experiments by storing toggles in the event store and syncing them into vault metadata.

## Delivery Roadmap
1. Carve out domain + event packages and migrate CLI to the shared interfaces (Weeks 1-3).
2. Introduce resilient event store and replay tooling; migrate worker to queued projections (Weeks 4-6).
3. Layer in schema governance automation and projection parity tests (Weeks 6-8).
4. Stand up observability stack, incident scripts, and containerized deploy path (Weeks 8-10).
5. Pilot feature flags and IaC templates with a new integration (Weeks 10-12).
