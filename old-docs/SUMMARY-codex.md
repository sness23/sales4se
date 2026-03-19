# FS-CRM Starter Overview

FS-CRM Starter is a filesystem-first customer relationship management toolkit optimized for Obsidian users who want versioned, markdown-native records. The repository couples a scaffolded vault layout, JSON Schemas, and Git hooks with a TypeScript CLI that automates record creation, validation, and synchronization tasks.

At build time the CLI compiles to `dist/` and offers commands (`init`, `new`, `validate`, `install-hooks`) that keep the vault consistent, generate ULID-prefixed entities, and maintain Git commits. The same codebase ships an event-sourced REST API and a worker process; the API appends immutable events, while the worker projects them into both markdown files and a SQLite database (`vault/crm.db`). Supporting scripts handle seeding, reseeding, and batch processing for rapid environment bootstraps.

Tests live under `tests/` with Vitest providing unit, integration, validator, and vault coverage. Documentation in `docs/` supplements the README with architectural deep dives, including the SQLite sync design and REST quickstart guides. Overall, the project delivers a cohesive pattern for teams that want Obsidian-centric CRM data with automated validation, Git-backed history, and extensible projections for downstream systems.
