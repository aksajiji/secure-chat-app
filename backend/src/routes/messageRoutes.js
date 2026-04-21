const express = require('express');
const router = express.Router();
const {
  send,
  sendImage,
  getMessages,
  deleteMsg,
  reactToMessage,
  markRead,
  unreadCounts,
  search,
} = require('../controllers/messageController');
const { authenticate } = require('../middleware/auth');
const { uploadMessageImage } = require('../config/cloudinary');

router.use(authenticate);

router.post('/send', send);
router.post('/send-image', uploadMessageImage.single('image'), sendImage);
router.get('/conversation/:userId', getMessages);
router.get('/search/:userId', search);
router.get('/unread', unreadCounts);
router.delete('/:messageId', deleteMsg);
router.post('/:messageId/react', reactToMessage);
router.patch('/read/:conversationId', markRead);

module.exports = router;