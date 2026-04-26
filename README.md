# SW Party

Static Nintendo Switch wishlist app.

Users search a local catalog snapshot, build a wanted list, and share that list through the page URL. No accounts, backend, or database are required.

## Local Development

```bash
npm install
npm run dev
```

## Quality Checks

```bash
npm run lint
npm run build
```

## How It Stays Cheap To Host

- The app is a static Vite build.
- The selected games are stored in the `l` query parameter.
- The catalog is fetched as a static asset at runtime instead of being bundled into the main JavaScript file.
- No server-side storage is needed.

## Static Hosting

This project is ready for static hosting providers such as:

- Cloudflare Pages
- Netlify
- Vercel
- GitHub Pages

Recommended build settings:

- Build command: `npm run build`
- Output directory: `dist`

## Catalog Source

The catalog snapshot is generated from Wikidata and stored in `src/data/catalog.json`.
