const express = require('express');
const router = express.Router();
const { register, login, getMe, getUsers, updateProfile } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { validateRegister, validateLogin } = require('../middleware/validate');
const { uploadAvatar } = require('../config/cloudinary');

router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.get('/me', authenticate, getMe);
router.get('/users', authenticate, getUsers);
router.patch('/profile', authenticate, uploadAvatar.single('avatar'), updateProfile);

module.exports = router;