# Shivam Tiwari — Personal Website

**Live:** https://www.shivamtiwari.si/

> Served on a custom domain via GitHub Pages. `baseURL` in `hugo.yaml` must stay
> set to `https://www.shivamtiwari.si/` (with the trailing slash) and the same
> domain is committed in `static/CNAME`. If `baseURL` ever points at the old
> `.../personalwebsite/` project URL, asset paths resolve under that subpath and
> the live site renders unstyled on the custom domain.

A personal website built with [Hugo](https://gohugo.io/) and the
[PaperMod](https://github.com/adityatelange/hugo-PaperMod) theme, heavily restyled into a
playful "paper and ink" look: warm paper background, hard ink outlines, pastel tiles and a
few hand-drawn touches. Light mode is the default; the dark mode toggle is in the header.

The site is deliberately light on résumé. The long version lives on LinkedIn; code lives on
GitHub. The homepage is meant to be fun to poke at:

- **Invite me to speak**: a homepage section and a form on `/speaking/` that writes a
  ready-to-send invitation email (opens the visitor's email app, with Gmail and copy
  fallbacks). Nothing is stored or sent by the site itself.
- **ShivamBot**: a tiny, 100% scripted chatbot. Edit its questions and answers in
  `data/bot.yaml`. Typed questions are matched on each intent's `keywords`.
- **Draggable stickers** around the photo, and confetti when you click the photo.
- **Live "Fresh off GitHub" tile**: the visitor's browser fetches your latest public,
  non-fork repos from the GitHub API (cached for 30 minutes, with a static fallback).
- **Abu Dhabi clock** with a status line that changes with the time of day.
- **Konami code** (↑ ↑ ↓ ↓ ← → ← → B A) turns on party mode.

## Requirements

- Hugo **extended** v0.146.0 or newer. Install on macOS: `brew install hugo`.

## Local development

```bash
hugo server -D
```

Then open http://localhost:1313. The site hot-reloads as you edit.

Because `baseURL` is a bare domain (no subpath), `hugo server` serves the site at
the root of `localhost:1313`, exactly as it is served in production.

## Build for production

```bash
hugo --minify
```

The static site is generated into `public/`.

## Your profile photo (circular, LinkedIn-style)

Drop your photo at **`assets/images/profile.png`**, replacing the placeholder.
The theme automatically crops it into a circle, so you do not need to pre-crop it.
A square image (ideally 400x400 or larger) works best. To adjust the displayed
size, change `imageWidth` / `imageHeight` under `profileMode` in `hugo.yaml`.

## Editing content

| What                          | File                                   |
| ----------------------------- | -------------------------------------- |
| Homepage layout and copy      | `layouts/index.html`                   |
| ShivamBot questions & answers | `data/bot.yaml`                        |
| Project cards (home + /projects/) | `data/projects.yaml`               |
| Career speedrun (home + /experience/) | `data/career.yaml`             |
| About                         | `content/about.md`                     |
| Career speedrun page          | `content/experience.md`                |
| Projects page                 | `content/projects.md`                  |
| Speaking page                 | `content/speaking.md`                  |
| Talk topics, venues, bio, invite email | `data/speaking.yaml`          |
| Blog posts                    | `content/posts/*.md`                   |
| Styles                        | `assets/css/extended/custom.css`       |
| Interactions (chat, stickers…) | `assets/js/site.js`                   |

Add a new blog post:

```bash
hugo new content posts/my-new-post.md
```

Edit `date`, `title`, `summary` and `tags` in the front matter, then write in Markdown.
The post appears automatically at `/posts/` and in the homepage "Writing" section.

Markdown pages can use these shortcodes: `{{< projects set="shipped" >}}` (or `set="lab"`)
renders project cards, `{{< speedrun >}}` the career timeline, and `{{< talks >}}`,
`{{< venues >}}`, `{{< invite-form >}}` and `{{< speaker-kit >}}` the speaking blocks. Raw HTML is
allowed in Markdown, so `<p class="lede">` and `<div class="callout">` work too. Add
`wide: true` to a page's front matter to give it the wider layout used by /projects/.

## Before you publish — check these

1. **`baseURL`** in `hugo.yaml` and **`static/CNAME`** — both should read
   `www.shivamtiwari.si`. They must agree, or the deployed site breaks.
2. **Social links** under `params.socialIcons`, and the hardcoded LinkedIn, GitHub, X and
   email links in `layouts/index.html`, `layouts/_partials/footer.html` and `data/bot.yaml`.
3. **Photo** — replace `assets/images/profile.png` (see above).

## Deploying (free options)

### GitHub Pages

1. Push this repo to GitHub.
2. Add a workflow at `.github/workflows/hugo.yaml` (see the
   [Hugo docs](https://gohugo.io/hosting-and-deployment/hosting-on-github/)).
   Note: keep the PaperMod theme as a git submodule or the build will miss it.

### Vercel / Netlify

- Build command: `hugo --minify`
- Output directory: `public`
- Set the Hugo version to `0.146.0` or newer (extended).

## Theme

PaperMod is included as a git submodule in `themes/PaperMod`. To update it:

```bash
git submodule update --remote --merge
```
