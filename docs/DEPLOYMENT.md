# 餐厅点餐SaaS系统 - 部署文档

## 目录
- [服务器要求](#服务器要求)
- [腾讯云服务配置](#腾讯云服务配置)
- [本地开发环境](#本地开发环境)
- [生产环境部署](#生产环境部署)
- [SSL证书配置](#ssl证书配置)
- [监控和维护](#监控和维护)

## 服务器要求

### 最小配置
- CPU: 2核
- 内存: 4GB
- 硬盘: 40GB SSD
- 带宽: 3Mbps
- 操作系统: Ubuntu 20.04 LTS / CentOS 7+

### 推荐配置
- CPU: 4核
- 内存: 8GB
- 硬盘: 100GB SSD
- 带宽: 5Mbps
- 操作系统: Ubuntu 22.04 LTS

## 腾讯云服务配置

### 1. 购买云服务器(CVM)

1. 登录[腾讯云控制台](https://console.cloud.tencent.com/)
2. 选择"云服务器 CVM"
3. 点击"新建"创建实例
4. 选择地域(建议选择离目标用户最近的地域)
5. 选择实例配置(推荐4核8G)
6. 选择镜像: Ubuntu Server 22.04 LTS
7. 配置网络和安全组:
   - 开放端口: 22(SSH), 80(HTTP), 443(HTTPS), 3306(MySQL可选)
8. 设置root密码
9. 购买并启动实例

### 2. 配置域名解析

1. 在腾讯云购买域名或使用已有域名
2. 进入"云解析 DNS"
3. 添加解析记录:
   - 主机记录: @
   - 记录类型: A
   - 记录值: 云服务器公网IP
   - TTL: 600

   添加www记录:
   - 主机记录: www
   - 记录类型: CNAME
   - 记录值: yourdomain.com
   - TTL: 600

### 3. 配置对象存储(COS)

1. 开通"对象存储 COS"服务
2. 创建存储桶:
   - 名称: diancan-uploads
   - 地域: 与服务器同地域
   - 访问权限: 公有读私有写
3. 获取访问凭证:
   - 进入"访问管理" > "API密钥管理"
   - 创建密钥,获取 SecretId 和 SecretKey

### 4. 配置内容分发网络(CDN)(可选)

1. 开通CDN服务
2. 添加域名加速
3. 配置CNAME解析

## 本地开发环境

### 1. 安装依赖

```bash
# Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# MySQL 8.0
sudo apt-get install mysql-server-8.0

# Redis
sudo apt-get install redis-server
```

### 2. 配置数据库

```bash
# 登录MySQL
sudo mysql -u root -p

# 创建数据库
CREATE DATABASE diancan_saas CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# 导入数据库结构
mysql -u root -p diancan_saas < database/schema.sql
```

### 3. 配置后端

```bash
cd backend

# 安装依赖
npm install

# 配置环境变量
cp .env.example .env
# 编辑 .env 文件,配置数据库等信息

# 启动开发服务器
npm run start:dev
```

### 4. 配置微信小程序

```bash
# 使用微信开发者工具打开 customer-app 目录
# 配置 AppID
# 修改 app.js 中的 apiUrl 为后端地址
```

## 生产环境部署

### 方式一: Docker部署(推荐)

#### 1. 连接服务器

```bash
ssh root@your-server-ip
```

#### 2. 克隆代码

```bash
cd /opt
git clone https://your-repo-url/diancan2.git
cd diancan2
```

#### 3. 配置环境变量

```bash
cd deployment/docker
cp .env.example .env
vim .env
```

配置以下关键参数:
```env
MYSQL_ROOT_PASSWORD=your_strong_password
JWT_SECRET=your_jwt_secret_key
WECHAT_APP_ID=your_wechat_app_id
WECHAT_APP_SECRET=your_wechat_app_secret
WECHAT_MCH_ID=your_merchant_id
# ... 其他配置
```

#### 4. 执行部署脚本

```bash
cd ../tencent-cloud
chmod +x deploy.sh
./deploy.sh
```

部署脚本会自动:
- 安装Docker和Docker Compose
- 构建镜像
- 启动所有服务
- 检查健康状态

#### 5. 验证部署

```bash
# 检查容器状态
docker-compose ps

# 查看日志
docker-compose logs -f backend

# 测试API
curl http://localhost:3000/api/v1/health
```

### 方式二: PM2部署

#### 1. 安装PM2

```bash
npm install -g pm2
```

#### 2. 安装并配置MySQL

```bash
sudo apt-get install mysql-server
sudo mysql_secure_installation

# 导入数据库
mysql -u root -p < database/schema.sql
```

#### 3. 安装并配置Redis

```bash
sudo apt-get install redis-server
sudo systemctl enable redis-server
sudo systemctl start redis-server
```

#### 4. 部署后端

```bash
cd backend
npm install
npm run build

# 使用PM2启动
pm2 start dist/main.js --name diancan-api
pm2 save
pm2 startup
```

#### 5. 配置Nginx

```bash
sudo apt-get install nginx

# 复制配置文件
sudo cp deployment/nginx/conf.d/diancan.conf /etc/nginx/sites-available/
sudo ln -s /etc/nginx/sites-available/diancan.conf /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t

# 重启Nginx
sudo systemctl restart nginx
```

## SSL证书配置

### 使用Let's Encrypt免费证书

#### Docker环境

```bash
cd deployment/tencent-cloud
chmod +x ssl-setup.sh
./ssl-setup.sh yourdomain.com
```

#### 非Docker环境

```bash
# 安装certbot
sudo apt-get install certbot python3-certbot-nginx

# 申请证书
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# 自动续期
sudo certbot renew --dry-run
```

### 使用腾讯云SSL证书

1. 在腾讯云购买或申请免费SSL证书
2. 下载Nginx格式证书
3. 上传到服务器 `/etc/nginx/ssl/` 目录
4. 修改Nginx配置中的证书路径
5. 重启Nginx

## 监控和维护

### 日志管理

#### Docker环境

```bash
# 查看所有日志
docker-compose logs

# 查看特定服务日志
docker-compose logs -f backend

# 查看最近100行
docker-compose logs --tail=100 backend
```

#### PM2环境

```bash
# 查看日志
pm2 logs

# 清空日志
pm2 flush
```

### 数据库备份

```bash
# 创建备份脚本
cat > /opt/backup_db.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/opt/backups"
mkdir -p $BACKUP_DIR

docker exec diancan-mysql mysqldump -u root -p${MYSQL_ROOT_PASSWORD} diancan_saas > $BACKUP_DIR/diancan_$DATE.sql

# 压缩备份
gzip $BACKUP_DIR/diancan_$DATE.sql

# 删除7天前的备份
find $BACKUP_DIR -name "*.sql.gz" -mtime +7 -delete
EOF

chmod +x /opt/backup_db.sh

# 添加定时任务
crontab -e
# 每天凌晨3点备份
0 3 * * * /opt/backup_db.sh
```

### 性能监控

```bash
# 安装监控工具
npm install -g pm2

# 启用监控
pm2 install pm2-server-monit

# Web监控界面
pm2 web
```

### 更新部署

```bash
# Docker环境
cd /opt/diancan2
git pull
cd deployment/docker
docker-compose down
docker-compose build
docker-compose up -d

# PM2环境
cd /opt/diancan2/backend
git pull
npm install
npm run build
pm2 reload diancan-api
```

## 故障排查

### 后端无法启动

1. 检查日志: `docker-compose logs backend`
2. 检查数据库连接
3. 检查端口占用: `netstat -tuln | grep 3000`
4. 检查环境变量配置

### 数据库连接失败

1. 检查MySQL是否运行: `docker-compose ps mysql`
2. 检查数据库密码是否正确
3. 检查网络连接: `docker-compose exec backend ping mysql`

### 支付回调失败

1. 检查回调URL是否可访问
2. 检查防火墙设置
3. 查看支付日志
4. 验证签名配置

### 性能问题

1. 检查服务器资源使用: `htop`
2. 检查数据库慢查询日志
3. 启用Redis缓存
4. 优化Nginx配置
5. 考虑使用CDN

## 安全建议

1. **定期更新系统和软件包**
   ```bash
   sudo apt-get update && sudo apt-get upgrade
   ```

2. **配置防火墙**
   ```bash
   sudo ufw enable
   sudo ufw allow 22
   sudo ufw allow 80
   sudo ufw allow 443
   ```

3. **禁用root SSH登录**
   ```bash
   # 编辑 /etc/ssh/sshd_config
   PermitRootLogin no
   ```

4. **配置fail2ban防暴力破解**
   ```bash
   sudo apt-get install fail2ban
   ```

5. **定期备份数据**

6. **使用强密码**

7. **启用HTTPS**

8. **定期检查日志**

## 技术支持

如有问题,请联系:
- 邮箱: support@yourdomain.com
- 文档: https://docs.yourdomain.com
- GitHub Issues: https://github.com/your-repo/issues
