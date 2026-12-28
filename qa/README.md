# QA files

Vita Build reads this shop's test cases and plans from here, on the default branch.

## Branches

`staging` is the default branch: pull requests go to it, sessions check it out, and cases are read from it. `main` holds only releases, so never commit to it by hand. Until `staging` exists, `main` is the default branch and takes the pull requests.

- `qa/test-cases/<id>.md`: one case. Front matter `id` (must match the file name), `title`, an optional `plan`, and `known_issue` (an issue number) on a case that fails because of a known bug. Then `## Steps` and `## Expected`.
- `qa/test-plans/<id>.md`: one plan. Front matter `id`, `title` and `cases: [...]` (the run order). The body is free text. `smoke` is the plan run on production after a release.
- `qa/suite/<id>.spec.ts`: one Playwright spec per case, its test title starting with the case ID. It tests the shop at `BASE_URL`.

## Running the suite

```sh
BASE_URL=https://vita-build-demo-shop.vercel.app npx playwright test -c qa/suite
```

TC-103 fails while the demo bug is planted. CI and `npm run e2e` run `e2e/` only, never `qa/suite/`.

The cases are written in Vietnamese, like a real QC team's work. Change them through a PR.

## Replanting the demo bug

The demo depends on a known bug: the cart total ignores quantity (TC-103 fails). After a fix for it has merged, put it back before the next rehearsal, on a new branch from `staging` (from `main` while there is no `staging`):

```sh
git fetch origin
git switch -c replant-demo-bug origin/staging
./scripts/replant-demo-bug.sh
```

It restores the buggy `cartTotal` in `lib/pricing.ts` and skips the matching test in `lib/pricing.test.ts` again. Running it twice changes nothing the second time. It edits the working tree only: commit, push and open a pull request into `staging`. Production gets the bug back with the next release. The script refuses to run on `main` once `staging` exists.
