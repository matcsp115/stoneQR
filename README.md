# stoneQR / IPme

Public frontend for IPme QR pass registration. Hosted on GitHub Pages.

Workflow:
1. Subscriber submits email on the public page.
2. Backend sends confirmation email: submission received, waiting for approval.
3. Owner approves in dashboard.
4. Backend emails one unique QR code per approved email.

Frontend is ready. Backend (database + approval + email, e.g. Google Apps Script / Supabase / Cloudflare) to be connected by setting `API_URL` in `index.html`.

Modify through Stonely via GitHub: ask Stonely to edit and push.
