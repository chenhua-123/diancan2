# API接口文档

## 基础信息

- **Base URL**: `https://yourdomain.com/api/v1`
- **认证方式**: Bearer Token (JWT)
- **响应格式**: JSON

## 通用响应格式

### 成功响应

```json
{
  "code": 200,
  "success": true,
  "message": "请求成功",
  "data": {},
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 错误响应

```json
{
  "code": 400,
  "success": false,
  "message": "错误信息",
  "data": null,
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 认证接口

### 商户登录

**POST** `/auth/merchant/login`

**请求参数**:
```json
{
  "username": "admin",
  "password": "password123"
}
```

**响应**:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": "7d",
  "user": {
    "id": 1,
    "username": "admin",
    "merchantId": 1
  }
}
```

## 菜单接口

### 获取门店菜单

**GET** `/menu/list?storeId=1`

**响应**:
```json
[
  {
    "id": 1,
    "name": "热菜",
    "icon": "https://...",
    "items": [
      {
        "id": 1,
        "name": "宫保鸡丁",
        "description": "经典川菜",
        "image": "https://...",
        "price": 38.00,
        "originalPrice": 48.00,
        "tags": ["招牌", "辣"],
        "status": 1
      }
    ]
  }
]
```

### 创建菜品

**POST** `/menu/item/create`

**请求头**:
```
Authorization: Bearer <token>
```

**请求参数**:
```json
{
  "merchantId": 1,
  "storeId": 1,
  "categoryId": 1,
  "name": "水煮鱼",
  "description": "麻辣鲜香",
  "price": 68.00,
  "image": "https://...",
  "tags": ["招牌", "辣", "鱼"]
}
```

## 订单接口

### 创建订单

**POST** `/order/create`

**请求参数**:
```json
{
  "merchantId": 1,
  "storeId": 1,
  "tableId": 5,
  "customerId": 1,
  "items": [
    {
      "menuItemId": 1,
      "quantity": 2,
      "specification": "微辣",
      "remark": "不要葱"
    }
  ],
  "remark": "尽快上菜",
  "peopleCount": 4
}
```

**响应**:
```json
{
  "id": 1,
  "orderNo": "O20240101120000001",
  "totalAmount": 76.00,
  "actualAmount": 76.00,
  "serviceFee": 2.28,
  "commissionFee": 1.14,
  "status": 1,
  "paymentStatus": 0
}
```

### 加菜

**POST** `/order/add-items`

**请求参数**:
```json
{
  "orderNo": "O20240101120000001",
  "items": [
    {
      "menuItemId": 2,
      "quantity": 1
    }
  ]
}
```

### 获取订单详情

**GET** `/order/:orderNo`

**响应**:
```json
{
  "id": 1,
  "orderNo": "O20240101120000001",
  "totalAmount": 76.00,
  "actualAmount": 76.00,
  "status": 2,
  "paymentStatus": 1,
  "items": [
    {
      "id": 1,
      "itemName": "宫保鸡丁",
      "price": 38.00,
      "quantity": 2,
      "subtotal": 76.00
    }
  ],
  "customer": {
    "id": 1,
    "nickname": "张三"
  }
}
```

## 支付接口

### 创建支付

**POST** `/payment/create`

**请求参数**:
```json
{
  "orderNo": "O20240101120000001",
  "paymentMethod": "wechat",
  "openid": "oxxxxxxxxxxxxxxxxxxxxxx"
}
```

**响应(微信支付)**:
```json
{
  "paymentNo": "P20240101120000001",
  "paymentMethod": "wechat",
  "amount": 76.00,
  "paymentData": {
    "timeStamp": "1234567890",
    "nonceStr": "randomstring",
    "package": "prepay_id=wx...",
    "signType": "RSA",
    "paySign": "sign..."
  }
}
```

### 申请退款

**POST** `/payment/refund`

**请求参数**:
```json
{
  "paymentNo": "P20240101120000001",
  "reason": "用户取消订单"
}
```

## 发票接口

### 申请开具发票

**POST** `/invoice/create`

**请求参数**:
```json
{
  "orderNo": "O20240101120000001",
  "invoiceType": 1,
  "titleType": 1,
  "title": "个人",
  "email": "user@example.com",
  "phone": "13800138000"
}
```

**响应**:
```json
{
  "invoiceNo": "I20240101120000001",
  "status": 0,
  "amount": 76.00,
  "taxAmount": 4.56
}
```

### 查询发票

**GET** `/invoice/detail?invoiceNo=I20240101120000001`

## 订阅接口

### 获取套餐列表

**GET** `/subscription/plans`

**响应**:
```json
[
  {
    "id": 1,
    "planCode": "basic",
    "name": "基础版",
    "description": "适合小型餐厅",
    "price": 299.00,
    "annualPrice": 2990.00,
    "features": ["1个门店", "20张桌台", "基础功能"],
    "commissionRate": 2.00,
    "serviceFeeRate": 0.50
  }
]
```

### 订阅套餐

**POST** `/subscription/subscribe`

**请求参数**:
```json
{
  "merchantId": 1,
  "planCode": "basic",
  "billingCycle": 1
}
```

## 桌台接口

### 获取门店桌台列表

**GET** `/table/list?storeId=1`

**响应**:
```json
[
  {
    "id": 1,
    "tableNo": "A01",
    "tableName": "大厅A区01号桌",
    "seats": 4,
    "area": "大厅",
    "status": 1,
    "qrCode": "data:image/png;base64,..."
  }
]
```

### 创建桌台

**POST** `/table/create`

**请求参数**:
```json
{
  "merchantId": 1,
  "storeId": 1,
  "tableNo": "A01",
  "tableName": "大厅A区01号桌",
  "seats": 4,
  "area": "大厅"
}
```

## 商户接口

### 创建商户

**POST** `/merchant/create`

**请求参数**:
```json
{
  "name": "张三餐厅",
  "contactName": "张三",
  "contactPhone": "13800138000",
  "contactEmail": "zhangsan@example.com",
  "province": "广东省",
  "city": "广州市",
  "district": "天河区",
  "address": "天河路123号"
}
```

### 创建门店

**POST** `/merchant/store/create`

**请求参数**:
```json
{
  "merchantId": 1,
  "name": "天河店",
  "province": "广东省",
  "city": "广州市",
  "district": "天河区",
  "address": "天河路123号",
  "phone": "020-12345678",
  "businessHours": "09:00-22:00",
  "latitude": 23.1291,
  "longitude": 113.2644
}
```

## 错误码说明

| 错误码 | 说明 |
|-------|------|
| 200 | 成功 |
| 400 | 请求参数错误 |
| 401 | 未认证 |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 500 | 服务器错误 |

## 在线API文档

启动后端服务后,访问以下地址查看完整的Swagger API文档:

```
http://localhost:3000/api-docs
```
