---
name: react-operations
description: Build and maintain the React Operations Manager and Client portfolio apps using feature-based React architecture, mock data, and safe public-project practices. Use for implementation, review, testing, and architecture work in these two apps; not for modifying the legacy Vue projects.
---

# React Operations Projects

Apply this skill to `react-operations-manager` and `react-operations-client`.

These are independent public portfolio applications. Reimplement the selected product information hierarchy and interaction design in React under the authorized Binance plan, including its specified public Home and wallet routes. Do not copy or translate legacy source code, component trees, styles, assets, copy, private API contracts, configuration, or Git history.

## Project boundaries

- Keep the Manager and Client applications independently buildable, testable, deployable, and versioned. Do not create runtime imports between them.
- Manager frontend features shared across data modes use the existing mock and HTTP services. Verify shared behavior in both modes using locally authored fixtures for mock and controlled API responses at the HTTP boundary.
- Client account features use locally authored mock data. The authorized Binance extension permits Client market services to use https://data-api.binance.vision and wss://data-stream.binance.vision for public Spot data without credentials. Never add private endpoints, keys, real account data or source-project data. Explicitly distinguish live market data from fixed fixtures and fictional accounts.
- Before implementing a feature, inspect the relevant application structure and existing conventions. Do not scan unrelated repositories unless the request requires it.
- Follow the user's request and designated feature spec for scope, acceptance criteria, and verification. Consult a project plan when the task references it.

## Architecture

- Use feature-based organization, not Feature-Sliced Design. A feature should own its UI, hooks, API functions, types, tests, and feature-specific utilities when practical.
- Put reusable, domain-neutral UI in `src/components`; keep business rules in `src/features`; compose routes in `src/pages` and `src/router`.
- Keep component nesting understandable. Extract a named component or hook when a component begins combining page composition, data access, and substantial interaction logic.
- Use React function components and Hooks. Follow the Rules of Hooks; do not call hooks conditionally or inside callbacks.
- Use React Router for routes, route guards, params, query strings, lazy routes, and error fallbacks. Keep route nesting shallow; use explicit breadcrumbs and page metadata when deeper navigation would otherwise be needed.

## TypeScript and naming

- Use TypeScript for application code. Type component props, public function parameters, return values where inference is not clear, API payloads, route parameters, and state boundaries.
- Do not use `any` when a type, generic, discriminated union, or `unknown` is possible. Narrow `unknown` at external boundaries.
- Use `interface` for extensible object shapes and `type` for unions, mapped types, and composition. Keep feature-only types near their feature; only move genuinely shared types to `src/types`.
- Use camelCase for variables and functions, PascalCase for React components and component files, and lowercase/kebab-case for non-component directories. Reserve `UPPER_SNAKE_CASE` for true constants.
- Use two-space indentation and single quotes in TypeScript/TSX unless the formatter requires otherwise.

## State, data, and side effects

- Treat TanStack Query as the owner of server-like mock data: queries, mutations, caching, retry policy, and invalidation belong there. Do not mirror query data in Zustand.
- Use Zustand only for client/UI state that must cross component boundaries, such as a mock session, navigation state, display preferences, or transient notifications. Keep state minimal and select narrow slices to prevent needless rerenders.
- Keep mock API contracts typed and centralized under `src/services` (or an equivalent existing API boundary). Make success, empty, loading, delayed, and error paths testable.
- Use `AbortController` or query cancellation for requests that become irrelevant on unmount, route change, or filter change. Surface cancellation as a non-error UI outcome.
- Every effect that creates a subscription, timer, observer, event listener, socket, or abort controller must clean it up. Include every true dependency; resolve stale-closure issues with correct dependencies, refs, or a deliberate stable callback.
- Do not create feature state or live subscriptions as uncontrolled module-level singletons. They must have a clear lifecycle and cleanup path.
- For polling or simulated real-time updates, respect `document.visibilityState` unless the feature explicitly requires background work. Reconnect and notify deliberately; do not silently create duplicate connections across tabs.

## Rendering and performance

- Derive values during render where possible. Use `useMemo`, `useCallback`, and `React.memo` only when a measured or well-understood rerender cost justifies them; they are not default style.
- Prefer iteration over recursion for deep or unbounded data. Avoid unnecessary intermediate allocations in hot paths.
- For large tables, stabilize row keys, paginate or virtualize based on demonstrated data volume, and avoid broad store subscriptions.
- Design every async view with loading, error, empty, and success states. Include accessible status text and a recovery action when appropriate.

## UI and accessibility

- Use the existing React visual system. The Binance plan permits the selected legacy Home, login dialog, chart and wallet information hierarchy and interaction design to be reimplemented in React. Do not copy legacy source, CSS, tokens, assets, brand identifiers or internal contracts. Record the design reference accurately.
- Keep responsive behavior intentional for desktop and narrow screens. Keyboard access, visible focus, labelled controls, semantic table/form markup, and dialog focus handling are part of done criteria.
- Use confirmation before destructive mock actions and make the resulting state change visible through the query/mutation flow.

## Testing and review

- Test observable behavior with Vitest and React Testing Library: route protection, loading/error/empty states, filtering, important mutations, and cleanup-sensitive hooks when relevant.
- Mock at the API boundary, not by asserting implementation details of child components or store internals.
- Before handing off implementation, run the available lint, type-check, test, and build commands relevant to changed code. State any command that could not run and why.
- During review, check architecture boundaries, TypeScript safety, accessibility, unnecessary rerenders, cancellation/cleanup, query-vs-store ownership, and accidental sensitive content.

## Public release check

Before a commit intended for GitHub, inspect staged files for secrets, real endpoints, personally identifiable information, source-project names, copied assets, and generated output. Keep `.env` ignored and provide only a value-free `.env.example` if configuration is needed.
