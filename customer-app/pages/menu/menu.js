const app = getApp();

Page({
  data: {
    categories: [],
    menuItems: [],
    currentCategory: null,
    cartCount: 0,
    cartTotal: 0,
    showCartModal: false,
    cartItems: []
  },

  onLoad(options) {
    // 从扫码或链接获取桌台信息
    if (options.tableId) {
      app.globalData.tableId = options.tableId;
    }

    this.loadMenu();
  },

  onShow() {
    this.updateCartInfo();
  },

  // 加载菜单
  async loadMenu() {
    wx.showLoading({ title: '加载中...' });

    try {
      const storeId = app.globalData.storeId || 1; // 实际应从桌台信息获取
      const menu = await app.request({
        url: '/menu/list',
        data: { storeId }
      });

      if (menu && menu.length > 0) {
        this.setData({
          categories: menu,
          currentCategory: menu[0].id,
          menuItems: menu[0].items || []
        });
      }
    } catch (error) {
      console.error('加载菜单失败', error);
    } finally {
      wx.hideLoading();
    }
  },

  // 选择分类
  selectCategory(e) {
    const categoryId = e.currentTarget.dataset.id;
    const category = this.data.categories.find(c => c.id === categoryId);

    this.setData({
      currentCategory: categoryId,
      menuItems: category?.items || []
    });
  },

  // 增加数量
  increaseQuantity(e) {
    const item = e.currentTarget.dataset.item;

    app.addToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      quantity: 1,
      specification: null
    });

    this.updateCartInfo();
  },

  // 减少数量
  decreaseQuantity(e) {
    const itemId = e.currentTarget.dataset.id;
    const cartItem = app.globalData.cart.find(item => item.id === itemId);

    if (cartItem) {
      cartItem.quantity--;
      if (cartItem.quantity === 0) {
        const index = app.globalData.cart.indexOf(cartItem);
        app.globalData.cart.splice(index, 1);
      }

      wx.setStorageSync('cart', app.globalData.cart);
      this.updateCartInfo();
    }
  },

  // 更新购物车信息
  updateCartInfo() {
    this.setData({
      cartCount: app.getCartCount(),
      cartTotal: app.getCartTotal().toFixed(2),
      cartItems: app.globalData.cart
    });

    // 更新菜品数量显示
    const menuItems = this.data.menuItems.map(item => {
      const cartItem = app.globalData.cart.find(ci => ci.id === item.id);
      return {
        ...item,
        quantity: cartItem ? cartItem.quantity : 0
      };
    });

    this.setData({ menuItems });
  },

  // 显示购物车
  showCart() {
    if (this.data.cartCount > 0) {
      this.setData({ showCartModal: true });
    }
  },

  // 隐藏购物车
  hideCart() {
    this.setData({ showCartModal: false });
  },

  // 清空购物车
  clearCart() {
    wx.showModal({
      title: '提示',
      content: '确定要清空购物车吗?',
      success: (res) => {
        if (res.confirm) {
          app.clearCart();
          this.updateCartInfo();
          this.hideCart();
        }
      }
    });
  },

  // 购物车项增加
  increaseCartItem(e) {
    const index = e.currentTarget.dataset.index;
    app.globalData.cart[index].quantity++;
    wx.setStorageSync('cart', app.globalData.cart);
    this.updateCartInfo();
  },

  // 购物车项减少
  decreaseCartItem(e) {
    const index = e.currentTarget.dataset.index;
    const item = app.globalData.cart[index];

    item.quantity--;
    if (item.quantity === 0) {
      app.globalData.cart.splice(index, 1);
    }

    wx.setStorageSync('cart', app.globalData.cart);
    this.updateCartInfo();
  },

  // 去结算
  async checkout() {
    if (this.data.cartCount === 0) {
      wx.showToast({
        title: '请先选择菜品',
        icon: 'none'
      });
      return;
    }

    wx.showLoading({ title: '提交中...' });

    try {
      // 创建订单
      const orderData = {
        merchantId: app.globalData.merchantId || 1,
        storeId: app.globalData.storeId || 1,
        tableId: app.globalData.tableId,
        customerId: 1, // 实际应从用户信息获取
        items: app.globalData.cart.map(item => ({
          menuItemId: item.id,
          quantity: item.quantity,
          specification: item.specification,
          remark: item.remark
        }))
      };

      const order = await app.request({
        url: '/order/create',
        method: 'POST',
        data: orderData
      });

      // 跳转到支付页面
      wx.navigateTo({
        url: `/pages/payment/payment?orderNo=${order.orderNo}`
      });

      app.clearCart();
    } catch (error) {
      console.error('创建订单失败', error);
    } finally {
      wx.hideLoading();
    }
  }
});
