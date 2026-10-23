# Deploy on Oracle Cloud Always Free

This walkthrough runs the shop on a free Ubuntu VM behind Caddy with automatic
HTTPS. The example hostname is `dravera.duckdns.org`; replace it with your own.

Assumptions:

- Oracle Cloud account with a card for identity verification (Always Free
  resources are not charged).
- SSH key at `~/.ssh/dra-vera-oracle` and its public key added to the VM.
- App files uploaded to `/opt/dra-vera` on the VM.

## 1. Create the VM

1. Sign in to <https://cloud.oracle.com> and pick your home region.
2. **Compute → Instances → Create instance**.
3. Image: **Ubuntu 24.04**.
4. Shape: **Ampere A1**, **2 OCPU / 12 GB** (within Always Free). If you get
   "out of host capacity", retry later, try another availability domain, or use
   `VM.Standard.E2.1.Micro` for a smaller test.
5. Boot volume: **50 GB**.
6. Add your public key:

   ```bash
   cat ~/.ssh/dra-vera-oracle.pub
   ```

7. Create the instance, then reserve its public IPv4 so the address does not
   change: **Instance details → Attached VNICs → VNIC → IPv4 addresses** (or
   **Networking → Reserved public IPs**). Note the public IP.

## 2. Open ports in Oracle

**Networking → Virtual Cloud Networks → your VCN → Security Lists → Default
Security List → Add ingress rules**:

| Source      | Protocol | Destination port |
| ----------- | -------- | ---------------- |
| `0.0.0.0/0` | TCP      | `80`             |
| `0.0.0.0/0` | TCP      | `443`            |
| `0.0.0.0/0` | UDP      | `443`            |

Keep the existing SSH rule (TCP 22). Save the rules.

## 3. Connect

```bash
chmod 600 ~/.ssh/dra-vera-oracle
ssh -i ~/.ssh/dra-vera-oracle ubuntu@YOUR_PUBLIC_IP
```

## 4. Install Docker and open the host firewall

From your local machine, create an archive without local secrets or build
output, then upload it:

```bash
cd /path/to/pharmacy-shop
tar \
  --exclude=node_modules --exclude=.next --exclude=.git \
  --exclude=.env --exclude=backups --exclude=data \
  --exclude='public/uploads/*' \
  -czf /tmp/dra-vera-deploy.tar.gz .
scp -i ~/.ssh/dra-vera-oracle /tmp/dra-vera-deploy.tar.gz \
  ubuntu@YOUR_PUBLIC_IP:/tmp/
```

On the server:

```bash
sudo mkdir -p /opt/dra-vera
sudo chown ubuntu:ubuntu /opt/dra-vera
tar -xzf /tmp/dra-vera-deploy.tar.gz -C /opt/dra-vera
cd /opt/dra-vera
sudo bash deploy/oracle/bootstrap.sh
```

The script installs Docker, enables it at boot, adds `ubuntu` to the `docker`
group, and allows SSH/80/443 through `ufw`. Reconnect SSH (or run
`newgrp docker`) before using `docker compose`.

## 5. Configure the shop

```bash
cd /opt/dra-vera
cp .env.example .env
nano .env
```

Set at least:

```dotenv
NEXT_PUBLIC_STORE_NAME="DRA VERA"
NEXT_PUBLIC_PHONE="+20 ..."
NEXT_PUBLIC_WHATSAPP="20..."
NEXT_PUBLIC_ADDRESS="..."
NEXT_PUBLIC_CURRENCY="EGP"

POSTGRES_PASSWORD="a-strong-database-password"

ADMIN_USERNAME="admin"
ADMIN_PASSWORD="a-strong-password"

SESSION_SECRET="paste-output-of-openssl-rand-hex-32"
COOKIE_SECURE="true"

SITE_ADDRESS="dravera.duckdns.org"
```

Do not set `DATABASE_URL` for Compose: `compose.yaml` connects the app to the
bundled `db` service and reuses `POSTGRES_PASSWORD`.

Generate the session secret with:

```bash
openssl rand -hex 32
```

`NEXT_PUBLIC_*` values are compiled into the image, so rebuild after changing
them.

## 6. Point a free DuckDNS subdomain at the VM

1. Sign in at <https://www.duckdns.org>.
2. Create a domain, e.g. `dravera`.
3. Set its current IP to the VM's reserved public IP.
4. Check from the server:

   ```bash
   dig +short dravera.duckdns.org
   ```

The answer must be the VM's public IP before starting Caddy.

## 7. Start the site

```bash
cd /opt/dra-vera
docker compose up -d --build
docker compose logs -f app db caddy
```

Caddy obtains a Let's Encrypt certificate automatically. PostgreSQL data is
stored in the `pgdata` Docker volume. Open:

- Storefront: `https://dravera.duckdns.org`
- Admin: `https://dravera.duckdns.org/admin`

To set or reset the admin password after the first start:

```bash
docker compose exec -u nextjs app \
  node scripts/create-admin.mjs admin 'a-new-strong-password'
```

## 8. Backups

```bash
docker compose exec -u nextjs app node scripts/backup.mjs
```

Backups are written to `/opt/dra-vera/backups/` and the newest 14 are kept.
Copy them off the server regularly:

```bash
rsync -av -e "ssh -i ~/.ssh/dra-vera-oracle" \
  ubuntu@YOUR_PUBLIC_IP:/opt/dra-vera/backups/ ./backups/
```

## 9. Update the site

Upload the changed files (or a new archive), then:

```bash
cd /opt/dra-vera
docker compose up -d --build
```

## 10. Keep the free VM

Oracle may reclaim idle Always Free instances. For a real shop, consider
upgrading the account to **Pay As You Go** (Always Free resources stay free) and
set a budget alert. Do not run CPU-burning scripts to fake activity.

## Troubleshooting

- **502 / site does not load**: `docker compose logs app db`; PostgreSQL must be
  healthy and the app must become healthy before Caddy starts.
- **Database authentication failed**: the `pgdata` volume keeps the password
  from its first initialization. If you change `POSTGRES_PASSWORD` later, keep
  the old value or recreate the volume (which deletes the data).
- **Certificate error**: confirm DuckDNS points to the reserved IP and TCP
  80/443 are open in both the VCN security list and `sudo ufw status`.
- **Admin login redirects**: `COOKIE_SECURE` must be `true` only when using
  HTTPS. Set it to `false` for a temporary HTTP test.
- **`docker compose` permission denied**: reconnect SSH after bootstrap, or run
  `newgrp docker`.
- **Out of host capacity**: retry, change availability domain, or use the AMD
  micro shape.
