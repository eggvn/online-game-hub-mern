const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Game = require('../models/Game');

// GET /api/admin/stats - Thống kê tổng quan hệ thống
router.get('/stats', async (req, res) => {
  try {
    const [totalUsers, totalGames] = await Promise.all([
      User.countDocuments(),
      Game.countDocuments(),
    ]);
    res.json({
      totalUsers,
      totalGames,
      status: 'OK',
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/users - Danh sách người dùng (ẩn password)
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/games - Danh sách game kèm thông tin người tạo
router.get('/games', async (req, res) => {
  try {
    const games = await Game.find().populate('createdBy', 'name email role');
    res.json(games);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;