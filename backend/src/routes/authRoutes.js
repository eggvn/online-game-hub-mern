const express = require('express');
const router = express.Router();
const User = require('../models/User');

// POST /api/auth/register - Đăng ký tài khoản mới
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Vui lòng nhập đầy đủ email và mật khẩu' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'Email đã tồn tại' });
    }

    const user = await User.create({
      name: name || email.split('@')[0],
      email: email.toLowerCase().trim(),
      password,
      role: role || 'player',
    });

    const userObj = user.toObject();
    delete userObj.password;

    res.status(201).json({
      message: 'Đăng ký thành công',
      user: userObj,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/login - Đăng nhập bằng email & password
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Vui lòng nhập email và mật khẩu' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ message: 'Sai email hoặc mật khẩu' });
    }

    // Hỗ trợ cả mật khẩu plain-text (nếu seed lưu thẳng) lẫn method so khớp mật khẩu nếu có
    let isMatch = false;
    if (typeof user.matchPassword === 'function') {
      isMatch = await user.matchPassword(password);
    } else if (typeof user.comparePassword === 'function') {
      isMatch = await user.comparePassword(password);
    } else {
      isMatch = user.password === password;
    }

    if (!isMatch) {
      return res.status(401).json({ message: 'Sai email hoặc mật khẩu' });
    }

    const userObj = user.toObject();
    delete userObj.password;

    res.json({
      message: 'Đăng nhập thành công',
      user: userObj,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/auth/me - Lấy danh sách user mẫu nhanh (phục vụ kiểm tra)
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;