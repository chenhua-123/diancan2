#!/bin/bash

# SSL证书配置脚本 (使用Let's Encrypt)

set -e

echo "================================"
echo "SSL证书配置"
echo "================================"

# 检查域名参数
if [ -z "$1" ]; then
    echo "用法: ./ssl-setup.sh yourdomain.com"
    exit 1
fi

DOMAIN=$1
EMAIL="admin@${DOMAIN}"

echo "域名: ${DOMAIN}"
echo "邮箱: ${EMAIL}"

# 安装certbot
if ! command -v certbot &> /dev/null; then
    echo "安装certbot..."
    apt-get update
    apt-get install -y certbot
fi

# 停止nginx
docker-compose -f ../docker/docker-compose.yml stop nginx

# 申请证书
echo "申请SSL证书..."
certbot certonly --standalone \
    --preferred-challenges http \
    --email ${EMAIL} \
    --agree-tos \
    --no-eff-email \
    -d ${DOMAIN} \
    -d www.${DOMAIN}

# 复制证书到nginx目录
echo "复制证书..."
mkdir -p ../nginx/ssl
cp /etc/letsencrypt/live/${DOMAIN}/fullchain.pem ../nginx/ssl/
cp /etc/letsencrypt/live/${DOMAIN}/privkey.pem ../nginx/ssl/

# 重启nginx
docker-compose -f ../docker/docker-compose.yml start nginx

echo "✅ SSL证书配置完成!"
echo ""
echo "证书路径:"
echo "  - 证书: /etc/letsencrypt/live/${DOMAIN}/fullchain.pem"
echo "  - 密钥: /etc/letsencrypt/live/${DOMAIN}/privkey.pem"
echo ""
echo "⚠️  证书将在90天后过期,请设置自动续期:"
echo "  certbot renew --dry-run"
