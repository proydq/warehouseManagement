# 仓储管理系统 - 部署指南

## 构建产物说明

前端项目已成功构建，生成的静态文件位于 `frontend/dist` 目录。

### 构建信息
- **构建时间**: 2025-01-19
- **构建工具**: Vite 5.4.19
- **Node版本**: v22.17.0
- **总文件大小**: 约 2.5MB（未压缩）
- **Gzip后大小**: 约 800KB

### 目录结构
```
frontend/dist/
├── index.html          # 入口HTML文件
└── assets/            # 静态资源目录
    ├── css/          # 样式文件
    └── js/           # JavaScript文件
```

## 部署方式

### 方式一：使用 Nginx 部署（推荐）

1. **安装 Nginx**
```bash
# Ubuntu/Debian
sudo apt-get install nginx

# CentOS/RHEL
sudo yum install nginx
```

2. **配置 Nginx**

创建配置文件 `/etc/nginx/sites-available/warehouse-system`：

```nginx
server {
    listen 80;
    server_name your-domain.com;  # 替换为你的域名
    
    root /var/www/warehouse-system;  # 部署目录
    index index.html;
    
    # 启用 gzip 压缩
    gzip on;
    gzip_types text/plain text/css text/javascript application/javascript application/json;
    gzip_min_length 1000;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # 缓存静态资源
    location /assets {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
    
    # API 代理（如果后端在同一服务器不同端口）
    location /api {
        proxy_pass http://localhost:8080;  # 后端服务地址
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

3. **部署文件**
```bash
# 创建部署目录
sudo mkdir -p /var/www/warehouse-system

# 复制构建文件
sudo cp -r frontend/dist/* /var/www/warehouse-system/

# 设置权限
sudo chown -R www-data:www-data /var/www/warehouse-system
```

4. **启用站点并重启 Nginx**
```bash
# 创建软链接
sudo ln -s /etc/nginx/sites-available/warehouse-system /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t

# 重启 Nginx
sudo systemctl restart nginx
```

### 方式二：使用 Apache 部署

1. **配置 Apache**

创建 `.htaccess` 文件在 dist 目录：

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>

# 启用压缩
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/plain text/css text/javascript application/javascript application/json
</IfModule>

# 缓存控制
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType image/jpg "access plus 1 year"
  ExpiresByType image/jpeg "access plus 1 year"
  ExpiresByType image/gif "access plus 1 year"
  ExpiresByType image/png "access plus 1 year"
  ExpiresByType text/css "access plus 1 month"
  ExpiresByType application/javascript "access plus 1 month"
</IfModule>
```

2. **部署到 Apache 目录**
```bash
sudo cp -r frontend/dist/* /var/www/html/warehouse-system/
```

### 方式三：使用 Docker 部署

1. **创建 Dockerfile**

```dockerfile
FROM nginx:alpine

# 复制构建文件
COPY frontend/dist /usr/share/nginx/html

# 复制 nginx 配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

2. **创建 nginx.conf**

```nginx
server {
    listen 80;
    server_name localhost;
    
    root /usr/share/nginx/html;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    location /assets {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
```

3. **构建和运行 Docker 容器**

```bash
# 构建镜像
docker build -t warehouse-system .

# 运行容器
docker run -d -p 80:80 --name warehouse-app warehouse-system
```

### 方式四：使用 Node.js 静态服务器

1. **安装 serve**
```bash
npm install -g serve
```

2. **运行服务**
```bash
cd frontend/dist
serve -s . -p 3000
```

### 方式五：部署到云平台

#### Vercel
```bash
# 安装 Vercel CLI
npm i -g vercel

# 在 dist 目录部署
cd frontend/dist
vercel --prod
```

#### Netlify
1. 访问 https://app.netlify.com
2. 拖拽 `dist` 文件夹到部署区域
3. 自动生成访问链接

#### 阿里云 OSS + CDN
```bash
# 安装 ossutil
# 上传文件
ossutil cp -r ./frontend/dist oss://your-bucket/

# 配置 CDN 加速
```

## 环境变量配置

如需修改 API 地址等配置，可在构建前设置环境变量：

1. 创建 `.env.production` 文件：
```env
VITE_API_BASE_URL=https://api.your-domain.com
VITE_APP_TITLE=仓储管理系统
```

2. 重新构建：
```bash
npm run build
```

## 性能优化建议

1. **启用 HTTP/2**
2. **配置 SSL 证书（HTTPS）**
3. **使用 CDN 加速静态资源**
4. **启用 Brotli 压缩**
5. **配置合理的缓存策略**
6. **使用 PM2 管理 Node.js 进程**

## 监控和维护

1. **使用 Nginx 访问日志监控**
```bash
tail -f /var/log/nginx/access.log
```

2. **设置定期备份**
```bash
# 添加到 crontab
0 2 * * * tar -czf /backup/warehouse-$(date +\%Y\%m\%d).tar.gz /var/www/warehouse-system
```

3. **使用监控工具**
- Prometheus + Grafana
- Zabbix
- New Relic

## 故障排查

### 白屏问题
- 检查 nginx 配置中的 try_files
- 确认路由模式为 HTML5 History 模式
- 检查控制台错误

### 资源加载失败
- 检查资源路径配置
- 确认 nginx 静态文件服务配置
- 检查文件权限

### API 请求失败
- 确认 API 代理配置
- 检查 CORS 设置
- 验证后端服务状态

## 更新部署

1. **备份当前版本**
```bash
mv /var/www/warehouse-system /var/www/warehouse-system.backup
```

2. **部署新版本**
```bash
cp -r frontend/dist/* /var/www/warehouse-system/
```

3. **清除浏览器缓存**
- 可通过修改资源文件名或添加版本号实现

## 回滚方案

```bash
# 快速回滚到上一版本
rm -rf /var/www/warehouse-system
mv /var/www/warehouse-system.backup /var/www/warehouse-system
systemctl reload nginx
```

## 安全建议

1. **配置 CSP（内容安全策略）**
2. **启用 HTTPS**
3. **配置防火墙规则**
4. **定期更新依赖包**
5. **限制上传文件大小**
6. **配置 Rate Limiting**

## 联系支持

如有部署问题，请查看：
- 项目文档：`README.md`
- 开发指南：`DEVELOPMENT.md`
- 问题追踪：GitHub Issues

---

祝部署顺利！🚀