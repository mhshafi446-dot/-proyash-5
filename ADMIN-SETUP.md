# PROYAHH-5 administrator authentication setup

This adds a real password check through a Cloudflare Worker. The public GitHub Pages site never contains the admin password. The password is added as a GitHub Actions repository secret; the workflow sends it to Cloudflare as a Worker runtime secret during deployment.

## Files added

- `admin-auth.js`: connects the existing administrator login dialog to the authentication API.
- `cloudflare/worker.js`: verifies the administrator and issues a signed four-hour session token.
- `cloudflare/wrangler.toml`: Worker configuration and a per-IP login rate limiter.
- `.github/workflows/deploy-admin-auth.yml`: manually deploys the Worker and uploads secrets without printing their values.

## 1. Create a Cloudflare account

Create or sign in to a Cloudflare account. Find your Account ID on the account overview page.

Create an API token using the **Edit Cloudflare Workers** template. Use the token only for this repository's deployment workflow. Do not paste it into a source file.

## 2. Add four GitHub Actions repository secrets

Open the repository:

`https://github.com/mhshafi446-dot/-proyash-5`

Go to **Settings → Secrets and variables → Actions → New repository secret**. Add these exact names:

| Secret name | Value |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | The Cloudflare API token you just created. |
| `CLOUDFLARE_ACCOUNT_ID` | Your Cloudflare Account ID. |
| `ADMIN_PASSWORD` | Your own strong, unique password. Use at least 20 characters. |
| `AUTH_SIGNING_SECRET` | A separate random signing key, at least 32 characters. Generate one locally with `openssl rand -hex 32`. |

Never put either secret value in `index.html`, `admin-auth.js`, a README, an issue, or a commit. GitHub encrypts repository secrets and makes them available to workflows only when explicitly referenced. The workflow uploads the two authentication secrets to Cloudflare; Cloudflare then exposes them only to the Worker at runtime.

## 3. Deploy the authentication Worker

After all four secrets are saved:

1. Open the repository's **Actions** tab.
2. Select **Deploy PROYAHH-5 Admin Authentication**.
3. Click **Run workflow**, keep branch `main`, and run it.
4. Open the completed run and find the `workers.dev` URL printed by the deployment step. It will look like `https://proyash5-admin-auth.<your-account-subdomain>.workers.dev`.

The workflow is manual by design, so adding the files will not trigger a failed deployment before your secrets are configured.

## 4. Connect the website to the Worker

Open `admin-auth.js` in GitHub and replace:

```js
const AUTH_API_URL = "https://REPLACE-WITH-YOUR-WORKER-URL";
```

with your exact `workers.dev` URL, without a trailing slash. Commit the change.

The `index.html` file loads `admin-auth.js` automatically. GitHub Pages will redeploy the site after the commit.

## 5. Test

1. Open `https://mhshafi446-dot.github.io/-proyash-5/`.
2. Open the Administrator login dialog.
3. Sign in with username `ahrafi123` and the password you saved as `ADMIN_PASSWORD`.
4. Confirm that the dialog reports successful authentication.
5. Try a wrong password; it must be rejected.

The session token stays in page memory (not localStorage) and expires after four hours. Reloading the page signs you out, so you must log in again.

## Important scope

This enables secure administrator sign-in only. The current site still needs protected server-side endpoints and shared storage before an administrator can publish notices, videos, curated photos, or community uploads for all visitors. Do not treat hiding a button or section in browser JavaScript as access control; every future write endpoint must verify the signed session on the server.

The Worker includes an approximate rate limit of five login attempts per minute per IP address, applied separately within Cloudflare locations. Cloudflare documents that its built-in rate limiter is approximate rather than a strict global counter.
