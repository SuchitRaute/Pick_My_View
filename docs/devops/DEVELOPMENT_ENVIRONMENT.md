# Incremental local setup
Phase 1 needs a text editor and Markdown review. Phase 2 should initialize a private local Git repository if still absent, pin Node and pnpm after compatibility checks, create apps/web and shared tokens only when used, and commit one lockfile. Run type checks, lint and browser smoke against fixture data. No database, model key or public hosting is needed for the UI prototype.

Phase 3 adds apps/api, local PostgreSQL via Docker or native install, migration fixtures and .env.local excluded from Git. Validate variables at startup, distinguish public browser config from server secrets and test a clean restore. Phase 5 adds packages/three-engine, a versioned Blender/export toolchain and a small licensed regression asset set. Keep heavyweight source scenes in rights-controlled storage. Phase 9 introduces services/ai with its own Python lock and stub provider.

Use short-lived branches and conventional commits. PRs identify requirement, changed contract, screenshots/trace where applicable and rollback. Review the diff even for solo work; require independent venue approval for verified real models. [Audited tool state](ENVIRONMENT_AUDIT.md).
