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

- Administrator username: `ahrafi123`.
- The existing login dialog is connected to `admin-auth.js`.
- Follow [ADMIN-SETUP.md](ADMIN-SETUP.md) to add GitHub Actions secrets and deploy the Cloudflare authentication Worker.
- Never commit the administrator password, signing secret, Cloudflare API token, password hashes, or private API keys.

## Security and functionality status

GitHub Pages hosts the public static interface. It does not provide a private database, secure server-side role enforcement, or shared file storage by itself.

- Administrator sign-in is handled by the separate Cloudflare Worker after setup is completed.
- The password is entered as a GitHub Actions repository secret and uploaded to Cloudflare as a Worker runtime secret by the deployment workflow. It is never embedded in public website code.
- Study-note and community-photo uploads in the current prototype are browser-local previews. They do not become visible to other visitors.
- Admin-curated photos, videos, official notices, and community publishing still need protected server-side endpoints and shared storage before those actions can be securely enabled.
- Do not treat client-side buttons, hidden sections, or JavaScript checks as access control. Every future publishing or upload endpoint must verify the signed admin session on the server.
