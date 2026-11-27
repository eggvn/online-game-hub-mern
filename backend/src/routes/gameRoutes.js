const express = require('express');
const router = express.Router();
const Game = require('../models/Game');

// GET /api/games - Lấy danh sách tất cả game
router.get('/', async (req, res) => {
  try {
    const games = await Game.find().populate('createdBy', 'name email role');
    res.json(games);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/games/:id - Lấy chi tiết 1 game
router.get('/:id', async (req, res) => {
  try {
    const game = await Game.findById(req.params.id).populate('createdBy', 'name email role');
    if (!game) {
      return res.status(404).json({ message: 'Không tìm thấy game' });
    }
    res.json(game);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;