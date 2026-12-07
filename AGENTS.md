# Frontend Engineering Rules

## Project

- Framework: Vue 3 or React, according to the existing repository.
- Language: JavaScript unless TypeScript is already used.
- Follow the existing architecture and conventions.
- Do not introduce dependencies without approval.

## Default Development Workflow

For every code implementation task:

1. Read the requirements, the designated spec, and the relevant code.
2. Identify affected files, dependencies, and existing changes in the working tree.
3. Create a brief implementation plan.
4. Make focused changes following project conventions. Preserve existing APIs and behavior unless the task changes them. Handle loading, error, and empty states where applicable.
5. Add or update tests for changed behavior.
6. Run `npm run verify` and any additional checks required by the spec.
7. Fix failures caused by the changes and rerun verification under the policy below.
8. Review the final Git diff for scope and correctness.
9. Report acceptance results, verification commands, and remaining risks.

## Security

- Never expose credentials or secrets.
- Avoid unsafe HTML rendering.
- Do not bypass authentication or authorization.
- Do not modify payment or security logic without approval.

## Verification Policy

- Run `npm run verify` before declaring completion. It covers type checking, lint, formatting, unit tests, the production build, and browser tests.
- Report a check as passed only after executing it and observing success. Preserve the assertions that verify the intended behavior.
- Diagnose a failed check, apply a targeted fix, then rerun that check. Once it passes, rerun full verification.
- Count each attempted fix followed by a failed verification as one unsuccessful repair attempt. Stop after three unsuccessful repair attempts for the task and report the failing command, attempted fixes, and remaining blocker.
- The project Stop hook runs verification at turn end and can request one continuation. Carry the same repair count across that continuation. If the limit has been reached, report the blocker.
- For a pre-existing failure, provide the reproduction command and evidence that it predates the change. If the cause is uncertain, report it as unresolved.

## Completion Policy

A code implementation task is complete only when:

- Every acceptance criterion is satisfied and supported by a test or observation.
- All required verification checks pass.
- The task's changes are confined to relevant files and preserve pre-existing work.
- Remaining limitations are documented in the handoff.

If any condition is unmet, report what remains and why.

Never commit or push without approval.
