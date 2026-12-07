# Frontend Engineering Rules

## Project

- Framework: Vue 3 or React, according to the existing repository.
- Language: JavaScript unless TypeScript is already used.
- Follow the existing architecture and conventions.
- Do not introduce dependencies without approval.

## Development

1. Read the requirements and relevant code first.
2. Create a short implementation plan.
3. Make minimal, focused changes.
4. Preserve existing APIs and behavior unless requested.
5. Handle loading, error, and empty states.
6. Never modify unrelated files.

## Security

- Never expose credentials or secrets.
- Avoid unsafe HTML rendering.
- Do not bypass authentication or authorization.
- Do not modify payment or security logic without approval.

## Verification

- Run `npm run verify` for the Manager's type check, lint, unit tests, production build, and browser tests. The project Stop hook runs this command when Codex finishes a turn. On its first failure it requests a repair pass. If verification still fails, report the remaining failure.
- Run lint, tests, and build when available.
- Add or update tests for changed behavior.
- When a check fails, diagnose the failure, fix issues caused by the change, and rerun the failed check. Repeat until it passes or further progress requires an external change.
- After targeted checks pass, run the full verification specified for the task. If it reveals a regression, return to the fix-and-rerun loop.
- For a pre-existing failure, report the reproduction command and evidence that it predates the change. If its cause is uncertain, report it as unresolved. Continue with independent checks.
- Never claim tests passed unless executed.
- Do not weaken tests to make them pass.

## Completion

Before reporting completion:

1. Review the Git diff.
2. Report each acceptance criterion with its result and supporting test or observation. Identify any unverified criterion and explain what blocked verification.
3. Report verification commands and results.
4. Identify remaining risks or blockers.
5. Never commit or push without approval.
