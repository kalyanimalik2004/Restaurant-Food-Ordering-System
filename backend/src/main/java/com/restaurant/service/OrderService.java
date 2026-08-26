package com.restaurant.service;

import com.restaurant.dto.CreateOrderRequest;
import com.restaurant.dto.DashboardStatsResponse;
import com.restaurant.dto.OrderResponse;
import com.restaurant.dto.UpdateOrderStatusRequest;

import java.util.List;

public interface OrderService {

    OrderResponse createOrder(CreateOrderRequest request);

    List<OrderResponse> getAllOrders();

    OrderResponse getOrderById(Long id);

    OrderResponse updateOrderStatus(Long id, UpdateOrderStatusRequest request);

    DashboardStatsResponse getDashboardStats();
}
