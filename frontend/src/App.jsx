import { useEffect, useState } from 'react';

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@gamehub.com', password: '123456' },
  { label: 'Creator', email: 'creator@gamehub.com', password: '123456' },
  { label: 'Player', email: 'player@gamehub.com', password: '123456' },
];

export default function App() {
  const [games, setGames] = useState([]);
  const [loadingGames, setLoadingGames] = useState(true);
  const [gamesError, setGamesError] = useState('');

  const [email, setEmail] = useState('player@gamehub.com');
  const [password, setPassword] = useState('123456');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('gamehub_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    let active = true;
    setLoadingGames(true);
    fetch('/api/games')
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.message || `HTTP ${res.status}`);
        }
        return Array.isArray(data) ? data : data.games || [];
      })
      .then((list) => {
        if (!active) return;
        setGames(list);
        setGamesError('');
      })
      .catch((err) => {
        if (!active) return;
        setGamesError(err.message || 'Không tải được danh sách game');
      })
      .finally(() => {
        if (active) setLoadingGames(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || 'Đăng nhập thất bại');
      }
      const userInfo = data.user || data;
      setCurrentUser(userInfo);
      localStorage.setItem('gamehub_user', JSON.stringify(userInfo));
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('gamehub_user');
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>Online Game Hub</h1>
          <p style={styles.subtitle}>MERN Stack — Danh sách game & Xác thực tài khoản</p>
        </div>
        <span style={styles.badge}>
          {loadingGames ? 'Đang đồng bộ...' : `${games.length} game trên hệ thống`}
        </span>
      </header>

      <div style={styles.grid}>
        {/* Cột trái: Danh sách game */}
        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>Danh sách game</h2>

          {loadingGames && <p style={styles.muted}>Đang tải danh sách game từ MongoDB...</p>}
          {gamesError && <p style={styles.error}>Lỗi: {gamesError}</p>}

          {!loadingGames && !gamesError && games.length === 0 && (
            <p style={styles.muted}>Chưa có game nào trong cơ sở dữ liệu.</p>
          )}

          <div style={styles.gameList}>
            {games.map((game) => (
              <article key={game._id || game.id} style={styles.gameItem}>
                <div style={styles.gameTop}>
                  <h3 style={styles.gameName}>{game.title || game.name || 'Game chưa đặt tên'}</h3>
                  {game.category && <span style={styles.tag}>{game.category}</span>}
                </div>
                <p style={styles.gameDesc}>
                  {game.description || 'Chưa có mô tả cho trò chơi này.'}
                </p>
                <div style={styles.gameMeta}>
                  <span>
                    Tác giả:{' '}
                    <strong>
                      {game.createdBy?.name || game.creator?.name || 'Hệ thống'}
                    </strong>
                  </span>
                  {typeof game.plays === 'number' && <span>Lượt chơi: {game.plays}</span>}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Cột phải: Đăng nhập */}
        <aside style={styles.card}>
          <h2 style={styles.sectionTitle}>Tài khoản</h2>

          {currentUser ? (
            <div style={styles.loggedInBox}>
              <p style={styles.success}>Đã đăng nhập thành công</p>
              <p style={styles.infoLine}>
                <strong>Tên:</strong> {currentUser.name || 'Người dùng'}
              </p>
              <p style={styles.infoLine}>
                <strong>Email:</strong> {currentUser.email}
              </p>
              <p style={styles.infoLine}>
                <strong>Vai trò:</strong> {currentUser.role || 'player'}
              </p>
              <button type="button" onClick={handleLogout} style={styles.secondaryBtn}>
                Đăng xuất
              </button>
            </div>
          ) : (
            <form onSubmit={handleLogin} style={styles.form}>
              <label style={styles.label}>
                Email
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={styles.input}
                  placeholder="player@gamehub.com"
                />
              </label>

              <label style={styles.label}>
                Mật khẩu
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={styles.input}
                  placeholder="123456"
                />
              </label>

              {authError && <p style={styles.error}>{authError}</p>}

              <button type="submit" disabled={authLoading} style={styles.primaryBtn}>
                {authLoading ? 'Đang đăng nhập...' : 'Đăng nhập'}
              </button>

              <div style={styles.quickBox}>
                <span style={styles.quickLabel}>Điền nhanh tài khoản mẫu (mk: 123456):</span>
                <div style={styles.quickBtns}>
                  {DEMO_ACCOUNTS.map((acc) => (
                    <button
                      key={acc.email}
                      type="button"
                      style={styles.chipBtn}
                      onClick={() => {
                        setEmail(acc.email);
                        setPassword(acc.password);
                        setAuthError('');
                      }}
                    >
                      {acc.label}
                    </button>
                  ))}
                </div>
              </div>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
}

const styles = {
  page: {
    maxWidth: 1080,
    margin: '0 auto',
    padding: '28px 20px',
    fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
    color: '#1e293b',
    backgroundColor: '#f8fafc',
    minHeight: '100vh',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
    paddingBottom: 16,
    borderBottom: '1px solid #e2e8f0',
  },
  title: { margin: 0, fontSize: 28 },
  subtitle: { margin: '4px 0 0', color: '#64748b', fontSize: 14 },
  badge: {
    backgroundColor: '#e0f2fe',
    color: '#0369a1',
    padding: '6px 12px',
    borderRadius: 999,
    fontSize: 13,
    fontWeight: 600,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: 20,
    alignItems: 'start',
  },
  card: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: 12,
    padding: 20,
    boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
  },
  sectionTitle: { margin: '0 0 16px', fontSize: 18 },
  gameList: { display: 'flex', flexDirection: 'column', gap: 12 },
  gameItem: {
    border: '1px solid #e2e8f0',
    borderRadius: 10,
    padding: 14,
    backgroundColor: '#fcfcfd',
  },
  gameTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  gameName: { margin: 0, fontSize: 16 },
  tag: {
    backgroundColor: '#f1f5f9',
    color: '#334155',
    padding: '2px 8px',
    borderRadius: 6,
    fontSize: 12,
    fontWeight: 500,
  },
  gameDesc: { margin: '8px 0', color: '#475569', fontSize: 14, lineHeight: 1.45 },
  gameMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: 12,
    color: '#64748b',
    marginTop: 8,
  },
  form: { display: 'flex', flexDirection: 'column', gap: 14 },
  label: { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 500 },
  input: {
    padding: '10px 12px',
    borderRadius: 8,
    border: '1px solid #cbd5e1',
    fontSize: 14,
  },
  primaryBtn: {
    padding: '10px 14px',
    borderRadius: 8,
    border: 'none',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    fontWeight: 600,
    fontSize: 14,
    cursor: 'pointer',
  },
  secondaryBtn: {
    marginTop: 12,
    padding: '8px 14px',
    borderRadius: 8,
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    color: '#1e293b',
    fontWeight: 500,
    cursor: 'pointer',
  },
  quickBox: {
    marginTop: 4,
    paddingTop: 12,
    borderTop: '1px dashed #e2e8f0',
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  quickLabel: { fontSize: 12, color: '#64748b' },
  quickBtns: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  chipBtn: {
    padding: '5px 10px',
    borderRadius: 6,
    border: '1px solid #cbd5e1',
    backgroundColor: '#f8fafc',
    fontSize: 12,
    cursor: 'pointer',
  },
  loggedInBox: {
    backgroundColor: '#f0fdf4',
    border: '1px solid #bbf7d0',
    borderRadius: 10,
    padding: 14,
  },
  success: { margin: '0 0 8px', color: '#15803d', fontWeight: 700, fontSize: 14 },
  infoLine: { margin: '4px 0', fontSize: 14 },
  muted: { color: '#64748b', fontSize: 14 },
  error: { color: '#dc2626', fontSize: 13, margin: 0 },
};