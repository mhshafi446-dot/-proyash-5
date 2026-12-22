# PROYASH-5 administrator publishing setup

This repository now includes a Cloudflare Worker for administrator sign-in and protected publishing. The public GitHub Pages website never receives the admin password or the Supabase secret key.

## What the administrator can publish

After setup is complete, sign in to the website using username **ahrafi123**. The publishing dashboard opens automatically.

- **Photo:** upload JPG, PNG, WEBP, GIF or AVIF (maximum 6 MB). It appears in Admin-curated photos.
- **Video:** paste a YouTube video URL, add a title and optional description. The website embeds the video. The video file remains hosted by YouTube.
- **Notice:** add a title and notice text. It appears on the public Notice board.
- **Delete:** remove a published item from the dashboard. The public page refreshes its content after publishing or deleting.

Community Photos and public Study Notes remain separate from the administrator-curated collection.

## 1. Prepare the Supabase database

1. Open the existing Supabase project: https://supabase.com/dashboard/project/qajohtuqmhusbthrxexy
2. Open **SQL Editor → New query**.
3. Open **supabase/setup-admin-content.sql** in this repository, copy the whole file, paste it into the SQL Editor and click **Run**.
4. Confirm that the **admin_content** table and **admin-media** Storage bucket have been created.

The admin-media bucket is public for viewing. Anonymous visitors have read-only access. Publishing and deleting are performed by the Worker using its server-side secret key.

## 2. Create the Cloudflare deployment token

1. Sign in to Cloudflare and open **Manage Account → Account API tokens**.
2. Choose **Create Token**.
3. Select the **Edit Cloudflare Workers** template.
4. Limit Account Resources to the Cloudflare account you will use for this site.
5. Create the token and copy it once.
6. Find the Account ID in the Cloudflare account overview.

Do not use the Global API Key. Do not put the token into index.html, admin-auth.js, or any other source file.

## 3. Copy the Supabase server key

1. Open the Supabase project and go to **Project Settings → API Keys**.
2. Copy the **secret key** beginning with **sb_secret_**. Do not copy the publishable key for this step.
3. This secret key gives elevated server-side access. It must stay in Cloudflare Worker secrets and must never be placed in the browser or committed to GitHub.

The current website already uses its public publishable key for visitor-facing Community Photos and Study Notes. That public key is not the key requested here.

## 4. Add five GitHub Actions repository secrets

Open this repository:

https://github.com/mhshafi446-dot/-proyash-5/settings/secrets/actions

Choose **New repository secret** and add these exact names:

| Secret name | What to put there |
| --- | --- |
| CLOUDFLARE_API_TOKEN | The scoped Cloudflare API token created in Step 2. |
| CLOUDFLARE_ACCOUNT_ID | The Cloudflare Account ID from Step 2. |
| ADMIN_PASSWORD | Your own strong, unique password. Use at least 20 characters. |
| AUTH_SIGNING_SECRET | A separate random signing key. On Linux, generate it with: openssl rand -hex 32 |
| SUPABASE_SECRET_KEY | The Supabase secret key beginning with sb_secret_ from Step 3. |

GitHub encrypts these repository secrets. The workflow sends the authentication password, signing secret and Supabase secret to Cloudflare as Worker secrets without printing their values.

Never paste any secret into a chat, public issue, source file or commit.

## 5. Deploy the Cloudflare Worker

After all five secrets are saved:

1. Open the repository's **Actions** tab.
2. Select **Deploy PROYASH-5 Admin Authentication**.
3. Click **Run workflow**, keep branch **main**, and run it.
4. Open the completed run and find the **workers.dev** URL printed by the deployment step. It should look like https://proyash5-admin-auth.your-account-subdomain.workers.dev.

For the first deployment, run this workflow manually after all five secrets are saved. Future changes under `cloudflare/` or to the deployment workflow trigger an automatic Worker deployment. The workflow will fail until all five secrets have been added.

## 6. Connect the website to the Worker

1. Open **admin-auth.js** in GitHub.
2. Find the **AUTH_API_URL** line.
3. Replace the placeholder https://REPLACE-WITH-YOUR-WORKER-URL with the exact workers.dev URL from Step 5. Do not add a trailing slash.
4. Commit the change to **main**. GitHub Pages will publish the updated website automatically.

## 7. Test the publishing dashboard

1. Open https://mhshafi446-dot.github.io/-proyash-5/.
2. Open **Admin Login** and sign in as **ahrafi123** with the password stored in the ADMIN_PASSWORD secret.
3. The Publishing dashboard should open.
4. Publish a test photo, a YouTube video link and a test notice.
5. Open the website in a private/incognito window or another browser and confirm that all three items are visible to visitors.
6. Return to the dashboard and delete the test items.

The admin session lasts four hours in the current browser tab and is not stored in localStorage.

## 8. Automatic 15-day content cleanup

The Cloudflare Worker runs an automatic cleanup every hour. It checks the content creation date and permanently removes eligible content once it is at least **15 days old**. The next hourly run normally removes it within one additional hour.

The retention rule covers only:

- Public Study Notes and their files in the `study-notes` Storage bucket.
- Administrator-published YouTube video entries in `admin_content`. This removes the entry from PROYASH-5; it does not delete the original YouTube video.
- Official notices in `admin_content`.

The following are deliberately excluded and are not selected by the cleanup query:

- Community Photos and files in the `community-photos` bucket.
- Admin-curated photos and files in the `admin-media` bucket.
- Permanent Course PDFs and other separately stored course materials.

For Study Notes, the Worker removes the Storage object first and deletes the database record only if the file deletion succeeds. This avoids leaving orphaned files or broken records when Storage reports an error.

No extra GitHub secret or SQL command is needed for the scheduled cleanup. After updating the repository, open **Actions → Deploy PROYASH-5 Admin Authentication → Run workflow** once to deploy the revised Worker with its hourly schedule. You can verify the Worker deployment from the workflow's successful run.
## Important security notes

- Never put SUPABASE_SECRET_KEY, ADMIN_PASSWORD, AUTH_SIGNING_SECRET or CLOUDFLARE_API_TOKEN in browser code or GitHub source files.
- The Supabase secret key bypasses Row Level Security. Treat it as a master key and keep it only in Worker secrets.
- The publishable Supabase key may be visible in the website; database and Storage access must still be limited by RLS policies.
- The Cloudflare API token is only for deploying the Worker. The website does not need a Cloudflare API key.
- This setup uses YouTube links for videos. Direct video-file uploads are intentionally not enabled in this version.
