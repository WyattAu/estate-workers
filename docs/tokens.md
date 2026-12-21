# Cloudflare token scope map (empirically verified)

A token's file name is not its scope. This table records what was
actually verified by probing the API, not what the names suggest.
Verified 2026-12-19..21 on the wyattau.com zone (55ec52794cd169def38cb5ca2cad3481).

| Key file | Verified able | Verified NOT able |
|---|---|---|
| `cloudflare-wyattau-com` | Zone bot_management read/write (AI crawler policies), Workers scripts read/upload, Workers routes read/create/delete, Pages projects list, DNS record delete (MX), Email Routing disable, Workers observability telemetry query | nothing found yet |
| `cloudflare-dns-token` | DNS TXT read/write, MX create | bot_management (auth error) |
| `cloudflare-api-token` | Pages deploy (`wrangler pages deploy`) | DNS read/write (auth error / 10405), bot_management |
| `cloudflare-email-routing-token` | Email routing rules read | Email routing disable (auth error) |
| `cloudflare-hyperdrive-token` | bot_management read | untested beyond that |
| `cloudflare-api-token-old` | untested | untested |

## Lessons

1. Prefer `cloudflare-wyattau-com` for zone-wide operations; it is the
   broadest verified token.
2. Probe before concluding "no permission": the same operation can be
   allowed on one token and denied on another whose name sounds more
   specific (DNS edits failed on `cloudflare-api-token`, worked on the
   "wyattau-com" and "dns" tokens).
3. The MX lock (Cloudflare error 890190, "zone is managed by Email
   Routing") is policy, not permission: disable Email Routing before
   touching MX records.
4. Rotate in one place: these files live in `~/.config/opencode/keys/`
   (0600). Never paste token values into docs, chat, or repos.
