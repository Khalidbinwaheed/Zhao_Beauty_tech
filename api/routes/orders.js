import express from 'express';
import Order from '../models/Order.js';
import jwt from 'jsonwebtoken';
import { protect, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get all orders (Admin only)
router.get('/', isAdmin, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user orders
router.get('/myorders', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user_id: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create order
router.post('/', async (req, res) => {
  try {
    // If user is logged in, attach their ID
    const orderData = { ...req.body };
    const token = req.headers.authorization?.split(' ')[1];
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        orderData.user_id = decoded.id;
      } catch (e) {
        // Ignore invalid tokens for guest checkout
      }
    }

    const order = await Order.create(orderData);
    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update order status (Admin or User for cancellation)
router.put('/:id/status', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    // Admin can change to any valid status
    if (req.user.is_admin) {
      order.status = req.body.status;
      await order.save();
      return res.json(order);
    }

    // User can only cancel their own pending orders
    const isOwner = order.user_id && order.user_id.toString() === req.user._id.toString();
    if (isOwner && req.body.status === 'cancelled' && order.status === 'pending') {
      order.status = 'cancelled';
      await order.save();
      return res.json(order);
    }

    res.status(403).json({ message: 'Not authorized to change this order status' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete order (Admin only)
router.delete('/:id', isAdmin, async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ message: 'Order deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
