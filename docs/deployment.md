# 云服务器部署指南

> 目标：把网站部署到云服务器，让任何人都能通过公网访问。
> 本指南面向**零基础**，每一步都写得很细。当前阶段只需阅读，等你买好服务器再执行。

## 一、先理解整体流程

```
本地网站文件
   │
   │ ① 用 Git 推送到 GitHub
   ▼
GitHub 仓库
   │
   │ ② 在服务器上 git clone 拉取
   ▼
服务器上的网站目录（如 /var/www/my-site）
   │
   │ ③ Nginx 把这个目录对外提供访问
   ▼
公网访问 http://你的服务器IP
```

我们的网站是**纯静态页面**（HTML/CSS/JS），不需要跑 Node.js 或数据库，所以部署非常简单：只要一个 Web 服务器（Nginx）把文件发出去就行。

## 二、方案选择

| 方案 | 优点 | 缺点 | 适合 |
| --- | --- | --- | --- |
| **A. 云服务器 + Nginx**（本指南） | 真正掌握服务器部署，老师要求的最佳实践 | 需要买服务器（学生机约 10～20 元/月） | ✅ 推荐，符合老师要求 |
| B. GitHub Pages | 免费、零配置 | 学不到服务器部署 | 备选 |
| C. EdgeOne Pages / Vercel | 免费、快 | 同上 | 备选 |

> 本作业老师明确希望你们**掌握服务器的简单部署**，所以选方案 A。

## 三、购买云服务器

### 1. 选哪家

- **腾讯云轻量应用服务器**（推荐，学生优惠多）
- **阿里云轻量应用服务器**
- 两家操作差不多，选有学生优惠的即可。

### 2. 配置建议

| 配置项 | 建议值 |
| --- | --- |
| 机型 | 轻量应用服务器 / 最低配即可 |
| CPU / 内存 | 1 核 1G 或 2 核 2G |
| 操作系统 | **Ubuntu 22.04 LTS**（本指南按这个写） |
| 地域 | 随便，选离你近的 |
| 带宽 | 默认即可 |

### 3. 学生优惠

腾讯云/阿里云都有「学生专区」，凭学生证认证后可以买到很便宜的机器（约 10 元/月起）。买之前先搜一下「腾讯云 学生机」「阿里云 学生优惠」。

## 四、连接服务器

买好后你会拿到三个信息：

- **公网 IP**：比如 `123.45.67.89`
- **用户名**：Ubuntu 默认是 `ubuntu`
- **密码**：购买时设置的，或重置后得到的

### 方式一：用 SSH 命令连接（推荐）

在你的电脑上打开终端（Windows 用 Git Bash 或 PowerShell）：

```bash
ssh ubuntu@123.45.67.89
```

首次连接会提示 `Are you sure you want to continue connecting?`，输入 `yes` 回车，然后输入密码即可。

> 输入密码时屏幕上不会显示任何字符，这是正常的，输完直接回车。

### 方式二：用云厂商的网页控制台

腾讯云/阿里云控制台都有「登录」按钮，点开是网页版终端，不用装任何软件。新手可以先用这个。

## 五、在服务器上安装 Nginx

连上服务器后，依次执行（Ubuntu 系统）：

```bash
# 1. 更新软件包列表
sudo apt update

# 2. 安装 Nginx
sudo apt install -y nginx

# 3. 启动 Nginx 并设置开机自启
sudo systemctl start nginx
sudo systemctl enable nginx

# 4. 检查是否安装成功
nginx -v
```

此时在浏览器访问 `http://你的公网IP`，应该能看到 Nginx 的欢迎页面。如果看不到，检查云服务器控制台的**防火墙/安全组**是否放行了 **80 端口**。

## 六、上传网站文件

### 方法一：用 Git 拉取（推荐，能体现版本管理）

1. 在服务器上安装 Git：

```bash
sudo apt install -y git
```

2. 克隆你的仓库：

```bash
sudo git clone https://github.com/aoli0208/my-web-homework.git /var/www/my-site
```

> 如果仓库是私有的，需要配置 Personal Access Token，或者改用方法二。

3. 进入目录确认文件：

```bash
cd /var/www/my-site && ls -la
```

### 方法二：用 scp 直接上传（在本地电脑执行）

```bash
# 在本地电脑的终端执行，把整个项目目录传上去
scp -r ./ ubuntu@123.45.67.89:/var/www/my-site
```

### 方法三：用一键部署脚本（最简单）

开发完成后，把 `deploy/deploy.sh` 上传到服务器并执行：

```bash
# 在本地上传脚本
scp deploy/deploy.sh ubuntu@123.45.67.89:~/

# 在服务器上执行
ssh ubuntu@123.45.67.89
chmod +x ~/deploy.sh
sudo bash ~/deploy.sh
```

脚本会自动完成：安装 Nginx → 创建网站目录 → 复制文件 → 配置站点 → 重启 Nginx。

## 七、配置 Nginx

在服务器上创建站点配置：

```bash
sudo nano /etc/nginx/sites-available/my-site
```

把下面内容粘贴进去（`server_name` 改成你的 IP 或域名）：

```nginx
server {
    listen 80;
    server_name 123.45.67.89;          # 改成你的公网 IP 或域名
    root /var/www/my-site;              # 网站文件目录
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
}
```

> 项目里也提供了一份完整配置：`deploy/nginx.conf`，可以直接参考。

启用配置：

```bash
# 创建软链接启用站点
sudo ln -s /etc/nginx/sites-available/my-site /etc/nginx/sites-enabled/

# 删除默认站点（可选）
sudo rm /etc/nginx/sites-enabled/default

# 检查配置语法
sudo nginx -t

# 重启 Nginx
sudo systemctl restart nginx
```

## 八、防火墙设置

在云厂商控制台的安全组 / 防火墙里，放行以下端口：

| 端口 | 用途 |
| --- | --- |
| 22 | SSH 远程连接 |
| 80 | HTTP 网站访问 |
| 443 | HTTPS（配置证书后用） |

## 九、验证部署

1. 浏览器访问 `http://你的公网IP`
2. 应该看到你的个人介绍网站
3. 用手机也访问一次，检查响应式效果

## 十、绑定域名（可选）

如果你想用 `www.yourname.com` 这样的地址：

1. 在域名服务商处购买域名
2. 添加一条 **A 记录**，指向你的服务器公网 IP
3. 把 Nginx 配置里的 `server_name` 改成你的域名
4. 重启 Nginx：`sudo systemctl restart nginx`

### 配置 HTTPS（可选）

有了域名后，可以用 Let's Encrypt 免费证书：

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourname.com -d www.yourname.com
```

证书会自动续期。

## 十一、常见问题排查

| 问题 | 可能原因 | 解决 |
| --- | --- | --- |
| 访问 IP 显示 Nginx 欢迎页 | 站点没启用或配置没生效 | 检查 `sites-enabled` 软链接，重启 Nginx |
| 访问 403 Forbidden | 文件权限不足 | `sudo chmod -R 755 /var/www/my-site` |
| 访问 404 | 目录路径不对 | 检查 Nginx 的 `root` 是否指向正确目录 |
| 连接超时 | 防火墙没放行 80 端口 | 在控制台安全组放行 80 |
| 改了文件没生效 | 浏览器缓存 | Ctrl+F5 强制刷新 |
| CSS/JS 加载失败 | 路径写错 | 检查浏览器 F12 控制台的 404 报错 |

## 十二、部署检查清单

- [ ] 已购买云服务器，拿到公网 IP 和登录密码
- [ ] 能用 SSH 连上服务器
- [ ] 已安装 Nginx 并启动
- [ ] 网站文件已上传到 `/var/www/my-site`
- [ ] Nginx 站点配置已启用
- [ ] 安全组已放行 80 端口
- [ ] 浏览器通过公网 IP 能正常访问
- [ ] 手机端访问正常
- [ ] Git 提交记录完整

## 十三、更新网站的标准流程

以后你改了 `index.html`：

```bash
# 本地提交
git add .
git commit -m "更新个人信息"
git push

# 服务器上拉取更新
ssh ubuntu@你的IP
cd /var/www/my-site
sudo git pull
```

刷新浏览器就能看到新内容。
