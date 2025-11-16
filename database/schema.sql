-- ============================================
-- 餐厅点餐SaaS系统数据库设计
-- 支持多租户架构、扫码点餐、支付、发票等功能
-- ============================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================
-- 平台管理表
-- ============================================

-- 平台管理员表
CREATE TABLE `platform_admins` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(50) NOT NULL COMMENT '用户名',
  `password` VARCHAR(255) NOT NULL COMMENT '密码(加密)',
  `email` VARCHAR(100) NOT NULL COMMENT '邮箱',
  `phone` VARCHAR(20) COMMENT '手机号',
  `real_name` VARCHAR(50) COMMENT '真实姓名',
  `role` VARCHAR(20) NOT NULL DEFAULT 'admin' COMMENT '角色',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 1-启用, 0-禁用',
  `last_login_at` DATETIME COMMENT '最后登录时间',
  `last_login_ip` VARCHAR(50) COMMENT '最后登录IP',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`),
  UNIQUE KEY `uk_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='平台管理员表';

-- ============================================
-- 商户相关表
-- ============================================

-- 商户表 (多租户核心表)
CREATE TABLE `merchants` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `merchant_no` VARCHAR(32) NOT NULL COMMENT '商户编号',
  `name` VARCHAR(100) NOT NULL COMMENT '商户名称',
  `legal_person` VARCHAR(50) COMMENT '法人代表',
  `business_license` VARCHAR(50) COMMENT '营业执照号',
  `contact_name` VARCHAR(50) NOT NULL COMMENT '联系人',
  `contact_phone` VARCHAR(20) NOT NULL COMMENT '联系电话',
  `contact_email` VARCHAR(100) COMMENT '联系邮箱',
  `province` VARCHAR(50) COMMENT '省份',
  `city` VARCHAR(50) COMMENT '城市',
  `district` VARCHAR(50) COMMENT '区县',
  `address` VARCHAR(200) COMMENT '详细地址',
  `logo` VARCHAR(255) COMMENT '商户logo',
  `description` TEXT COMMENT '商户简介',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 1-正常, 2-暂停, 3-已关闭',
  `subscription_status` TINYINT NOT NULL DEFAULT 0 COMMENT '订阅状态: 0-未订阅, 1-试用中, 2-已订阅, 3-已过期',
  `subscription_expire_at` DATETIME COMMENT '订阅到期时间',
  `trial_expire_at` DATETIME COMMENT '试用期到期时间',
  `commission_rate` DECIMAL(5,2) NOT NULL DEFAULT 0.00 COMMENT '平台抽佣比例(%)',
  `service_fee_rate` DECIMAL(5,2) NOT NULL DEFAULT 0.00 COMMENT '服务费比例(%)',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_merchant_no` (`merchant_no`),
  KEY `idx_status` (`status`),
  KEY `idx_subscription_status` (`subscription_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商户表';

-- 商户管理员表
CREATE TABLE `merchant_admins` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `merchant_id` BIGINT UNSIGNED NOT NULL COMMENT '商户ID',
  `username` VARCHAR(50) NOT NULL COMMENT '用户名',
  `password` VARCHAR(255) NOT NULL COMMENT '密码(加密)',
  `real_name` VARCHAR(50) COMMENT '真实姓名',
  `phone` VARCHAR(20) COMMENT '手机号',
  `email` VARCHAR(100) COMMENT '邮箱',
  `role` VARCHAR(20) NOT NULL DEFAULT 'admin' COMMENT '角色: admin-管理员, staff-员工',
  `permissions` JSON COMMENT '权限配置',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 1-启用, 0-禁用',
  `last_login_at` DATETIME COMMENT '最后登录时间',
  `last_login_ip` VARCHAR(50) COMMENT '最后登录IP',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_merchant_username` (`merchant_id`, `username`),
  KEY `idx_merchant_id` (`merchant_id`),
  CONSTRAINT `fk_merchant_admins_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchants` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商户管理员表';

-- 商户门店表
CREATE TABLE `merchant_stores` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `merchant_id` BIGINT UNSIGNED NOT NULL COMMENT '商户ID',
  `store_no` VARCHAR(32) NOT NULL COMMENT '门店编号',
  `name` VARCHAR(100) NOT NULL COMMENT '门店名称',
  `province` VARCHAR(50) COMMENT '省份',
  `city` VARCHAR(50) COMMENT '城市',
  `district` VARCHAR(50) COMMENT '区县',
  `address` VARCHAR(200) NOT NULL COMMENT '详细地址',
  `phone` VARCHAR(20) COMMENT '门店电话',
  `manager` VARCHAR(50) COMMENT '店长',
  `business_hours` VARCHAR(100) COMMENT '营业时间',
  `latitude` DECIMAL(10,7) COMMENT '纬度',
  `longitude` DECIMAL(10,7) COMMENT '经度',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 1-营业中, 2-休息中, 3-已关闭',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_store_no` (`store_no`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_stores_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchants` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商户门店表';

-- ============================================
-- 菜单相关表
-- ============================================

-- 菜品分类表
CREATE TABLE `menu_categories` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `merchant_id` BIGINT UNSIGNED NOT NULL COMMENT '商户ID',
  `store_id` BIGINT UNSIGNED COMMENT '门店ID (NULL表示全部门店)',
  `name` VARCHAR(50) NOT NULL COMMENT '分类名称',
  `icon` VARCHAR(255) COMMENT '分类图标',
  `sort_order` INT NOT NULL DEFAULT 0 COMMENT '排序',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 1-启用, 0-禁用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_store_id` (`store_id`),
  KEY `idx_sort_order` (`sort_order`),
  CONSTRAINT `fk_menu_categories_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchants` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='菜品分类表';

-- 菜品表
CREATE TABLE `menu_items` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `merchant_id` BIGINT UNSIGNED NOT NULL COMMENT '商户ID',
  `store_id` BIGINT UNSIGNED COMMENT '门店ID (NULL表示全部门店)',
  `category_id` BIGINT UNSIGNED NOT NULL COMMENT '分类ID',
  `item_no` VARCHAR(32) NOT NULL COMMENT '菜品编号',
  `name` VARCHAR(100) NOT NULL COMMENT '菜品名称',
  `description` TEXT COMMENT '菜品描述',
  `image` VARCHAR(255) COMMENT '菜品图片',
  `images` JSON COMMENT '多图片',
  `price` DECIMAL(10,2) NOT NULL COMMENT '价格',
  `original_price` DECIMAL(10,2) COMMENT '原价',
  `unit` VARCHAR(20) DEFAULT '份' COMMENT '单位',
  `stock` INT COMMENT '库存 (NULL表示不限)',
  `daily_stock` INT COMMENT '每日库存',
  `sold_count` INT NOT NULL DEFAULT 0 COMMENT '已售数量',
  `tags` JSON COMMENT '标签 (如: 招牌, 辣, 素食等)',
  `specifications` JSON COMMENT '规格选项 (如: 大份, 小份等)',
  `is_recommended` TINYINT NOT NULL DEFAULT 0 COMMENT '是否推荐',
  `sort_order` INT NOT NULL DEFAULT 0 COMMENT '排序',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 1-上架, 0-下架',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_item_no` (`item_no`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_store_id` (`store_id`),
  KEY `idx_category_id` (`category_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_menu_items_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchants` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_menu_items_category` FOREIGN KEY (`category_id`) REFERENCES `menu_categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='菜品表';

-- ============================================
-- 桌台相关表
-- ============================================

-- 桌台表
CREATE TABLE `tables` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `merchant_id` BIGINT UNSIGNED NOT NULL COMMENT '商户ID',
  `store_id` BIGINT UNSIGNED NOT NULL COMMENT '门店ID',
  `table_no` VARCHAR(32) NOT NULL COMMENT '桌号',
  `table_name` VARCHAR(50) NOT NULL COMMENT '桌台名称',
  `qr_code` VARCHAR(255) COMMENT '二维码地址',
  `seats` INT NOT NULL DEFAULT 4 COMMENT '座位数',
  `area` VARCHAR(50) COMMENT '区域 (如: 大厅, 包间等)',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 1-空闲, 2-使用中, 3-预定, 4-清洁中',
  `sort_order` INT NOT NULL DEFAULT 0 COMMENT '排序',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_store_table_no` (`store_id`, `table_no`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_store_id` (`store_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_tables_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchants` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_tables_store` FOREIGN KEY (`store_id`) REFERENCES `merchant_stores` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='桌台表';

-- ============================================
-- 顾客相关表
-- ============================================

-- 顾客表
CREATE TABLE `customers` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `openid` VARCHAR(100) NOT NULL COMMENT '微信openid',
  `unionid` VARCHAR(100) COMMENT '微信unionid',
  `nickname` VARCHAR(100) COMMENT '昵称',
  `avatar` VARCHAR(255) COMMENT '头像',
  `phone` VARCHAR(20) COMMENT '手机号',
  `gender` TINYINT COMMENT '性别: 0-未知, 1-男, 2-女',
  `birthday` DATE COMMENT '生日',
  `total_orders` INT NOT NULL DEFAULT 0 COMMENT '总订单数',
  `total_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '总消费金额',
  `last_order_at` DATETIME COMMENT '最后下单时间',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 1-正常, 0-禁用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_openid` (`openid`),
  KEY `idx_unionid` (`unionid`),
  KEY `idx_phone` (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='顾客表';

-- ============================================
-- 订单相关表
-- ============================================

-- 订单表
CREATE TABLE `orders` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_no` VARCHAR(32) NOT NULL COMMENT '订单号',
  `merchant_id` BIGINT UNSIGNED NOT NULL COMMENT '商户ID',
  `store_id` BIGINT UNSIGNED NOT NULL COMMENT '门店ID',
  `table_id` BIGINT UNSIGNED COMMENT '桌台ID',
  `customer_id` BIGINT UNSIGNED NOT NULL COMMENT '顾客ID',
  `order_type` TINYINT NOT NULL DEFAULT 1 COMMENT '订单类型: 1-堂食, 2-外带',
  `people_count` INT COMMENT '就餐人数',
  `total_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '订单总额',
  `discount_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '优惠金额',
  `service_fee` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '服务费',
  `commission_fee` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '平台抽佣',
  `actual_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '实付金额',
  `merchant_income` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '商户收入',
  `remark` VARCHAR(500) COMMENT '备注',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 1-待支付, 2-已支付, 3-制作中, 4-已完成, 5-已取消, 6-已退款',
  `payment_status` TINYINT NOT NULL DEFAULT 0 COMMENT '支付状态: 0-未支付, 1-已支付, 2-退款中, 3-已退款',
  `payment_method` VARCHAR(20) COMMENT '支付方式: wechat, alipay, card',
  `payment_time` DATETIME COMMENT '支付时间',
  `cancel_reason` VARCHAR(200) COMMENT '取消原因',
  `cancel_time` DATETIME COMMENT '取消时间',
  `complete_time` DATETIME COMMENT '完成时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_order_no` (`order_no`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_store_id` (`store_id`),
  KEY `idx_table_id` (`table_id`),
  KEY `idx_customer_id` (`customer_id`),
  KEY `idx_status` (`status`),
  KEY `idx_payment_status` (`payment_status`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_orders_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchants` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_orders_store` FOREIGN KEY (`store_id`) REFERENCES `merchant_stores` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_orders_customer` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单表';

-- 订单明细表
CREATE TABLE `order_items` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id` BIGINT UNSIGNED NOT NULL COMMENT '订单ID',
  `menu_item_id` BIGINT UNSIGNED NOT NULL COMMENT '菜品ID',
  `item_name` VARCHAR(100) NOT NULL COMMENT '菜品名称',
  `item_image` VARCHAR(255) COMMENT '菜品图片',
  `item_no` VARCHAR(32) NOT NULL COMMENT '菜品编号',
  `specification` VARCHAR(50) COMMENT '规格',
  `price` DECIMAL(10,2) NOT NULL COMMENT '单价',
  `quantity` INT NOT NULL DEFAULT 1 COMMENT '数量',
  `subtotal` DECIMAL(10,2) NOT NULL COMMENT '小计',
  `remark` VARCHAR(200) COMMENT '备注',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_menu_item_id` (`menu_item_id`),
  CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单明细表';

-- ============================================
-- 支付相关表
-- ============================================

-- 支付记录表
CREATE TABLE `payments` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `payment_no` VARCHAR(32) NOT NULL COMMENT '支付单号',
  `order_no` VARCHAR(32) NOT NULL COMMENT '订单号',
  `merchant_id` BIGINT UNSIGNED NOT NULL COMMENT '商户ID',
  `customer_id` BIGINT UNSIGNED NOT NULL COMMENT '顾客ID',
  `payment_method` VARCHAR(20) NOT NULL COMMENT '支付方式: wechat, alipay, card',
  `amount` DECIMAL(10,2) NOT NULL COMMENT '支付金额',
  `currency` VARCHAR(10) NOT NULL DEFAULT 'CNY' COMMENT '货币类型',
  `transaction_id` VARCHAR(100) COMMENT '第三方交易号',
  `status` TINYINT NOT NULL DEFAULT 0 COMMENT '状态: 0-待支付, 1-支付成功, 2-支付失败, 3-已退款',
  `paid_at` DATETIME COMMENT '支付时间',
  `refund_amount` DECIMAL(10,2) COMMENT '退款金额',
  `refund_at` DATETIME COMMENT '退款时间',
  `refund_reason` VARCHAR(200) COMMENT '退款原因',
  `callback_data` JSON COMMENT '回调数据',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_payment_no` (`payment_no`),
  KEY `idx_order_no` (`order_no`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_transaction_id` (`transaction_id`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='支付记录表';

-- ============================================
-- 发票相关表
-- ============================================

-- 电子发票表
CREATE TABLE `invoices` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `invoice_no` VARCHAR(32) NOT NULL COMMENT '发票号',
  `order_no` VARCHAR(32) NOT NULL COMMENT '订单号',
  `merchant_id` BIGINT UNSIGNED NOT NULL COMMENT '商户ID',
  `customer_id` BIGINT UNSIGNED NOT NULL COMMENT '顾客ID',
  `invoice_type` TINYINT NOT NULL DEFAULT 1 COMMENT '发票类型: 1-电子普通发票, 2-电子专用发票',
  `title_type` TINYINT NOT NULL DEFAULT 1 COMMENT '抬头类型: 1-个人, 2-企业',
  `title` VARCHAR(200) NOT NULL COMMENT '发票抬头',
  `tax_no` VARCHAR(50) COMMENT '税号',
  `amount` DECIMAL(10,2) NOT NULL COMMENT '发票金额',
  `tax_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '税额',
  `email` VARCHAR(100) COMMENT '接收邮箱',
  `phone` VARCHAR(20) COMMENT '接收手机',
  `pdf_url` VARCHAR(255) COMMENT 'PDF地址',
  `invoice_code` VARCHAR(50) COMMENT '发票代码',
  `invoice_number` VARCHAR(50) COMMENT '发票号码',
  `status` TINYINT NOT NULL DEFAULT 0 COMMENT '状态: 0-待开具, 1-已开具, 2-已发送, 3-开具失败',
  `issued_at` DATETIME COMMENT '开具时间',
  `sent_at` DATETIME COMMENT '发送时间',
  `error_msg` VARCHAR(500) COMMENT '错误信息',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_invoice_no` (`invoice_no`),
  KEY `idx_order_no` (`order_no`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_customer_id` (`customer_id`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='电子发票表';

-- ============================================
-- SaaS订阅相关表
-- ============================================

-- 订阅套餐表
CREATE TABLE `subscription_plans` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `plan_code` VARCHAR(32) NOT NULL COMMENT '套餐代码',
  `name` VARCHAR(100) NOT NULL COMMENT '套餐名称',
  `description` TEXT COMMENT '套餐描述',
  `price` DECIMAL(10,2) NOT NULL COMMENT '月费',
  `annual_price` DECIMAL(10,2) COMMENT '年费',
  `features` JSON COMMENT '功能特性',
  `max_stores` INT COMMENT '最大门店数',
  `max_tables` INT COMMENT '最大桌台数',
  `max_orders_per_month` INT COMMENT '每月最大订单数',
  `commission_rate` DECIMAL(5,2) NOT NULL DEFAULT 0.00 COMMENT '抽佣比例(%)',
  `service_fee_rate` DECIMAL(5,2) NOT NULL DEFAULT 0.00 COMMENT '服务费比例(%)',
  `sort_order` INT NOT NULL DEFAULT 0 COMMENT '排序',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 1-启用, 0-禁用',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_plan_code` (`plan_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订阅套餐表';

-- 商户订阅记录表
CREATE TABLE `merchant_subscriptions` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `merchant_id` BIGINT UNSIGNED NOT NULL COMMENT '商户ID',
  `plan_id` BIGINT UNSIGNED NOT NULL COMMENT '套餐ID',
  `subscription_no` VARCHAR(32) NOT NULL COMMENT '订阅单号',
  `billing_cycle` TINYINT NOT NULL DEFAULT 1 COMMENT '计费周期: 1-月付, 2-年付',
  `amount` DECIMAL(10,2) NOT NULL COMMENT '金额',
  `start_date` DATE NOT NULL COMMENT '开始日期',
  `end_date` DATE NOT NULL COMMENT '结束日期',
  `auto_renew` TINYINT NOT NULL DEFAULT 1 COMMENT '自动续费: 1-是, 0-否',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 1-生效中, 2-已过期, 3-已取消',
  `payment_status` TINYINT NOT NULL DEFAULT 0 COMMENT '支付状态: 0-未支付, 1-已支付',
  `payment_time` DATETIME COMMENT '支付时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_subscription_no` (`subscription_no`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_plan_id` (`plan_id`),
  KEY `idx_end_date` (`end_date`),
  CONSTRAINT `fk_subscriptions_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchants` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_subscriptions_plan` FOREIGN KEY (`plan_id`) REFERENCES `subscription_plans` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商户订阅记录表';

-- ============================================
-- 财务相关表
-- ============================================

-- 商户账单表
CREATE TABLE `merchant_bills` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `merchant_id` BIGINT UNSIGNED NOT NULL COMMENT '商户ID',
  `bill_no` VARCHAR(32) NOT NULL COMMENT '账单号',
  `bill_month` VARCHAR(7) NOT NULL COMMENT '账单月份 (YYYY-MM)',
  `total_orders` INT NOT NULL DEFAULT 0 COMMENT '订单总数',
  `total_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '订单总额',
  `commission_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '平台抽佣',
  `service_fee_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '服务费',
  `subscription_fee` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '订阅费',
  `refund_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '退款金额',
  `merchant_receivable` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '商户应收',
  `platform_receivable` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '平台应收',
  `status` TINYINT NOT NULL DEFAULT 0 COMMENT '状态: 0-待结算, 1-已结算, 2-结算中',
  `settlement_time` DATETIME COMMENT '结算时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_bill_no` (`bill_no`),
  UNIQUE KEY `uk_merchant_month` (`merchant_id`, `bill_month`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_bill_month` (`bill_month`),
  CONSTRAINT `fk_bills_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchants` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商户账单表';

-- 结算记录表
CREATE TABLE `settlements` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `settlement_no` VARCHAR(32) NOT NULL COMMENT '结算单号',
  `merchant_id` BIGINT UNSIGNED NOT NULL COMMENT '商户ID',
  `bill_ids` JSON NOT NULL COMMENT '账单ID列表',
  `amount` DECIMAL(10,2) NOT NULL COMMENT '结算金额',
  `settlement_type` TINYINT NOT NULL DEFAULT 1 COMMENT '结算类型: 1-月结, 2-季结',
  `bank_name` VARCHAR(100) COMMENT '开户银行',
  `bank_account` VARCHAR(50) COMMENT '银行账号',
  `account_name` VARCHAR(100) COMMENT '账户名称',
  `status` TINYINT NOT NULL DEFAULT 0 COMMENT '状态: 0-待审核, 1-审核通过, 2-已打款, 3-已拒绝',
  `remark` VARCHAR(500) COMMENT '备注',
  `audit_time` DATETIME COMMENT '审核时间',
  `transfer_time` DATETIME COMMENT '打款时间',
  `transfer_voucher` VARCHAR(255) COMMENT '打款凭证',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_settlement_no` (`settlement_no`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_settlements_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `merchants` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='结算记录表';

-- ============================================
-- 系统配置表
-- ============================================

-- 系统配置表
CREATE TABLE `system_configs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `config_key` VARCHAR(100) NOT NULL COMMENT '配置键',
  `config_value` TEXT COMMENT '配置值',
  `config_type` VARCHAR(20) NOT NULL DEFAULT 'string' COMMENT '配置类型: string, number, boolean, json',
  `description` VARCHAR(200) COMMENT '说明',
  `is_system` TINYINT NOT NULL DEFAULT 0 COMMENT '是否系统配置',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_config_key` (`config_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='系统配置表';

-- ============================================
-- 操作日志表
-- ============================================

-- 操作日志表
CREATE TABLE `operation_logs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_type` VARCHAR(20) NOT NULL COMMENT '用户类型: platform, merchant, customer',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `merchant_id` BIGINT UNSIGNED COMMENT '商户ID',
  `module` VARCHAR(50) NOT NULL COMMENT '模块',
  `action` VARCHAR(50) NOT NULL COMMENT '操作',
  `description` VARCHAR(500) COMMENT '描述',
  `ip` VARCHAR(50) COMMENT 'IP地址',
  `user_agent` VARCHAR(500) COMMENT 'User Agent',
  `request_data` JSON COMMENT '请求数据',
  `response_data` JSON COMMENT '响应数据',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user` (`user_type`, `user_id`),
  KEY `idx_merchant_id` (`merchant_id`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='操作日志表';

-- ============================================
-- 初始化数据
-- ============================================

-- 插入默认平台管理员 (密码: admin123)
INSERT INTO `platform_admins` (`username`, `password`, `email`, `real_name`, `role`)
VALUES ('admin', '$2b$10$vI8aWBnW3fID.ZQ4/zo1G.q1lRps.9cGQeKBEhHPINgGWO2Z3kPfa', 'admin@diancan.com', '系统管理员', 'super_admin');

-- 插入默认订阅套餐
INSERT INTO `subscription_plans` (`plan_code`, `name`, `description`, `price`, `annual_price`, `max_stores`, `max_tables`, `commission_rate`, `service_fee_rate`, `sort_order`) VALUES
('basic', '基础版', '适合小型餐厅', 299.00, 2990.00, 1, 20, 2.00, 0.50, 1),
('standard', '标准版', '适合中型餐厅', 599.00, 5990.00, 3, 50, 1.50, 0.30, 2),
('professional', '专业版', '适合连锁餐厅', 999.00, 9990.00, 10, 200, 1.00, 0.20, 3),
('enterprise', '企业版', '适合大型连锁', 1999.00, 19990.00, NULL, NULL, 0.50, 0.10, 4);

-- 插入系统配置
INSERT INTO `system_configs` (`config_key`, `config_value`, `config_type`, `description`, `is_system`) VALUES
('site_name', '餐厅点餐SaaS系统', 'string', '网站名称', 1),
('trial_days', '30', 'number', '试用天数', 1),
('default_commission_rate', '1.5', 'number', '默认抽佣比例(%)', 1),
('default_service_fee_rate', '0.3', 'number', '默认服务费比例(%)', 1),
('wechat_pay_enabled', 'true', 'boolean', '微信支付启用', 1),
('alipay_enabled', 'true', 'boolean', '支付宝启用', 1),
('invoice_auto_issue', 'true', 'boolean', '自动开具发票', 1);

SET FOREIGN_KEY_CHECKS = 1;
