# Active workstream: feat-offline-presentations

State revision: review-1
Status: Ready for user validation
Current gate: Owner evaluates the first full draft and editing experience
Next action: Owner accepts the development result or describes corrections. Do not merge or release.
Workspace: [First version plan](/docs/workstreams/active/feat-offline-presentations/plan.md)
Repository / branch: edwardansberg/presentation-harness / feat-offline-presentations
Implementation base: 082f12e81bc3dbc789d6a9b3bf1d6fdf592fbea7
Review candidate: 2359fe623725e443f0175be2188c0bf1700b11cd
Snapshot observation: On 2026-12-28 the agent inspected the generated repository, origin, main, HEAD, worktrees and index. No pre-existing changes or competing workstreams. Verified the review candidate from a clean clone.

## Goal and scope

Deliver the [first milestone](/docs/roadmap.md) from the owner's 2026-12-28 brief. Any speaker should be able to paste one prompt into an existing coding agent and get a fully scripted talk they can edit offline. Separate presentation creation from software maintenance. No private materials in the public repository.

## Decisions and authorization

On 2026-12-28 the owner explicitly approved plan-1 (21a929a) under the [standing agreement](/docs/context.md#standing-working-agreement). Prioritize accessible editing and a complete first draft. Accept the speaker's own research. Research depth follows the brief, without a speed target. No acceptance recorded. Merge, release, deployment, destructive actions and spending remain reserved for explicit permission.

## Acceptance criteria and plan

The [design and checks](/docs/workstreams/active/feat-offline-presentations/plan.md) are approved. Owner judges visual quality, spoken flow, usability and acceptance.

- [x] Initialize from the default template branch, inspect the references and document the [README prompt](/README.md#copy-this-into-your-coding-agent).
- [x] Minimum working loop. Offline title, speech and pace edits, storage failure handling, portable save and scripted revision.
- [x] Complete authoring workflow, optional sourced research, original demo, flexible art direction, charts, tables, fullscreen and responsive editing.
- [x] Rehearse the prompt on a clean branch checkout, including a 25-minute researched talk and a separate agent revision. Run the [acceptance suite](/docs/workstreams/active/feat-offline-presentations/plan.md#acceptance-and-verification), inspect rendered pages, correct defects and rerun. Document limits.
- [ ] Owner evaluates the result. Test retrieval via the default branch only after a separately authorized merge.

## Evidence and unresolved risks

Checks below are from 2026-12-28 on Windows with Chrome, unless noted otherwise.

- Setup and baseline, 21a929a. Compared complete template and base trees per [context](/docs/context.md#framework-provenance-and-local-decisions). Checked links, whitespace, MIT, unchanged framework files and staged scope. Passed. Inspected the original HTML and rendered PDF locally. Isolated offline editing, navigation, local recovery, print visibility and portable reopen passed for the reference. Hashes matched before and immediately after inspection. Later file versions changed independently of this work. No reference content was used in the public demo.
- First loop, 0f9a82b. Offline round-trip tests passed for exact timing, Unicode, denied and conflicting storage, renamed download and reordering.
- Onboarding, 9c91672. Fresh agent contexts followed the README prompt from clean checkouts. An empty brief prompted focused questions. Supplied notes alone became a four-page draft. Edited the title, pace and speech manually, then had a fresh agent reorder slides and change the last title. Compared extracted records. All unrelated fields and images survived, including paragraph breaks. Revision ID changed by design.
- Research, 9c91672. The transportation brief yielded 17 slides and complete speech. Checked the primary sources against reported figures, distinguished projections and examples, reviewed narrative flow and compared two distinct visual directions. Research files stayed outside Git. The prompt was unchanged through 2359fe6.
- Accessibility. An early axe scan flagged a textbox role on headings. Restored heading semantics. Reading, editing, enlarged mobile fields and presenting passed automated axe checks at 2359fe6. This is not a screen reader or real-device usability study.
- Final clean checkout, 2359fe6, Node 24, Chrome offline. Both [test commands](/docs/context.md#build-verification-and-release) and the record checker passed. Verified typing, WPM, real fullscreen and fallback, keyboard, chart and table changes, blocked storage, overflow rejection, offline drafts and PDF after edits. Desktop, landscape and phone widths were browser simulations. Also inspected short Arabic, Chinese, French and Spanish PDF samples.
- Delivery, 2359fe6. Rebuilt both talks, verified 8 and 17 slide-only pages at 16:9, inspected all rendered pages, and confirmed offline edits in renamed copies in new profiles. Estimates were 5:00 and 25:00 at 125 wpm. Reviewed scripts and sampled synthesized readings. Actual speaking time depends on delivery. Checkouts stayed clean.

## Human review and next gate

Open the supplied local HTML, change text and speech, check timing, save, reopen and present. The original HTML remains available for recovery. Use the latest download for an agent handoff. Browser storage varies. The downloadable HTML contains the speech. Use the PDF for slides only.

After feedback, inspect branch, status and changes first. Fix in-scope issues and rerun affected checks. Acceptance and merging are separate decisions.
