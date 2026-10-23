#!/usr/bin/env bash
set -euo pipefail

if [[ "${EUID}" -ne 0 ]]; then
  echo "Run with sudo: sudo bash deploy/oracle/bootstrap.sh" >&2
  exit 1
fi

APP_USER="${SUDO_USER:-ubuntu}"
if ! id "${APP_USER}" >/dev/null 2>&1; then
  APP_USER="ubuntu"
fi

export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y ca-certificates curl gnupg ufw

install -m 0755 -d /etc/apt/keyrings
if [[ ! -f /etc/apt/keyrings/docker.asc ]]; then
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg \
    -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
fi

ARCH="$(dpkg --print-architecture)"
CODENAME="$(. /etc/os-release && echo "${VERSION_CODENAME}")"
printf 'deb [arch=%s signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu %s stable\n' \
  "${ARCH}" "${CODENAME}" > /etc/apt/sources.list.d/docker.list

apt-get update
apt-get install -y \
  docker-ce \
  docker-ce-cli \
  containerd.io \
  docker-buildx-plugin \
  docker-compose-plugin

systemctl enable --now docker
usermod -aG docker "${APP_USER}"

ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 443/udp
ufw --force enable

cat <<EOF
Docker is installed and enabled at boot.

Reconnect SSH (or run: newgrp docker), then:

  cd $(pwd)
  cp .env.example .env
  nano .env
  docker compose up -d --build

Make sure SITE_ADDRESS points at the DuckDNS hostname and COOKIE_SECURE is
"true" before starting the site.
EOF
