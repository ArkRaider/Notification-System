const express = require('express');
const { eventQueue } = require('../queues/eventQueue');
const router = express.Router();

// Trigger an event (replaces your frontend simulation)
router.post('/trigger', async (req, res) => {
  try {
    const { eventType, userId = 'user-1' } = req.body;
    
    console.log(`🎯 Event triggered: ${eventType} for user: ${userId}`);

    // Add event to queue for processing
    await eventQueue.add('process-event', {
      eventType,
      userId,
      timestamp: new Date(),
      source: 'dashboard'
    });

    res.json({
      success: true,
      message: `Event ${eventType} queued successfully`,
      eventType,
      userId
    });
  } catch (error) {
    console.error('❌ Event trigger failed:', error);
    res.status(500).json({
      error: 'Failed to trigger event',
      details: error.message
    });
  }
});

// Get queue statistics
router.get('/queue-stats', async (req, res) => {
  try {
    const { eventQueue } = require('../queues/eventQueue');
    
    const waiting = await eventQueue.getWaiting();
    const active = await eventQueue.getActive();
    const completed = await eventQueue.getCompleted();
    const failed = await eventQueue.getFailed();

    res.json({
      waiting: waiting.length,
      active: active.length,  
      completed: completed.length,
      failed: failed.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
