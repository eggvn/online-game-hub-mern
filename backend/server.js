require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

// Route kiểm tra nhanh server
app.get('/', (req, res) => {
  res.json({ message: 'Online Game Hub API is running!' });
});

// Chuẩn hóa tên route: gameRoutes -> games, authRoutes -> auth, adminRoutes -> admin
const normalizeRouteBase = (fileBaseName) => {
  const cleaned = fileBaseName.replace(/Routes?$/i, '').toLowerCase();
  if (cleaned === 'game') return 'games';
  return cleaned;
};

// Nạp các file routes trong backend/src/routes nếu có
const routesDir = path.join(__dirname, 'src', 'routes');
if (fs.existsSync(routesDir)) {
  for (const file of fs.readdirSync(routesDir)) {
    if (file.endsWith('.js')) {
      const routeBase = normalizeRouteBase(file.replace(/\.js$/, ''));
      const routeModule = require(path.join(routesDir, file));
      if (typeof routeModule === 'function') {
        app.use(`/api/${routeBase}`, routeModule);
      }
    }
  }
}

// Xử lý lỗi chung khi route không tồn tại
app.use((req, res) => {
  res.status(404).json({ message: `Không tìm thấy route: ${req.method} ${req.originalUrl}` });
});

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Kết nối MongoDB thành công!');
    app.listen(PORT, () => {
      console.log(`Server đang chạy tại http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Lỗi kết nối MongoDB:', err.message);
  });