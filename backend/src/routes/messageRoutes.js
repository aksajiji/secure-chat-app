const express = require('express');
const router = express.Router();
const { send, getMessages, markRead } = require('../controllers/messageController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.post('/send', send);
router.get('/conversation/:userId', getMessages);
router.patch('/read/:conversationId', markRead);

module.exports = router;