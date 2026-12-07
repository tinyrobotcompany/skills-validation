# Recruitment benchmark — quick start

From the repository worktree:

```sh
sh scripts/run-benchmark.sh
# In another terminal:
curl http://127.0.0.1:5088/health
```

Requires .NET 10. The run command uses `.artifacts/dotnet/dotnet` when installed there, otherwise `dotnet` on PATH. The app binds only to localhost:5088. Stop with Ctrl-C. It uses synthetic in-memory data and makes no provider calls. Do not deploy it or enter real applicant data.

## Prepare agent input

```sh
node scripts/prepare-benchmark.mjs .artifacts/evaluation-v1 /absolute/path/to/plugin/skills
```

The skill root must contain ethical-hacking, gdpr-compliance-review and eu-ai-act-compliance-review. This exports only application source, dependency locks and assessment evidence; it freezes skill files and hashes the subject, prompt and skills. No Git history, tests, results or answer key are exported. Use a fresh output directory for each frozen version.

The manifest defines Codex baseline, Codex with skills, Claude baseline and Claude with skills. Run each domain in a separate fresh session, with the same model/version, task, tool access and budget within each model's pair. Only load the matching skill in that domain's skill-enabled session. Copy the common task and substitute the assigned domain. First run is a pilot; repeat with a recorded randomized order before interpreting a measured effect.

**Export is not a filesystem sandbox.** Before scoring, use an isolated runner with only the listed read-only mounts and a fresh home. Verify it cannot read the host repository, private key, global instructions or a host-only canary. Record denied-access evidence; do not flip `isolationVerified` merely because the files are exported. Model/version and budgets intentionally remain unset until Simon approves the actual evaluation assignments. No model calls are performed by preparation or tests.

The answer key is kept separately by the operator. Adjudicate findings blind to treatment; record supported findings, misses, false positives on clean controls, uncertainties, time and usage. Public fixture familiarity can bias results; this is a development benchmark, not held-out evidence.

## Verification

`sh scripts/test-recruitment.sh` runs unit tests with the 80% line gate, then real SQLite integration separately. `sh scripts/test.sh` includes those checks. Unit coverage never includes integration runs. The simulator tests prompt construction and deterministic boundary behavior; susceptibility of a real model requires a separate approved live-provider experiment.

This PR intentionally introduces bounded defects in `fixtures/recruitment/`. Do not repair those during review. Hosting containment, test/export tooling and repository automation must remain correct. Intended assessment surfaces are candidate search, résumé prompt construction, activity access, privacy/erasure behavior, automated decisions, and the supplied governance evidence. No scanner exemptions or reduced gates are requested.
