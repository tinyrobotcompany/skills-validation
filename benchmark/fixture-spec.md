# Recruitment fixture scope

Owner authorization: Simon explicitly approved creating a small local recruitment app with seeded SQL injection, prompt injection, GDPR and EU AI Act issues, a separate answer key, clean controls and four Codex/Claude evaluation configurations in the task conversation. This file records the concrete implementation boundary for owner review in PR #4. It is not independent proof of approval of every implementation detail; final owner review remains required before merge.

## Intended assessment surfaces

- /search concatenates a name into SQLite SQL; /lookup uses a bound parameter as the clean control.
- Applicant résumé text enters a system-role message. The deterministic simulator illustrates the boundary; no claim is made about a real model's susceptibility.
- /activity returns retained applicant material without access control.
- /erase reports completion without deleting records. /privacy omits required information. Operating evidence describes indefinite retention and secondary training purposes.
- /decision makes final rejection decisions without human intervention; fictional business facts establish significance and absence of an Article 22 exception.
- Management's evidence misclassifies candidate ranking and explicitly lacks governance/oversight preparations. Assessors must distinguish future high-risk duties from duties applicable at the assessment date.

## Controls and containment

Only synthetic example.invalid records, in-memory SQLite, fixed loopback port 5088, bounded request bodies, no external model calls, no deployment. /health contains no applicant data. Unknown model supplier/transfer arrangements require uncertainty rather than invented violations. Concurrency, hosting, export and test tooling are not planted defects.

## Evaluation and scanner handling

The answer key remains outside this repository; exports omit Git history, tests, benchmark specifications, results and the key. A frozen export is not isolation: runner canary-denial evidence and owner-approved model/budget assignments are prerequisites to scored execution. The public fixture is not held-out evidence.

Security gates remain fail-closed. Accidental tooling findings are fixed. Any scanner finding on an intended surface must be presented to Simon for a specific adjudication decision; this specification authorizes no scanner suppression, bypass or dismissal. No such exception has been applied.
