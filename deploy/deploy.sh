#!/usr/bin/env bash
# ============================================================
# 个人介绍网站 · 一键部署脚本（Ubuntu / Debian）
#
# 使用方法：
#   1. 把整个项目上传到服务器（比如 /home/ubuntu/my-site）
#   2. cd 到项目根目录
#   3. sudo bash deploy/deploy.sh
#
# 脚本会做：
#   安装 Nginx → 创建网站目录 → 复制网站文件 → 生成站点配置 → 重启 Nginx
# ============================================================

set -e

SITE_DIR="/var/www/my-site"
NGINX_AVAILABLE="/etc/nginx/sites-available/my-site"
NGINX_ENABLED="/etc/nginx/sites-enabled/my-site"

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

info() { echo -e "${BLUE}[INFO]${NC} $1"; }
success() { echo -e "${GREEN}[OK]${NC} $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

# 1. 检查 root 权限
if [ "$EUID" -ne 0 ]; then
  error "请用 sudo 运行：sudo bash deploy/deploy.sh"
fi

# 2. 确认在项目根目录
if [ ! -f "./index.html" ]; then
  error "当前目录找不到 index.html，请先 cd 到项目根目录"
fi

# 3. 询问域名或 IP
read -p "请输入你的服务器公网 IP 或域名（直接回车用 localhost）: " SERVER_NAME
SERVER_NAME=${SERVER_NAME:-localhost}
info "server_name 设置为: $SERVER_NAME"

# 4. 安装 Nginx
if ! command -v nginx >/dev/null 2>&1; then
  info "正在安装 Nginx ..."
  apt update
  apt install -y nginx
  success "Nginx 安装完成"
else
  success "Nginx 已安装，跳过"
fi

# 5. 创建网站目录并复制文件
info "正在部署网站文件到 $SITE_DIR ..."
mkdir -p "$SITE_DIR"
cp -r ./index.html ./css ./js "$SITE_DIR/" 2>/dev/null || true
# 可选文件：头像、简历
[ -d ./images ] && cp -r ./images "$SITE_DIR/" 2>/dev/null || true
[ -f ./resume.pdf ] && cp ./resume.pdf "$SITE_DIR/" 2>/dev/null || true
success "网站文件已复制"

# 6. 设置权限
chmod -R 755 "$SITE_DIR"
success "目录权限已设置"

# 7. 生成 Nginx 站点配置
info "正在生成 Nginx 配置 ..."
cat > "$NGINX_AVAILABLE" <<EOF
server {
    listen 80;
    listen [::]:80;
    server_name $SERVER_NAME;
    root $SITE_DIR;
    index index.html;

    location ~* \.(css|js|png|jpg|jpeg|gif|ico|svg|woff2?)\$ {
        expires 7d;
        add_header Cache-Control "public, immutable";
    }

    location / {
        try_files \$uri \$uri/ =404;
    }
}
EOF

# 8. 启用站点
if [ ! -e "$NGINX_ENABLED" ]; then
  ln -s "$NGINX_AVAILABLE" "$NGINX_ENABLED"
fi
# 移除默认站点避免冲突
[ -e /etc/nginx/sites-enabled/default ] && rm -f /etc/nginx/sites-enabled/default

# 9. 检查配置并重启
info "正在检查 Nginx 配置 ..."
nginx -t || error "Nginx 配置检查失败，请检查上面的报错"
systemctl restart nginx
systemctl enable nginx >/dev/null 2>&1 || true

success "============================================"
success "部署完成！请在浏览器访问 http://$SERVER_NAME"
success "如果访问不了，请检查云服务器安全组是否放行 80 端口"
success "============================================"
