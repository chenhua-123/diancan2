#!/bin/bash

# 腾讯云部署脚本

set -e

echo "================================"
echo "餐厅点餐SaaS系统 - 腾讯云部署"
echo "================================"

# 检查Docker是否安装
if ! command -v docker &> /dev/null; then
    echo "❌ Docker未安装,正在安装..."
    curl -fsSL https://get.docker.com | bash -s docker --mirror Aliyun
    systemctl start docker
    systemctl enable docker
    echo "✅ Docker安装完成"
fi

# 检查Docker Compose是否安装
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose未安装,正在安装..."
    curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    chmod +x /usr/local/bin/docker-compose
    echo "✅ Docker Compose安装完成"
fi

# 进入部署目录
cd "$(dirname "$0")/../docker"

# 检查环境变量文件
if [ ! -f .env ]; then
    echo "⚠️  .env文件不存在,请先复制.env.example并配置"
    cp .env.example .env
    echo "请编辑 .env 文件并配置所有必要参数"
    exit 1
fi

# 拉取最新代码
echo "📥 拉取最新代码..."
cd ../..
git pull origin main || echo "⚠️  Git拉取失败,使用本地代码"

# 停止现有容器
echo "🛑 停止现有容器..."
cd deployment/docker
docker-compose down || true

# 构建镜像
echo "🔨 构建Docker镜像..."
docker-compose build

# 启动服务
echo "🚀 启动服务..."
docker-compose up -d

# 等待服务启动
echo "⏳ 等待服务启动..."
sleep 10

# 检查服务状态
echo "📊 检查服务状态..."
docker-compose ps

# 检查后端健康状态
echo "🏥 检查后端健康状态..."
for i in {1..30}; do
    if curl -f http://localhost:3000/api/v1/health &> /dev/null; then
        echo "✅ 后端服务启动成功"
        break
    fi
    echo "等待后端服务启动... ($i/30)"
    sleep 2
done

# 显示日志
echo "📝 最近的日志:"
docker-compose logs --tail=50

echo ""
echo "================================"
echo "✅ 部署完成!"
echo "================================"
echo ""
echo "📌 服务地址:"
echo "   - API: http://your-server-ip:3000/api/v1"
echo "   - 数据库: localhost:3306"
echo "   - Redis: localhost:6379"
echo ""
echo "📌 常用命令:"
echo "   - 查看日志: docker-compose logs -f"
echo "   - 重启服务: docker-compose restart"
echo "   - 停止服务: docker-compose down"
echo "   - 查看状态: docker-compose ps"
echo ""
echo "⚠️  下一步:"
echo "   1. 配置域名解析指向服务器IP"
echo "   2. 配置SSL证书"
echo "   3. 修改nginx配置中的域名"
echo "   4. 重启nginx: docker-compose restart nginx"
echo ""
