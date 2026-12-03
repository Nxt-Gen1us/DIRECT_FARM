import paymentService from '../services/payment.service.js';

export const createPayment = async (req, res, next) => {
  try {
    const payment = await paymentService.recordOrderPayment(req.user.id, req.body.order, req.body.method);
    res.status(201).json({ status: 'success', data: payment });
  } catch (error) {
    next(error);
  }
};

export const getUserPayments = async (req, res, next) => {
  try {
    const payments = await paymentService.getPaymentsByUser(req.user.id, req.query);
    res.status(200).json({ status: 'success', data: payments });
  } catch (error) {
    next(error);
  }
};

export const getOrderPayment = async (req, res, next) => {
  try {
    const payment = await paymentService.getPaymentByOrder(req.params.orderId, req.user.id);
    res.status(200).json({ status: 'success', data: payment });
  } catch (error) {
    next(error);
  }
};

export const createRazorpayOrder = async (req, res, next) => {
  try {
    const razorpayOrder = await paymentService.createRazorpayOrder(req.user.id, req.body.orderId);
    res.status(201).json({ status: 'success', data: razorpayOrder });
  } catch (error) {
    next(error);
  }
};

export const verifyRazorpayPayment = async (req, res, next) => {
  try {
    const payment = await paymentService.verifyRazorpayPayment(req.user.id, req.body);
    res.status(200).json({ status: 'success', data: payment });
  } catch (error) {
    next(error);
  }
};

export const completeDemoPayment = async (req, res, next) => {
  try {
    const payment = await paymentService.completeDemoPayment(req.user.id, req.body.orderId);
    res.status(200).json({ status: 'success', data: payment });
  } catch (error) {
    next(error);
  }
};
