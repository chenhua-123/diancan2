import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from '@/database/entities/order.entity';
import { OrderItem } from '@/database/entities/order-item.entity';
import { MenuItem } from '@/database/entities/menu-item.entity';
import { Table } from '@/database/entities/table.entity';
import { CommissionService } from '../commission/commission.service';
import { GeneratorUtil } from '@/common/utils/generator.util';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemRepository: Repository<OrderItem>,
    @InjectRepository(MenuItem)
    private menuItemRepository: Repository<MenuItem>,
    @InjectRepository(Table)
    private tableRepository: Repository<Table>,
    private commissionService: CommissionService,
  ) {}

  /**
   * 创建订单
   */
  async createOrder(params: {
    merchantId: number;
    storeId: number;
    tableId?: number;
    customerId: number;
    items: Array<{
      menuItemId: number;
      quantity: number;
      specification?: string;
      remark?: string;
    }>;
    remark?: string;
    peopleCount?: number;
  }): Promise<Order> {
    const orderNo = GeneratorUtil.generateOrderNo();

    // 计算订单金额
    let totalAmount = 0;
    const orderItems = [];

    for (const item of params.items) {
      const menuItem = await this.menuItemRepository.findOne({
        where: { id: item.menuItemId },
      });

      if (!menuItem) {
        throw new Error(`菜品不存在: ${item.menuItemId}`);
      }

      const subtotal = menuItem.price * item.quantity;
      totalAmount += subtotal;

      orderItems.push({
        menuItemId: item.menuItemId,
        itemName: menuItem.name,
        itemImage: menuItem.image,
        itemNo: menuItem.itemNo,
        specification: item.specification,
        price: menuItem.price,
        quantity: item.quantity,
        subtotal,
        remark: item.remark,
      });
    }

    // 创建订单
    const order = this.orderRepository.create({
      orderNo,
      merchantId: params.merchantId,
      storeId: params.storeId,
      tableId: params.tableId,
      customerId: params.customerId,
      totalAmount,
      actualAmount: totalAmount,
      remark: params.remark,
      peopleCount: params.peopleCount,
      status: 1,
      paymentStatus: 0,
    });

    const savedOrder = await this.orderRepository.save(order);

    // 创建订单明细
    for (const item of orderItems) {
      const orderItem = this.orderItemRepository.create({
        orderId: savedOrder.id,
        ...item,
      });
      await this.orderItemRepository.save(orderItem);
    }

    // 计算抽佣和服务费
    await this.commissionService.calculateOrderFees(savedOrder.id);

    // 更新桌台状态
    if (params.tableId) {
      await this.tableRepository.update(params.tableId, { status: 2 });
    }

    return this.orderRepository.findOne({
      where: { id: savedOrder.id },
      relations: ['items'],
    });
  }

  /**
   * 加菜(追加订单项)
   */
  async addOrderItems(params: {
    orderNo: string;
    items: Array<{
      menuItemId: number;
      quantity: number;
      specification?: string;
      remark?: string;
    }>;
  }): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { orderNo: params.orderNo },
    });

    if (!order) {
      throw new Error('订单不存在');
    }

    if (order.paymentStatus !== 0) {
      throw new Error('订单已支付,无法加菜');
    }

    let additionalAmount = 0;

    for (const item of params.items) {
      const menuItem = await this.menuItemRepository.findOne({
        where: { id: item.menuItemId },
      });

      if (!menuItem) {
        throw new Error(`菜品不存在: ${item.menuItemId}`);
      }

      const subtotal = menuItem.price * item.quantity;
      additionalAmount += subtotal;

      const orderItem = this.orderItemRepository.create({
        orderId: order.id,
        menuItemId: item.menuItemId,
        itemName: menuItem.name,
        itemImage: menuItem.image,
        itemNo: menuItem.itemNo,
        specification: item.specification,
        price: menuItem.price,
        quantity: item.quantity,
        subtotal,
        remark: item.remark,
      });

      await this.orderItemRepository.save(orderItem);
    }

    // 更新订单金额
    order.totalAmount += additionalAmount;
    order.actualAmount += additionalAmount;
    await this.orderRepository.save(order);

    // 重新计算抽佣和服务费
    await this.commissionService.calculateOrderFees(order.id);

    return this.orderRepository.findOne({
      where: { id: order.id },
      relations: ['items'],
    });
  }

  /**
   * 获取订单详情
   */
  async getOrder(orderNo: string): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { orderNo },
      relations: ['items', 'customer', 'merchant', 'store'],
    });

    if (!order) {
      throw new Error('订单不存在');
    }

    return order;
  }

  /**
   * 完成订单
   */
  async completeOrder(orderNo: string): Promise<void> {
    const order = await this.orderRepository.findOne({
      where: { orderNo },
    });

    if (!order) {
      throw new Error('订单不存在');
    }

    order.status = 4;
    order.completeTime = new Date();
    await this.orderRepository.save(order);

    // 释放桌台
    if (order.tableId) {
      await this.tableRepository.update(order.tableId, { status: 1 });
    }
  }
}
