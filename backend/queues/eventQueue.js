const Queue = require('bull');

// Create event processing queue
const eventQueue = new Queue('event processing', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
  },
  defaultJobOptions: {
    removeOnComplete: 10,
    removeOnFail: 5,
  }
});

// Event processing worker
eventQueue.process('process-event', async (job) => {
  const { eventType, userId } = job.data;
  
  console.log(`🔄 Processing event: ${eventType} for user: ${userId}`);
  
  // Simulate processing time
  await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
  
  // Create notifications based on event type
  const notifications = await createNotificationsForEvent(eventType, userId);
  
  console.log(`✅ Event processed: ${eventType}, created ${notifications.length} notifications`);
  
  return { eventType, userId, notificationsCreated: notifications.length };
});

// Create notifications based on event type (same logic as your frontend)
async function createNotificationsForEvent(eventType, userId) {
  const axios = require('axios');
  const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  const notifications = [];
  
  try {
    switch (eventType) {
      case 'signup':
        // Create welcome notification
        await axios.post(`http://localhost:5000/api/notifications`, {
          userId,
          title: 'Welcome!',
          message: 'Thank you for signing up! 🎉',
          type: 'success',
          channels: ['email', 'inApp']
        });
        notifications.push('welcome');
        break;
        
      case 'login':
        // Create security notification  
        await axios.post(`http://localhost:5000/api/notifications`, {
          userId,
          title: 'Security Alert',
          message: 'New login detected 🔐',
          type: 'warning',
          channels: ['email']
        });
        notifications.push('security');
        break;
        
      case 'friend':
        // Create friend request notification
        await axios.post(`http://localhost:5000/api/notifications`, {
          userId,
          title: 'Friend Request',
          message: 'You have a new friend request 👥',
          type: 'info', 
          channels: ['push', 'inApp']
        });
        notifications.push('friend_request');
        break;
        
      case 'post':
        // Create post notification
        await axios.post(`http://localhost:5000/api/notifications`, {
          userId,
          title: 'New Post',
          message: 'Check out the latest post 📝',
          type: 'info',
          channels: ['inApp']
        });
        notifications.push('new_post');
        break;
    }
  } catch (error) {
    console.error('Error creating notifications:', error.message);
  }
  
  return notifications;
}

// Queue event handlers
eventQueue.on('completed', (job, result) => {
  console.log(`✅ Job completed: ${job.id}`, result);
});

eventQueue.on('failed', (job, err) => {
  console.error(`❌ Job failed: ${job.id}`, err.message);
});

module.exports = { eventQueue };
