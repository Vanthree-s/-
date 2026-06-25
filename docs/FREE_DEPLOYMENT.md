# 后勤资产管理系统 - 免费部署指南

> 本文档介绍如何免费将系统部署到公网，让同事在不同网络环境下访问。

---

## 方案一：Render（强烈推荐，完全免费）

**优点：**
- 完全免费，无需信用卡
- 自动HTTPS（安全的 https:// 链接）
- 数据持久化（SQLite数据库会保留）
- 一键部署，无需命令行操作

**限制：**
- 15分钟无人访问后会进入休眠，下次访问需要约30秒唤醒
- 每月750小时免费运行时间

### 部署步骤

#### 1. 注册 Render 账号
1. 访问 https://render.com
2. 点击 "Get Started for Free"
3. 使用 GitHub 账号直接登录（推荐）

#### 2. 将代码推送到 GitHub
```bash
# 在项目根目录执行
git init
git add .
git commit -m "Initial commit"

# 在 GitHub 创建新仓库（不要初始化README）
# 然后关联并推送
git remote add origin https://github.com/你的用户名/后勤资产管理.git
git branch -M main
git push -u origin main
```

#### 3. 在 Render 创建 Web Service
1. 登录 Render Dashboard
2. 点击 "New +" → "Web Service"
3. 选择你刚创建的 GitHub 仓库
4. 填写配置：
   - **Name**: `logistics-assets`
   - **Runtime**: Node
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Plan**: Free
5. 添加环境变量：
   - `NODE_ENV` = `production`
6. 添加磁盘（用于持久化SQLite数据库）：
   - **Name**: `data`
   - **Mount Path**: `/opt/render/project/src/api/data`
   - **Size**: 1 GB
7. 点击 "Create Web Service"

#### 4. 等待部署完成
- Render 会自动拉取代码、安装依赖、构建前端、启动服务
- 约3-5分钟后，你会得到一个类似 `https://logistics-assets.onrender.com` 的地址
- 将这个地址分享给同事即可访问

---

## 方案二：Vercel + Render（前端更快）

如果你希望前端访问速度更快，可以将前后端分离部署：

1. **前端部署到 Vercel（免费，全球CDN加速）**
   - 访问 https://vercel.com
   - 导入 GitHub 仓库
   - 框架预设选择 "Vite"
   - 部署完成后得到 `https://你的项目.vercel.app`

2. **后端部署到 Render（同上方案一）**
   - 只需要部署API服务

3. **修改前端API地址**
   - 在 `src/lib/api.ts` 中将 `http://localhost:3001` 改为 Render 后端的地址

---

## 方案三：Railway（免费试用）

**优点：**
- 部署简单，界面友好
- 支持SQLite持久化

**限制：**
- 需要绑定信用卡（有免费额度，不会扣费）

### 部署步骤
1. 访问 https://railway.app
2. 使用 GitHub 登录
3. 点击 "New Project" → "Deploy from GitHub repo"
4. 选择你的仓库
5. 添加环境变量 `NODE_ENV=production`
6. 添加卷（Volume）挂载到 `api/data` 目录用于数据库持久化
7. 部署完成后获得公网地址

---

## 方案四：Glitch（完全免费，适合测试）

**优点：**
- 完全免费，无需信用卡
- 在线编辑代码

**限制：**
- 项目会休眠（5分钟不活动后）
- 有存储和流量限制
- 不适合生产使用

### 部署步骤
1. 访问 https://glitch.com
2. 点击 "New Project" → "Import from GitHub"
3. 粘贴你的GitHub仓库地址
4. 等待导入完成
5. 点击 "Share" 获取项目链接

---

## 方案对比

| 平台 | 费用 | 持久化 | HTTPS | 休眠 | 推荐度 |
|------|------|--------|-------|------|--------|
| **Render** | 免费 | 支持 | 自动 | 15分钟 | ★★★★★ |
| Vercel | 免费 | 不支持 | 自动 | 无 | ★★★☆☆ |
| Railway | 免费额度 | 支持 | 自动 | 无 | ★★★★☆ |
| Glitch | 免费 | 支持 | 自动 | 5分钟 | ★★☆☆☆ |

---

## 常见问题

### Q: 免费方案的休眠问题怎么解决？
A: 可以使用 uptime 监控服务（如 UptimeRobot）每5分钟ping一次你的地址，保持服务在线。

### Q: 数据库数据会丢失吗？
A: 使用 Render 并配置了 Disk 后，SQLite 数据会持久化保留。Vercel 不适合存储数据。

### Q: 如何更新部署？
A: 只需要将代码更新推送到 GitHub，Render 会自动重新部署。

### Q: 可以绑定自己的域名吗？
A: Render 免费版支持自定义域名，在 Dashboard 的 "Settings" → "Custom Domains" 中配置。

---

## 推荐方案总结

**新手首选：Render**
1. 注册 https://render.com（用GitHub登录）
2. 代码推送到 GitHub
3. 在 Render 导入仓库，按上面步骤配置
4. 获得 `https://xxx.onrender.com` 地址
5. 分享给同事访问

整个流程约10分钟，完全免费。
