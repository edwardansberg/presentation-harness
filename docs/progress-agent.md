# Active workstream: feat-offline-presentations

State revision: build-1
Status: Implementing
Current gate: Complete authoring, layout and export
Next action: Agent integrates the original demo, editing controls, agent guide and verified export.
Workspace: [First version plan](/docs/workstreams/active/feat-offline-presentations/plan.md)
Repository / branch: edwardansberg/presentation-harness / feat-offline-presentations
Implementation base: 082f12e81bc3dbc789d6a9b3bf1d6fdf592fbea7
Snapshot observation: On 2026-12-28 the agent inspected the generated repository, origin, main, HEAD, worktrees and index. No pre-existing changes or competing workstreams. Plan under review is 21a929aaaafe3bcaba0ff49af65f74689bd22538.

## Goal and scope

Deliver the [first milestone](/docs/roadmap.md) from the owner's 2026-12-28 brief. Any speaker should be able to paste one prompt into an existing coding agent and get a fully scripted talk they can edit offline. Separate presentation creation from software maintenance. No private materials in the public repository.

## Decisions and authorization

On 2026-12-28 the owner explicitly approved plan-1 under the [standing agreement](/docs/context.md#standing-working-agreement). Prioritize accessible editing and a complete first draft. Accept the speaker's own research. Research depth follows the brief, without a speed target. No acceptance recorded. Merge, release, deployment, destructive actions and spending remain reserved for explicit permission.

## Acceptance criteria and plan

The [design and checks](/docs/workstreams/active/feat-offline-presentations/plan.md) are proposals. Owner judges visual quality, spoken flow, usability and acceptance.

- [x] Initialize from the default template branch, inspect the references and document the proposed workflow and [README prompt](/README.md#copy-this-into-your-coding-agent).
- [x] Minimum working loop. Offline title, speech and pace edits, storage failure handling, portable save and scripted revision. Independent agent handoff remains in the final rehearsal.
- [ ] Complete authoring, optional sourced research, original demo, flexible art direction, charts, tables, fullscreen and responsive editing. Check both visual directions and review the speech. Use new output versions for recovery.
- [ ] Before owner review, prove the exact prompt from a clean checkout, including a 25-minute researched talk and later revision. Run the [acceptance suite](/docs/workstreams/active/feat-offline-presentations/plan.md#acceptance-and-verification), inspect rendered pages, correct defects and rerun. Document limits. Publish verified increments on this branch under the agreement.

## Evidence and unresolved risks

- On 2026-12-28 Windows Chrome offline, the first build snapshot (src, tools/deck.mjs, tools/browser.mjs, tests/roundtrip.mjs in this increment) passed the round-trip suite including 250 words at two speeds, Unicode, conflicting or denied storage, a renamed download, extraction and reorder. This checks the mechanism only.

- Verified setup on 2026-12-28, Windows, plan 21a929a. Compared complete template and base trees per [context](/docs/context.md#framework-provenance-and-local-decisions). Checked changed document links, whitespace, MIT notice, unchanged framework files and staged scope. Passed. The README is a preview and deliberately stops without the future guide.
- Verified reference behavior on 2026-12-28. Read the owner-supplied HTML implementation and inspected the rendered PDF locally. In isolated offline Chrome, exercised arrows, selection, slides-only mode, Escape, title and transcript editing, time updates, local recovery and reopening a saved copy in a fresh mobile-sized profile. Print mode hid speech and navigation. Both input hashes were unchanged. No reference content is included here.
- Limits of the reference. Speed is fixed, slides-only stays in the browser viewport and draft fields depend on order. Proposed improvements include adjustable pace, browser fullscreen and stable IDs. Local draft access across profiles is unreliable. Save HTML is the explicit handoff.
- Pending for the product. All runtime, design, compatibility, onboarding and export checks. Validate local storage failure, font coverage, clean-machine browser availability and print fidelity early. Keep original files if import fails. Report any unmet requirement before review.

## Human review and next gate

At the acceptance checkpoint supply directly openable HTML and PDF, verification results and remaining limits.
