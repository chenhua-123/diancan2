App({
  globalData: {
    apiUrl: 'https://your-api-domain.com/api/v1',
    tableId: null,
    storeId: null,
    merchantId: null,
    cart: [],
    userInfo: null,
    token: null
  },

  onLaunch() {
    // 获取扫码参数
    const options = wx.getLaunchOptionsSync();
    if (options.query.tableId) {
      this.globalData.tableId = options.query.tableId;
    }

    // 检查登录状态
    this.checkLogin();
  },

  // 微信登录
  async checkLogin() {
    const token = wx.getStorageSync('token');
    if (token) {
      this.globalData.token = token;
      return true;
    }

    try {
      // 微信授权登录
      const { code } = await wx.login();

      // 调用后端接口获取token
      // const res = await this.request({
      //   url: '/auth/wechat-login',
      //   method: 'POST',
      //   data: { code }
      // });

      // this.globalData.token = res.token;
      // wx.setStorageSync('token', res.token);

      return true;
    } catch (error) {
      console.error('登录失败', error);
      return false;
    }
  },

  // 封装请求
  request(options) {
    return new Promise((resolve, reject) => {
      wx.request({
        url: this.globalData.apiUrl + options.url,
        method: options.method || 'GET',
        data: options.data || {},
        header: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.globalData.token || ''}`
        },
        success: (res) => {
          if (res.data.success) {
            resolve(res.data.data);
          } else {
            wx.showToast({
              title: res.data.message || '请求失败',
              icon: 'none'
            });
            reject(res.data);
          }
        },
        fail: (err) => {
          wx.showToast({
            title: '网络错误',
            icon: 'none'
          });
          reject(err);
        }
      });
    });
  },

  // 添加到购物车
  addToCart(item) {
    const existingItem = this.globalData.cart.find(
      cartItem => cartItem.id === item.id && cartItem.specification === item.specification
    );

    if (existingItem) {
      existingItem.quantity += item.quantity;
    } else {
      this.globalData.cart.push(item);
    }

    wx.setStorageSync('cart', this.globalData.cart);
  },

  // 清空购物车
  clearCart() {
    this.globalData.cart = [];
    wx.removeStorageSync('cart');
  },

  // 获取购物车总数量
  getCartCount() {
    return this.globalData.cart.reduce((total, item) => total + item.quantity, 0);
  },

  // 获取购物车总金额
  getCartTotal() {
    return this.globalData.cart.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  }
});
