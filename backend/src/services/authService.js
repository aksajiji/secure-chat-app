const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    algorithm: 'HS256',
  });
};

const registerUser = async ({ username, email, password }) => {
  const existingUser = await User.findOne({ $or: [{ email }, { username }] });
  if (existingUser) {
    const field = existingUser.email === email ? 'Email' : 'Username';
    throw Object.assign(new Error(`${field} is already in use`), { statusCode: 409 });
  }

  const user = await User.create({ username, email, password });
  const token = generateToken(user._id);

  return { user: user.toPublicJSON(), token };
};

const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
  }

  const token = generateToken(user._id);
  return { user: user.toPublicJSON(), token };
};

const getAllUsers = async (currentUserId) => {
  const users = await User.find({ _id: { $ne: currentUserId } }).select(
    '_id username email avatar isOnline lastSeen'
  );
  return users;
};

module.exports = { generateToken, registerUser, loginUser, getAllUsers };