import Order from "../models/orderModel.js";
import Product from "../models/productModel.js";
import User from "../models/userModel.js";
import HandleError from "../utils/handleError.js";
import handleAsyncError from "../middleware/handleAsyncError.js";

// Create New Order
export const createNewOrder = handleAsyncError(async (req, res, next) => {
  const {
    shippingInfo,
    orderItems,
    paymentInfo,
    subtotalPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
  } = req.body;

  const order = await Order.create({
    shippingInfo,
    orderItems,
    paymentInfo,
    subtotalPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
    paidAt: Date.now(),
    user: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: "Order created successfully",
    order
  });
})

// All my orders
export const getMyOrders = handleAsyncError(async (req, res, next) => {
  const orders = await Order.find({ user: req.user._id });
  if (!orders){
     return next(new HandleError("order Not found", 404))
  }

  res.status(200).json({
    success: true,
    orders,
  });
})

// get single order
export const getSingleOrder = handleAsyncError(async (req, res, next) => {
  const order = await Order.findById(req.params.id).populate(
    "user",
    "name email"
  );
  if (!order) {
    return next(new HandleError("Order not found", 404));
  }
  res.status(200).json({
    success: true,
    order
  });
})


// get All orders for admin
export const getAdminOrders = handleAsyncError(async (req, res, next) => {
  const orders = await Order.find();

  let totalAmount = 0;
  orders.forEach((order) => {
    totalAmount += order.totalPrice
  })

  res.status(200).json({
    success: true,
    orders,
    ordersCount: orders.length,
    totalAmount
  });
})

// update order status
export const updateOrderStatus = handleAsyncError(async (req, res, next) => {
  const order = await Order.findById(req.params.id)
  if(!order){
    return next(new HandleError('Order not found', 404))
  }
  if(order.orderStatus === 'Delivered'){
    return next(new HandleError('This order is already delivered', 400))
  }

  await Promise.all(order.orderItems.map(async (item) => {
      updateQuantity(item.product, item.quantity)
  }))

  order.orderStatus = req.body.status
  if(order.orderStatus === 'Delivered'){
    order.deliveredAt = Date.now()
  }
  
  await order.save({ validateBeforeSave: false })
  res.status(200).json({
    success: true,
    message: 'Order status updated successfully',
    order
  })
})

async function updateQuantity(productId, quantity){
  const product = await Product.findById(productId)
  product.stock -= quantity
  await product.save({ validateBeforeSave: false })
}

// Delete Order
export const deleteOrder = handleAsyncError(async (req, res, next) => {
  const order = await Order.findById(req.params.id)
  if(!order){
    return next(new HandleError('Order not found', 404))
  }
  if(order.orderStatus !== 'Delivered'){
    return next(new HandleError("This order is under processed cannot be deleted", 400))
      }
  await order.deleteOne({_id:req.params.id});
  res.status(200).json({
    success: true,
    message: 'Order deleted successfully'
  })
})
