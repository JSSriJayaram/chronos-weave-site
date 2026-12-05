# Sri Jayaram - Portfolio

This is the personal portfolio website of Sri Jayaram, a Computer Science undergraduate focused on AI/ML.

## Tech Stack

- **Vite**
- **React**
- **TypeScript**
- **Tailwind CSS**
- **Framer Motion**
- **Three.js** (react-three-fiber)
- **shadcn-ui**

## Getting Started

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

## Structure

- `src/data/portfolio.ts`: project list and profile text
- `src/data/stories.ts`, `src/data/deblur.ts`: results shown under each project
- `src/data/architectures.ts`: the 3D layout of each project
- `src/components`: UI components
- `src/pages`: main page
- `public/deblur`, `public/projects`: result images
- `scripts/snapshot.mjs`: saves a copy of coding activity, used if a live request fails

## Coding activity

GitHub and LeetCode are fetched through the `/proxy` rewrites (`vite.config.ts` locally,
`vercel.json` in production). Codeforces is called directly. Refresh the saved copy with:

```bash
node scripts/snapshot.mjs
```

## License

All rights reserved.
