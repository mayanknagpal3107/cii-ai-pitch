# CII AI design kit

The look of the CII AI website, onboarding and app as three plain files. No build step, no framework.

| File | What it is |
| --- | --- |
| `tokens.css` | Colours, fonts, radii, shadows, motion. **The only file to edit for a new brand.** |
| `kit.css` | Components, all prefixed `k-` so they never clash with other CSS. |
| `orb.js` | The particle orb (the assistant's identity) with moods. Optional. |

Live reference with copy-able HTML for every component: **`/style/`** (source `website/style/index.html`).

## Use on any page

```html
<link rel="stylesheet" href="/kit/tokens.css">
<link rel="stylesheet" href="/kit/kit.css">
<body class="k-root">
  …paste components from /style/…
  <script src="/kit/orb.js"></script>  <!-- only if the page shows the orb -->
</body>
```

## Re-brand

Change the five brand values at the top of `tokens.css` (`--brand`, `--brand-2`, `--accent`, `--orb-rgb`, `--brand-tint`). Fonts are in `--font` and `--mono`. Everything else follows; `/style/` has a switcher that proves it.

## Use the whole system in another project

1. In GitHub, mark this repo as a template (Settings, General, "Template repository"). Each new project starts with "Use this template", which copies the website, onboarding, app and admin.
2. Move every name, label and piece of copy into one brand/content file that both the website and the React app read (product name, organisation, tagline, colours, logo, advisors, onboarding questions, plans, FAQs, sample answers).
3. For each new project, edit only that file and `tokens.css`, and swap the photos in `website/img/`.

Step 2 is not done yet: today the CII wording is spread across `website/index.html` and about 55 files in `prototype/src/`.
