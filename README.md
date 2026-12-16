# Ashirbad Mishra — Portfolio

A responsive developer portfolio built with TypeScript, Vite, semantic HTML, and modern CSS. It presents selected engineering work and gives potential clients an interactive way to turn an idea into a project brief.

**Live site:** [ashirbad-mishra-portfolio.onrender.com](https://ashirbad-mishra-portfolio.onrender.com)

## Features

- Pixel-inspired three-rail desktop layout, compact mobile navigation, and an interactive portfolio companion
- Three selected projects with repository links and technology tags
- On-demand GitHub commit timelines for public repositories
- Automatically refreshed GitHub stars, forks, and last-update dates for public projects
- Live public GitHub activity with five-minute refresh, local caching, manual refresh, and offline fallback
- Clear access messaging for private repositories
- Interactive architecture diagrams and collapsible engineering trade-offs for every project
- Source-grounded experience assistant with prompt chips, citations, and fully local retrieval
- Command palette with Ctrl/Cmd + K, project navigation, resume download, email copy, and theme controls
- Three technical engineering notes covering data modeling, agent checkpoints, and background file processing
- Live GitHub contribution graph with an unavailable-data fallback
- Interactive 60-second project brief with tailored recommendations
- Contact form handoff that prefills the visitor's brief without sending it automatically
- Downloadable PDF resume
- Light and dark themes with the preference stored locally
- Responsive layouts, keyboard-accessible controls, and reduced-motion support
- Local India time display and current-year footer

## Tech stack

- **Language:** TypeScript
- **Build tool:** Vite
- **UI:** Semantic HTML and custom CSS
- **Deployment:** Render static site
- **Runtime dependencies:** None

## Run locally

Use Node.js 24, as specified in `.nvmrc`. Node.js `^20.19.0` or `>=22.12.0` is supported.

```bash
# Optional when using nvm
nvm use

npm ci
npm run dev
```

Vite prints the local development URL in the terminal.

## Build and preview

```bash
npm run build
npm run preview
```

The production site is generated in `dist/`. The build command type-checks the TypeScript before Vite bundles the site.

## Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and create the production build |
| `npm run preview` | Preview the production build locally |
| `npm run typecheck` | Run TypeScript checks without building |
| `npm run update-stats` | Refresh `public/project-stats.json` from GitHub |

Set `GITHUB_TOKEN` when running `update-stats` locally to use GitHub's authenticated API quota.

## Project structure

```text
.
├── .github/
│   ├── dependabot.yml         Weekly npm and GitHub Actions update PRs
│   └── workflows/             Build checks and daily project-stat updates
├── index.html                 Main page and site content
├── public/
│   ├── Ashirbad-Mishra-Resume.pdf
│   └── project-stats.json     Generated GitHub repository statistics
├── scripts/
│   └── update-project-stats.mjs
├── src/
│   ├── architecture.ts        Clickable project architecture nodes
│   ├── pixel.ts               Portfolio companion and scroll progress
│   ├── pixel.css              Pixel typography, navigation rails, and responsive layout
│   ├── command-palette.ts     Keyboard navigation and portfolio actions
│   ├── experience-assistant.ts Local source retrieval and cited answers
│   ├── main.ts                Navigation, theme, contact form, and page behavior
│   ├── project-brief.ts       Interactive client brief generator
│   ├── project-stats.ts       GitHub repository statistics and fallback state
│   ├── project-timelines.ts   On-demand GitHub commit histories
│   ├── contributions.ts       GitHub contribution graph
│   ├── interactive.css        Assistant, diagrams, notes, and command palette
│   ├── live-activity.ts       Cached, auto-refreshing public GitHub activity
│   └── style.css              Themes, components, and responsive layouts
├── render.yaml                Render static-site configuration
└── package.json               Scripts and development dependencies
```

## Update site content

- **Projects and general copy:** Edit `index.html`.
- **Project brief recommendations:** Edit the content maps in `src/project-brief.ts`.
- **Experience assistant:** Update the sourced knowledge entries in `src/experience-assistant.ts`. Keep answers tied to public resume or project sources.
- **Architecture and trade-offs:** Edit the project details in `index.html`; node behavior is in `src/architecture.ts`.
- **Commit timelines and project stats:** Add a `data-repository="owner/repository"` attribute to a project's `.project-timeline` element. Omit it for private repositories. Run `npm run update-stats` after adding a public repository.
- **Theme, layout, or components:** Edit `src/pixel.css`, `src/style.css`, and `src/interactive.css`.

### Replace the resume

Replace `public/Ashirbad-Mishra-Resume.pdf` while keeping the same filename, or update both the `href` and `download` attributes in `index.html` when using a new name. Files in `public/` are copied to the production root during the build.

## Deployment

The repository includes a Render Blueprint in `render.yaml`:

- Build command: `npm ci && npm run build`
- Publish directory: `dist`
- Automatic deployments from commits to `main`

```bash
git push origin main
```

No environment variables are required for the static site.

## Repository automation

- GitHub Actions runs `npm ci` and `npm run build` on pushes to `main`, pull requests, and manual workflow runs.
- A scheduled workflow refreshes `public/project-stats.json` daily and commits only changed statistics. It can also be run manually from GitHub Actions.
- Dependabot opens grouped weekly pull requests for npm development dependencies and weekly pull requests for GitHub Actions updates.
- Render continues to deploy successful commits to `main` automatically.

## External data and privacy

- Public project cards load the checked-in `project-stats.json` file, so visitors do not make repository-stat requests to GitHub.
- Public project timelines request commits directly from the GitHub REST API when a visitor opens a timeline.
- The contribution graph uses the public `github-contributions-api.jogruber.de` feed.
- The automation section requests public GitHub events, caches the latest event locally for five minutes, and requires no token or account access.
- Experience-assistant queries and answers stay in the browser. It uses local keyword retrieval over curated public sources, not an external AI model.
- Project brief selections remain in the browser. Choosing **Use this brief** only fills the existing contact form.
- Contact actions open the visitor's email application; the site does not store or send form submissions itself.
