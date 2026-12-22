# PROYAHH-5 — Social Work

Public-facing website for the PROYAHH-5 Social Work learning community.

## Website

- Repository: https://github.com/mhshafi446-dot/-proyash-5
- GitHub Pages URL: https://mhshafi446-dot.github.io/-proyash-5/

## Included

- Branded homepage with the supplied PROYAHH-5 emblem
- Social Work course catalogue (BSW 101–108)
- Administrator profile for Ahmod Hasan Rafi
- Public study-note contribution interface
- Separate admin-curated and community photo galleries
- Administrator-only video and notice sections
- 24-hour Bangladesh clock
- Responsive layout and theme toggle

## GitHub Pages deployment

The workflow at `.github/workflows/deploy.yml` deploys the root of this repository to GitHub Pages whenever a commit is pushed to `main`, and supports manual runs from the Actions tab.

One-time setup:
1. Open **Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Open the **Actions** tab and check the latest **Deploy PROYAHH-5 to GitHub Pages** run.
4. The published address is https://mhshafi446-dot.github.io/-proyash-5/.

## Administrator account setup

- Requested administrator username: `ahrafi123` (reserved for the secure admin account; it is not an active login yet).
- No administrator password is stored in this repository.
- Create the admin login through the authentication provider after the backend is connected. Do not commit passwords, password hashes, service-role keys, or private API keys.

## Security and functionality status

This repository currently contains a static frontend prototype. GitHub Pages can host the public interface, but it does not provide a private database, secure user authentication, role enforcement, or shared file storage.

- Study-note and community-photo uploads in the current prototype are browser-local previews. They do not become visible to other visitors.
- Admin-curated photos, videos and official notices need a protected backend before administrative publishing can be enforced.
- Do not put administrator passwords, private API keys, or service-role keys in `index.html`, repository files, or the deployed static website.
- The requested admin username can be reserved for the administrator account, but its password must be created and stored through the authentication provider, not hardcoded into this public repository.

Connect a backend such as Supabase with Row Level Security and protected storage policies before enabling real community uploads or administrator publishing.
