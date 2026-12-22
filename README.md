# PROYADH-5 — Social Work

Public-facing website prototype for the PROYAHH-5 Social Work learning community.

## Included in this release

- Branded homepage with the supplied PROYAHH-5 emblem
- Social Work course catalogue (BSW 101–108)
- Administrator profile for Ahmod Hasan Rafi
- Study-note and community-photo submission interfaces
- Separate administrator-curated photo area
- Administrator-only video and notice interfaces
- 24-hour Bangladesh clock
- Responsive layout and theme toggle

## Important deployment note

This release is a static frontend prototype. GitHub Pages can host the public website, but it does not provide a database, user authentication, secure admin roles, or shared file storage. Submissions made in this prototype are browser-local and are not shared with other visitors. Connect a backend (for example, Supabase with database and storage policies) before treating public uploads, admin-only publishing, or role permissions as production-secure.

## Deploy with GitHub Pages

1. Create a **public** GitHub repository named `proyahh-5` under the intended GitHub account.
2. Upload the contents of this folder to the repository's `main` branch. Keep `index.html` at the repository root.
3. Open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
4. The included workflow deploys the site after pushes to `main` and can also be run manually from the Actions tab.
5. The project site URL will be `https://<github-username>.github.io/proyahh-5/`.

GitHub Pages publication is public. Check all displayed contact details and photos before publishing.
