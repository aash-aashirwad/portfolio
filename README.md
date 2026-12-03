# Ashirbad Mishra — Portfolio

A responsive developer portfolio built with TypeScript, Vite, semantic HTML, and modern CSS. It presents selected engineering work and gives potential clients an interactive way to turn an idea into a project brief.

**Live site:** [ashirbad-mishra-portfolio.onrender.com](https://ashirbad-mishra-portfolio.onrender.com)

## Features

- Five selected projects with repository links and technology tags
- On-demand GitHub commit timelines for public repositories
- Clear access messaging for private repositories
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

## Project structure

```text
.
├── index.html                 Main page and site content
├── public/
│   └── Ashirbad-Mishra-Resume.pdf
├── src/
│   ├── main.ts                Navigation, theme, contact form, and page behavior
│   ├── project-brief.ts       Interactive client brief generator
│   ├── project-timelines.ts   On-demand GitHub commit histories
│   ├── contributions.ts       GitHub contribution graph
│   └── style.css              Themes, components, and responsive layouts
├── render.yaml                Render static-site configuration
└── package.json               Scripts and development dependencies
```

## Update site content

- **Projects and general copy:** Edit `index.html`.
- **Project brief recommendations:** Edit the content maps in `src/project-brief.ts`.
- **Commit timelines:** Add a `data-repository="owner/repository"` attribute to a project's `.project-timeline` element. Omit it for private repositories.
- **Theme, layout, or components:** Edit `src/style.css`.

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

## External data and privacy

- Public project timelines request commits directly from the GitHub REST API when a visitor opens a timeline.
- The contribution graph uses the public `github-contributions-api.jogruber.de` feed.
- Project brief selections remain in the browser. Choosing **Use this brief** only fills the existing contact form.
- Contact actions open the visitor's email application; the site does not store or send form submissions itself.
