# Domain and DNS Setup

## Intended hostnames

- Product application: `sznly.safiullahkorai.com`
- Apex domain: `safiullahkorai.com` (separate root-domain website or redirect; not the Sznly app unless explicitly decided).
- Cloudflare-generated hostname: temporary validation only.

## Required Cloudflare setup

1. Add `safiullahkorai.com` to the Cloudflare account.
2. Confirm the registrar nameservers point to the nameservers assigned by Cloudflare.
3. Wait until Cloudflare reports the zone as active.
4. Deploy the Worker successfully before attaching the production hostname.
5. In Workers & Pages, open the Sznly Worker and add the custom domain `sznly.safiullahkorai.com`.
6. Let Cloudflare provision the required DNS record and TLS certificate.
7. Verify the hostname resolves to the intended Worker and HTTPS works.

For a Workers custom domain, use Cloudflare's custom-domain workflow rather than manually pointing the hostname to an arbitrary Pages or Vercel target. Do not create conflicting A, AAAA, or CNAME records. Follow the dashboard's generated record and validation state.

## GitHub deployment integration

Connect the repository to the selected Workers build/deploy workflow. Ensure the production branch is `main` (or the explicitly approved release branch). Preview builds must use preview secrets and must not publish to the production hostname.

## OAuth callback URLs

After the hostname is live, configure Supabase Auth Site URL and allowed redirect URLs for the production hostname and explicitly approved local/preview URLs. Configure each OAuth provider's callback URL from Supabase's current dashboard instructions. Do not guess provider callback URLs.

## Verification

- `https://sznly.safiullahkorai.com` serves the Sznly app.
- HTTP redirects to HTTPS.
- Certificate is valid.
- No redirect loop or hostname mismatch.
- OAuth login returns to the production hostname.
- Canonical metadata uses the intended hostname.
- Root-domain behavior remains independent.
- Preview deployments do not overwrite production DNS.

## Troubleshooting checklist

- Zone active and nameservers correct?
- Worker deployed and healthy on its temporary hostname?
- Custom domain attached to the correct Worker?
- Conflicting DNS records removed only after verifying their purpose?
- TLS issuance complete?
- Worker route/domain mapping correct?
- Supabase Site URL and redirect allowlist updated?
- Browser console and Worker logs checked for the actual failure?
