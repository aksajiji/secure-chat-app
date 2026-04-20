const { registerUser, loginUser, getAllUsers } = require('../services/authService');

const register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    const result = await registerUser({ username, email, password });
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await loginUser({ email, password });
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res) => {
  res.status(200).json({ success: true, data: { user: req.user.toPublicJSON() } });
};

const getUsers = async (req, res, next) => {
  try {
    const users = await getAllUsers(req.user._id);
    res.status(200).json({ success: true, data: { users } });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe, getUsers };