require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Game = require('./models/Game');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const sampleUsers = [
      { name: 'Quản Trị Viên', email: 'admin@gamehub.com', password: '123456', role: 'admin' },
      { name: 'Nhà Phát Triển Game', email: 'creator@gamehub.com', password: '123456', role: 'creator' },
      { name: 'Người Chơi Mẫu', email: 'player@gamehub.com', password: '123456', role: 'player' },
    ];

    for (const u of sampleUsers) {
      const exists = await User.findOne({ email: u.email });
      if (!exists) {
        await User.create(u);
      }
    }

    const creator = await User.findOne({ email: 'creator@gamehub.com' });
    const existingGames = await Game.countDocuments();

    if (creator && existingGames === 0) {
      await Game.insertMany([
        {
          title: 'Đấu Trường Phản Xạ Nhanh',
          genre: 'Arcade',
          description: 'Trò chơi kiểm tra tốc độ phản xạ và ghi điểm cao nhất trong 60 giây.',
          playUrl: 'https://example.com/reflex-arena',
          status: 'open',
          createdBy: creator._id,
          resources: [
            { title: 'Hướng dẫn luật chơi', type: 'article', url: 'https://example.com/rules-reflex' },
          ],
          maxScore: 100,
        },
        {
          title: 'Mê Cung Thuật Toán',
          genre: 'Puzzle',
          description: 'Tìm đường thoát khỏi mê cung trong số bước di chuyển tối thiểu.',
          playUrl: 'https://example.com/maze-logic',
          status: 'open',
          createdBy: creator._id,
          resources: [
            { title: 'Tài liệu mẹo giải mê cung (PDF)', type: 'pdf', url: 'https://example.com/maze-guide.pdf' },
          ],
          maxScore: 100,
        },
      ]);
    }

    console.log('Seed dữ liệu thành công!');
    process.exit(0);
  } catch (err) {
    console.error('Lỗi seed dữ liệu:', err.message);
    process.exit(1);
  }
};

seedData();