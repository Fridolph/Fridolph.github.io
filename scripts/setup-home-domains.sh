#!/usr/bin/env bash
#
# 为个人主页配置独立 Nginx 站点（在 ECS 上以 root 执行）。
#
# 只新增 /etc/nginx/conf.d/fridolph-top-home.conf，并只续签
# /etc/letsencrypt/live/fridolph.top/ 这一张证书。不会改动现有
# blog / resume / interview 等 server 块，也不会删除任何既有文件。
#
# 运行前提：HOMEPAGE_HOSTS 覆盖的域名均已指向本机（工作流会先在 runner 上预检）。
# HOMEPAGE_HOSTS=both 同时接管根域名与 www；apex-only 仅先接管根域名。

set -Eeuo pipefail

readonly DOMAIN_PRIMARY="fridolph.top"
readonly DOMAIN_WWW="www.fridolph.top"
readonly SITE_ROOT="/home/fys-pages"
readonly SITE_CONF="/etc/nginx/conf.d/fridolph-top-home.conf"
readonly CERT_NAME="fridolph.top"
readonly CERT_LIVE="/etc/letsencrypt/live/fridolph.top"
readonly RENEWAL_CONF="/etc/letsencrypt/renewal/fridolph.top.conf"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
readonly STAMP
readonly BACKUP_DIR="/root/homepage-domains-backup-${STAMP}"
TMP_CONF="$(mktemp)"
readonly TMP_CONF
HOMEPAGE_HOSTS="${HOMEPAGE_HOSTS:-both}"

log() {
  printf '[home-domains] %s\n' "$*"
}

die() {
  printf '[home-domains] ERROR: %s\n' "$*" >&2
  exit 1
}

case "$HOMEPAGE_HOSTS" in
  both) HOSTS=("$DOMAIN_PRIMARY" "$DOMAIN_WWW") ;;
  apex-only) HOSTS=("$DOMAIN_PRIMARY") ;;
  *) die "HOMEPAGE_HOSTS 必须是 both 或 apex-only" ;;
esac
readonly HOMEPAGE_HOSTS
readonly -a HOSTS
SERVER_NAMES="${HOSTS[*]}"
readonly SERVER_NAMES

cleanup() {
  rm -f "$TMP_CONF"
}
trap cleanup EXIT

rollback_site_conf() {
  if [[ -f "$BACKUP_DIR/site.conf.before" ]]; then
    install -m 644 "$BACKUP_DIR/site.conf.before" "$SITE_CONF"
  else
    rm -f "$SITE_CONF"
  fi
  if nginx -t >/dev/null 2>&1; then
    reload_nginx >/dev/null 2>&1 || true
  fi
}

find_nginx_master() {
  local pidfile=""
  local pid=""
  for pidfile in /run/nginx.pid /var/run/nginx.pid; do
    if [[ -s "$pidfile" ]]; then
      pid="$(tr -d '[:space:]' < "$pidfile")"
      if [[ "$pid" =~ ^[0-9]+$ ]] && kill -0 "$pid" 2>/dev/null; then
        printf '%s\n' "$pid"
        return 0
      fi
    fi
  done
  pid="$(ps -eww -o pid=,args= | awk '/[n]ginx: master process/ { print $1; exit }')"
  [[ -n "$pid" ]] || return 1
  printf '%s\n' "$pid"
}

reload_nginx() {
  local master_pid=""
  nginx -t
  if command -v systemctl >/dev/null 2>&1 && systemctl is-active --quiet nginx; then
    systemctl reload nginx
  else
    master_pid="$(find_nginx_master)" || die "找不到正在运行的 Nginx 主进程，无法重载"
    log "Nginx 未由 systemd 托管，向主进程 ${master_pid} 发送 HUP 重载"
    kill -HUP "$master_pid"
  fi
  sleep 1
}

write_http_conf() {
  sed "s|__SERVER_NAMES__|${SERVER_NAMES}|g" > "$TMP_CONF" <<'NGINX'
# Managed by Fridolph.github.io scripts/setup-home-domains.sh
# Temporary HTTP-only block while the certificate is being issued.
server {
    listen 80;
    listen [::]:80;
    server_name __SERVER_NAMES__;

    root /home/fys-pages;
    index index.html;

    location ^~ /.well-known/acme-challenge/ {
        default_type text/plain;
        try_files $uri =404;
    }

    location / {
        try_files $uri $uri.html $uri/ =404;
    }
}
NGINX
}

write_tls_conf() {
  sed "s|__SERVER_NAMES__|${SERVER_NAMES}|g" > "$TMP_CONF" <<'NGINX'
# Managed by Fridolph.github.io scripts/setup-home-domains.sh
# Only handles the hostnames in this file; other server blocks are separate.
server {
    listen 80;
    listen [::]:80;
    server_name __SERVER_NAMES__;

    location ^~ /.well-known/acme-challenge/ {
        root /home/fys-pages;
        default_type text/plain;
        try_files $uri =404;
    }

    location / {
        return 301 https://$host$request_uri;
    }
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name __SERVER_NAMES__;

    ssl_certificate /etc/letsencrypt/live/fridolph.top/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/fridolph.top/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;

    root /home/fys-pages;
    index index.html;

    add_header Strict-Transport-Security "max-age=31536000" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    gzip on;
    gzip_min_length 1024;
    gzip_comp_level 5;
    gzip_types text/plain text/css application/javascript application/json image/svg+xml;
    gzip_vary on;

    location = /index.html {
        expires -1;
    }

    location ^~ /assets/ {
        expires 1y;
        try_files $uri =404;
    }

    location ~* \.(?:css|js|mjs|svg|png|jpe?g|gif|webp|ico|woff2?)$ {
        expires 7d;
        access_log off;
        try_files $uri =404;
    }

    location / {
        try_files $uri $uri.html $uri/ =404;
    }
}
NGINX
}

[[ "$(id -u)" -eq 0 ]] || die "请以 root 身份执行"
command -v nginx >/dev/null 2>&1 || die "未找到 nginx"
command -v certbot >/dev/null 2>&1 || die "未找到 certbot"
command -v openssl >/dev/null 2>&1 || die "未找到 openssl"
command -v curl >/dev/null 2>&1 || die "未找到 curl"

[[ -s "$SITE_ROOT/index.html" ]] || die "站点入口不存在或为空：$SITE_ROOT/index.html"
grep -qF '蜀ICP备2026001212号' "$SITE_ROOT/index.html" \
  || die "站点入口未包含预期备案号，已停止，检查是否同步了正确的 dist"
[[ -f /etc/letsencrypt/options-ssl-nginx.conf ]] || die "缺少 Certbot 的 shared TLS 配置"
[[ -f /etc/letsencrypt/ssl-dhparams.pem ]] || die "缺少 Certbot 的 dh 参数"

# 防止意外覆盖其他站点：除待写入的主页配置外，其他 conf 不应声明这两个 host。
conflicts="$(
  find /etc/nginx/conf.d /etc/nginx/sites-enabled -maxdepth 2 -type f -name '*.conf' 2>/dev/null \
    | while IFS= read -r file; do
        [[ "$file" == "$SITE_CONF" ]] && continue
        awk -v file="$file" '
          /server_name[[:space:]]/ {
            for (i = 2; i <= NF; i++) {
              name = $i
              gsub(/;/, "", name)
              if (name == "fridolph.top" || name == "www.fridolph.top") {
                print file ":" $0
              }
            }
          }
        ' "$file"
      done || true
)"
[[ -z "$conflicts" ]] || die "其他 Nginx 配置已声明目标域名，已停止：$conflicts"

mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"
if [[ -f "$SITE_CONF" ]]; then
  cp -a "$SITE_CONF" "$BACKUP_DIR/site.conf.before"
fi
if [[ -f "$RENEWAL_CONF" ]]; then
  cp -a "$RENEWAL_CONF" "$BACKUP_DIR/fridolph.top.renewal.before"
fi
log "已备份原配置到 $BACKUP_DIR"

# 第一步只开 HTTP，以便 ACME 通过 80 端口完成验证。
write_http_conf
install -m 644 "$TMP_CONF" "$SITE_CONF"
if ! nginx -t; then
  rollback_site_conf
  die "HTTP 引导配置未通过 nginx -t"
fi
reload_nginx
log "已启用临时 HTTP 站点，开始签发证书"

# 旧证书（含 blog.fridolph.top 的共享 SAN）已过期；这里仅续签主页需要的两个名字。
# blog.fridolph.top 有自己独立的证书与 server 块，不受影响。
certbot_args=(
  certonly
  --webroot
  --webroot-path "$SITE_ROOT"
  --cert-name "$CERT_NAME"
  --key-type ecdsa
  --non-interactive
  --agree-tos
  --register-unsafely-without-email
  --expand
  --force-renewal
)
for domain in "${HOSTS[@]}"; do
  certbot_args+=(-d "$domain")
done
if ! certbot "${certbot_args[@]}"; then
  log "证书签发失败，回滚 Nginx 配置"
  rollback_site_conf
  die "certbot 未能签发证书；未切换 HTTPS"
fi

[[ -s "$CERT_LIVE/fullchain.pem" && -s "$CERT_LIVE/privkey.pem" ]] \
  || die "证书文件不存在，已停止"
openssl x509 -in "$CERT_LIVE/fullchain.pem" -noout -checkend 864000 >/dev/null \
  || die "新证书有效期不足 10 天，已停止"
cert_san="$(openssl x509 -in "$CERT_LIVE/fullchain.pem" -noout -ext subjectAltName)"
for domain in "${HOSTS[@]}"; do
  grep -qF "DNS:${domain}" <<<"$cert_san" || die "证书不包含 ${domain}"
done
log "证书已签发并覆盖 ${HOSTS[*]}；有效期至 $(openssl x509 -in "$CERT_LIVE/fullchain.pem" -noout -enddate | sed 's/^notAfter=//')"

write_tls_conf
install -m 644 "$TMP_CONF" "$SITE_CONF"
if ! nginx -t; then
  log "完整配置未通过 nginx -t，回滚到配置前的状态"
  rollback_site_conf
  die "完整 Nginx 配置未通过校验"
fi
reload_nginx
log "已启用 HTTPS 站点并重载 Nginx"

for host in "${HOSTS[@]}"; do
  http_code="$(
    curl -sS --noproxy '*' -o /dev/null -w '%{http_code}' --max-time 15 \
      --resolve "${host}:80:127.0.0.1" "http://${host}/"
  )"
  [[ "$http_code" == "301" ]] || die "HTTP 重定向检查失败：${host} -> ${http_code}"

  body="$(
    curl -fsS --noproxy '*' --max-time 15 \
      --resolve "${host}:443:127.0.0.1" "https://${host}/"
  )" || die "HTTPS 本机回环访问失败：${host}"
  grep -qF '蜀ICP备2026001212号' <<<"$body" \
    || die "HTTPS 响应不是新版主页：${host}"
  log "HTTPS 回环检查通过：https://${host}/"
done

grep -qE '^[[:space:]]*authenticator[[:space:]]*=[[:space:]]*webroot' "$RENEWAL_CONF" \
  || die "续签配置未使用 webroot，后续自动续签可能失败"
log "续签配置已切换到 webroot：$RENEWAL_CONF"

if certbot renew --dry-run --cert-name "$CERT_NAME"; then
  log "certbot renew --dry-run 通过"
else
  die "certbot renew --dry-run 未通过；站点已启用，但需要修复续签后才能收尾"
fi

log "完成：${HOSTS[*]} 已由独立 Nginx 站点提供服务"
