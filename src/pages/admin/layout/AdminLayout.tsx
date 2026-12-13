import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import { useTheme } from '../../../context/ThemeContext'
import './AdminLayout.css'

const links = [
  { to: '/admin', label: 'Dashboard', end: true, icon: '▦' },
  { to: '/admin/danh-muc', label: 'Danh mục', icon: '▣' },
  { to: '/admin/san-pham', label: 'Sản phẩm', icon: '☰' },
  { to: '/admin/bai-viet', label: 'Đăng máy', icon: '✎' },
  { to: '/admin/trang', label: 'Trang nội dung', icon: '◫' },
  { to: '/admin/don-hang', label: 'Đơn hàng', icon: '☑' },
  { to: '/admin/giao-dien', label: 'Giao diện', icon: '◈' },
]

export function AdminLayout() {
  const navigate = useNavigate()
  const { user, loading, logout, isAdmin } = useAuth()
  const { theme, setTheme } = useTheme()

  if (loading) return <div className="admin-loading">Đang kiểm tra phiên…</div>
  if (!user) return <Navigate to="/admin/login" replace />
  if (!isAdmin) return <Navigate to="/admin/login" replace />

  const onLogout = () => {
    logout()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <div className="admin-side__brand">
          <span className="admin-side__logo">ATM<span>66</span></span>
          <strong>Admin</strong>
        </div>
        <nav>
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `admin-side__link${isActive ? ' is-active' : ''}`
              }
            >
              <span aria-hidden="true">{l.icon}</span>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <Link className="admin-side__store" to="/">
          ← Về cửa hàng
        </Link>
      </aside>

      <div className="admin-main">
        <header className="admin-top">
          <p className="admin-top__title">Cửa hàng điện thoại ATM66</p>
          <div className="admin-top__right">
            <div className="theme-switch" role="group" aria-label="Chọn giao diện">
              <button
                type="button"
                className={theme === 'dark' ? 'is-active' : ''}
                aria-pressed={theme === 'dark'}
                onClick={() => setTheme('dark')}
              >
                <i className="theme-switch__dot theme-switch__dot--dark" />
                <span className="theme-switch__label">Đen</span>
              </button>
              <button
                type="button"
                className={theme === 'light' ? 'is-active' : ''}
                aria-pressed={theme === 'light'}
                onClick={() => setTheme('light')}
              >
                <i className="theme-switch__dot theme-switch__dot--light" />
                <span className="theme-switch__label">Trắng</span>
              </button>
            </div>
            <span className="admin-top__bell" title="Thông báo demo">
              🔔<span>3</span>
            </span>
            <div className="admin-top__user">
              <span className="admin-top__avatar">QT</span>
              <span>{user.displayName}</span>
            </div>
            <button type="button" className="admin-top__logout" onClick={onLogout}>
              Thoát
            </button>
          </div>
        </header>
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
