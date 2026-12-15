# GitHub Pages

This frontend is deployed from this repository with GitHub Actions. Set the repository Actions variable `VITE_API_BASE_URL` to the public MonsterASP.NET API address ending in `/api`, such as `https://your-api-host/api`. Set optional `VITE_BASE_PATH` to `/` only if using a custom domain; otherwise the Vite configuration derives the repository path.

Enable **Settings → Pages → Build and deployment → Source → GitHub Actions**. The public page is `https://<github-owner>.github.io/<repository>/`. Hash-based routing supports direct links and browser refreshes on Pages.
