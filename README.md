# presentation-harness

Give your coding agent a topic, a pile of research or a talk you’ve already edited. Get a complete first draft with a timed speech, an offline editor and a slides-only PDF.

## Copy this into your coding agent

```text
Help me create or revise a presentation. Get a copy of
https://github.com/edwardansberg/presentation-harness or use my existing checkout.
Follow PRESENTATION.md. If it's missing, tell me and stop.

Handle setup for me. Keep my files outside the repository. Don't publish anything.
For revisions, start from my latest saved HTML and preserve my edits.

Ask only what's missing. Suggest defaults. Use any research I provide.
Look for additional sources only if I ask. Check what supports each claim.

Give me a complete first draft with designed slides and a natural speech
for every slide. Check the timing, layout and sources. Deliver editable
offline HTML and a slides-only PDF. Tell me what you verified and show
me how to save my edits for our next session.
```

Add your brief now or answer the agent when it asks. For example,

> I have notes from three community meetings. Use only those notes to make a ten-minute talk for our neighbors. Keep it warm and direct.

> I need a 25-minute presentation about the future of urban transportation for a general audience. Research the subject, create attractive slides and write my complete speech.

## Make the draft yours

![The night walk demo with a moonlit street illustration, a five-minute timer and an editable speech alongside slide one](examples/preview.png)

To try this [five-minute demo](examples/night-walk.json), add “Build the included night walk example for me” to the prompt.

1. Open the **HTML** in a current desktop browser. Click **Edit** and type on a slide or in the speech. **Edit slide text** gives you larger fields, useful on a phone.
2. Change **wpm** (words per minute) to match your pace. Your speech sets the time for each slide and the whole talk.
3. Choose **Save HTML** or press Ctrl/⌘+S. Check the downloaded copy and give it to the agent next time. Browser drafts stay local and may be unavailable in private browsing.
4. Choose **Present** and navigate with the arrows. Escape returns to editing. Choose **PDF** and Save as PDF for a fresh slides-only copy. Use background graphics, no headers or footers and the slide page size.

**Share carefully.** HTML contains your speech. The PDF contains only the slides, including any visible citations. No account or hosting is needed to open either file. Your coding agent’s own data practices still apply.

## Develop the harness

Only software maintenance follows [Progress-Driven SDLC](https://github.com/edwardansberg/progress-driven-sdlc). See [AGENTS.md](AGENTS.md), the [work record](docs/progress-agent.md) and [roadmap](docs/roadmap.md). The [authoring guide](PRESENTATION.md) includes setup and the [original example](examples/night-walk.json).

[MIT license](LICENSE) · [Framework notice](docs/framework/LICENSE)
