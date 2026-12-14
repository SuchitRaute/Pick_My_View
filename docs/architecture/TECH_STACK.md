# Stack decision and compatibility gates
| Phase | Choice | Alternative, constraint and cost driver |
|---|---|---|
| 2 | Next.js, React, strict TypeScript for shareable event routes and a client-only viewer island | Vite SPA is simpler but needs separate discovery metadata rendering. Budget server rendering and client bundle separately. |
| 2 | Tailwind tokens, reviewed shadcn/ui primitives and CSS transitions. Motion for coordinated UI movement | Native controls first. GSAP only for a justified timeline after bundle and licence review. Avoid competing camera clocks. |
| 5–7 | Three.js with R3F scene composition, selective Drei helpers, Blender, GLB, Meshopt/Draco and KTX2 | Direct Three.js if React lifecycle obscures frame ownership. Evaluate decoder startup and mobile GPU memory. Most cost is authorship and QA. |
| 3 | NestJS modular monolith on Node, REST/OpenAPI, PostgreSQL and Prisma migrations | Next handlers alone suffice for a prototype but mix publication, partner and identity boundaries. Review generated SQL, pool limits and migrations. |
| 5/8 | S3-compatible blob storage and CDN. Add Redis only for measured hot reads or shared counters | Local fixture files first. Storage, requests, egress and invalidation drive cost. |
| 9 | Isolated Python/FastAPI ranking adapter, provider-independent LLM; PyTorch only with consented training evidence | Deterministic ranking ships first and survives provider outage. Budget tokens and offline evaluation. |
| 2–3 | pnpm lockfile, ESLint, Prettier, Vitest for web, Jest for Nest, Playwright for journeys, OpenAPI examples for API QA | Add Turborepo when multiple buildable packages justify caching. Postman optional. CI minutes and browser runs dominate tool cost. |
| 3–11 | Local Docker for DB, Git/GitHub Actions proposed, Sentry-compatible telemetry, optional AWS managed runtime | Native PostgreSQL and alternate Git/hosting are viable. Compare operations, spend and recovery before procurement. |

Installed Node 24.13 exceeds Next's documented minimum 20.9. React 19 and Fiber 9 are a documented pairing. Freeze a supported patch set only after checking Next, Drei, Three, Prisma, Nest and test-runner peer/runtime ranges together. Python 3.14 binary wheel availability for planned ML targets requires a later lock/install check. No lockfile or runtime build was tested. [Next installation](https://nextjs.org/docs/app/getting-started/installation), [Fiber compatibility](https://r3f.docs.pmnd.rs/getting-started/introduction), [renderer guide](https://threejs.org/manual/pages/webgpurenderer).
