# Frontend static hosting (SPA fallback)

The frontend is a single-page app (React Router with clean URLs like
`/spiritual-resources`). Any static host must serve `index.html` for
unknown paths, otherwise deep links opened directly (common on phones,
e.g. from a bookmark or shared link) return 404.

The repo already includes:
- `public/_redirects` — Netlify (and most hosts that read this file)
- `public/.htaccess` — Apache / cPanel hosting (copied into `dist/` on build)
- `vercel.json` — Vercel rewrites

For Nginx, use this in the server block:

```nginx
location / {
  root /var/www/brcsa/dist;
  try_files $uri $uri/ /index.html;
}
```

If you host on another platform, apply the equivalent "SPA rewrite /
history fallback" setting. After deploying the new build, opening
`/spiritual-resources` directly on a phone should load the page.
