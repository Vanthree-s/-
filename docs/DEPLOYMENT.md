# 后勤资产管理系统 - 云服务器部署指南

## 系统要求
- Ubuntu 20.04+ / CentOS 7+ / Debian 10+
- Node.js 18+
- Nginx
- SQLite（数据存储）

## 部署步骤

### 1. 服务器环境准备

```bash
# 安装 Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 安装 Nginx
sudo apt-get install -y nginx

# 安装 PM2（进程管理器）
sudo npm install -g pm2
```

### 2. 上传项目文件

将项目上传到服务器 `/var/www/logistics-assets/` 目录：

```bash
sudo mkdir -p /var/www/logistics-assets
# 使用 scp 或 sftp 上传项目文件
```

### 3. 安装依赖

```bash
cd /var/www/logistics-assets
npm install --production
```

### 4. 配置环境变量

创建生产环境配置文件 `ecosystem.config.js`：

```javascript
module.exports = {
  apps: [{
    name: 'logistics-assets-api',
    script: 'server/index.js',
    instances: 1,
    autorestart: true,
    env: {
      NODE_ENV: 'production',
      PORT: 3001
    }
  }]
};
```

### 5. 启动后端服务

```bash
# 使用 PM2 启动后端
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### 6. 配置 Nginx

创建 Nginx 配置文件 `/etc/nginx/sites-available/logistics-assets`：

```nginx
server {
    listen 80;
    server_name your-domain.com;  # 替换为您的域名或IP

    # 前端静态文件
    root /var/www/logistics-assets/dist;
    index index.html;

    # 前端路由
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API 代理
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # 安全头
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
}
```

启用站点：

```bash
sudo ln -s /etc/nginx/sites-available/logistics-assets /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 7. 配置 HTTPS（可选但推荐）

使用 Let's Encrypt 免费证书：

```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### 8. 设置防火墙

```bash
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

## 访问地址

部署完成后，通过以下地址访问：
- `http://your-server-ip/`（前端）
- `http://your-server-ip/api/*`（API）

## 数据备份

```bash
# 备份数据库
cp server/database.sqlite server/database-backup-$(date +%Y%m%d).sqlite
```

## 更新部署

```bash
cd /var/www/logistics-assets
git pull  # 如果使用 git
npm run build
pm2 restart logistics-assets-api
```

## 常见问题

### 1. 502 Bad Gateway
- 检查后端服务是否运行：`pm2 status`
- 检查 Nginx 错误日志：`sudo tail -f /var/log/nginx/error.log`

### 2. 上传/下载功能不工作
- 检查 uploads 目录权限：`sudo chown -R www-data:www-data /var/www/logistics-assets/uploads`

### 3. 端口被占用
- 修改 `.env` 中的端口配置
- 更新 Nginx 配置中的代理端口
