# 餐厅点餐SaaS系统

## 项目简介

这是一个完整的企业级餐厅点餐SaaS系统，支持多商户、扫码点餐、在线支付、电子发票等功能。

## 核心功能

### 1. 扫码点餐
- 顾客扫描桌码进入点餐页面
- 浏览菜单、选择菜品
- 实时查看订单金额
- 支持加菜功能

### 2. 支付系统
- 微信支付
- 支付宝支付
- 银行卡支付
- 支付回调处理

### 3. 电子发票
- 自动开具电子发票
- 发票查询和下载
- 发票记录管理

### 4. SaaS多租户架构
- 商户入驻和管理
- 按月订阅收费
- 抽佣和服务费计算
- 数据隔离

### 5. 商户管理
- 菜单管理
- 桌台管理
- 订单管理
- 营业数据统计

## 技术栈

### 后端
- **框架**: NestJS + TypeScript
- **数据库**: MySQL 8.0
- **缓存**: Redis
- **ORM**: TypeORM
- **认证**: JWT
- **支付**: 微信支付SDK、支付宝SDK

### 前端
- **顾客端**: 微信小程序 / H5
- **商户端**: Vue 3 + Element Plus
- **平台端**: Vue 3 + Element Plus

### 部署
- **云平台**: 腾讯云
- **容器**: Docker
- **反向代理**: Nginx
- **SSL**: Let's Encrypt

## 项目结构

```
diancan2/
├── backend/                 # 后端服务
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/       # 认证模块
│   │   │   ├── merchant/   # 商户管理
│   │   │   ├── menu/       # 菜单管理
│   │   │   ├── order/      # 订单管理
│   │   │   ├── payment/    # 支付模块
│   │   │   ├── invoice/    # 发票模块
│   │   │   ├── subscription/ # 订阅管理
│   │   │   └── commission/ # 抽佣管理
│   │   ├── common/
│   │   └── database/
│   ├── package.json
│   └── tsconfig.json
├── customer-app/            # 顾客端小程序
│   ├── pages/
│   ├── components/
│   └── app.json
├── merchant-admin/          # 商户管理后台
│   ├── src/
│   └── package.json
├── platform-admin/          # 平台管理后台
│   ├── src/
│   └── package.json
├── database/               # 数据库设计
│   ├── schema.sql
│   └── migrations/
├── deployment/             # 部署配置
│   ├── docker/
│   ├── nginx/
│   └── tencent-cloud/
└── docs/                   # 文档
    ├── API.md
    ├── DEPLOYMENT.md
    └── USER_GUIDE.md
```

## 快速开始

### 环境要求
- Node.js 18+
- MySQL 8.0+
- Redis 6.0+
- Docker (可选)

### 安装依赖

```bash
# 后端
cd backend
npm install

# 商户后台
cd merchant-admin
npm install

# 平台后台
cd platform-admin
npm install
```

### 配置环境变量

复制 `.env.example` 到 `.env` 并配置相关参数。

### 数据库初始化

```bash
mysql -u root -p < database/schema.sql
```

### 启动服务

```bash
# 后端服务
cd backend
npm run start:dev

# 商户后台
cd merchant-admin
npm run dev

# 平台后台
cd platform-admin
npm run dev
```

## 部署指南

详见 [部署文档](docs/DEPLOYMENT.md)

## API文档

详见 [API文档](docs/API.md)

## 许可证

MIT License
