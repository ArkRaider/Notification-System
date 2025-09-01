const express = require('express');
const router = express.Router();

// In-memory storage for demo (use database in production)
let notifications = [];

// Get user notifications
router.get('/', (req, res) => {
  const userId = req.query.userId || 'user-1';
  const userNotifications = notifications
    .filter(n => n.userId === userId)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 20);
    
  res.json(userNotifications);
});

// Add notification (called by queue workers)
router.post('/', (req, res) => {
  const notification = {
    id: Date.now().toString(),
    ...req.body,
    timestamp: new Date(),
    read: false
  };
  
  notifications.unshift(notification);
  
  // Keep only last 100 notifications
  notifications = notifications.slice(0, 100);
  
  // Send real-time notification via Socket.IO
  const io = req.app.get('io');
  io.to(`user:${notification.userId}`).emit('notification', notification);
  
  res.json(notification);
});

// Mark notification as read
router.post('/:id/read', (req, res) => {
  const notification = notifications.find(n => n.id === req.params.id);
  if (notification) {
    notification.read = true;
  }
  res.json({ success: true });
});

module.exports = router;
