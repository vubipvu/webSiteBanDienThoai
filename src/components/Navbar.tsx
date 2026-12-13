import { useEffect, useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { useAppearance } from '../context/AppearanceContext'
import { useTheme } from '../context/ThemeContext'
import { api } from '../lib/api'
import './Navbar.css'

type NavPage = { slug: string; nav_label: string }

const fallbackLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/san-pham', label: 'Sản phẩm' },
  { to: '/may-moi', label: 'Máy mới về' },
  { to: '/sua-may', label: 'Sửa máy' },
  { to: '/khuyen-mai', label: 'Khuyến mãi' },
  { to: '/quy-trinh-thu-mua', label: 'Quy trình thu mua' },
  { to: '/bao-hanh', label: 'Bảo hành' },
  { to: '/gioi-thieu', label: 'Giới thiệu' },
  { to: '/lien-he', label: 'Liên hệ' },
]

export function Navbar() {
  const { appearance } = useAppearance()
  const { theme, setTheme } = useTheme()
  const location = useLocation()
  const [links, setLinks] = useState(fallbackLinks)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    api<{ pages: NavPage[] }>('/api/pages')
      .then((d) => {
        const bySlug = new Map(d.pages.map((p) => [p.slug, p.nav_label]))
        setLinks([
          { to: '/', label: 'Home', end: true },
          { to: '/san-pham', label: 'Sản phẩm' },
          { to: '/may-moi', label: 'Máy mới về' },
          { to: '/sua-may', label: 'Sửa máy' },
          { to: '/khuyen-mai', label: 'Khuyến mãi' },
          {
            to: '/quy-trinh-thu-mua',
            label: bySlug.get('quy-trinh-thu-mua') || 'Quy trình thu mua',
          },
          { to: '/bao-hanh', label: 'Bảo hành' },
          {
            to: '/gioi-thieu',
            label: bySlug.get('gioi-thieu') || 'Giới thiệu',
          },
          { to: '/lien-he', label: 'Liên hệ' },
        ])
      })
      .catch(() => setLinks(fallbackLinks))
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  return (
    <header className="nav">
      <div className="nav__inner container">
        <Link to="/" className="nav__brand" aria-label={`${appearance.shopName} trang chủ`}>
          {appearance.logoUrl ? (
            <img src={appearance.logoUrl} alt={appearance.shopName} className="nav__logo-img" />
          ) : (
            <>
              <span className="nav__mark">ATM</span>
              <span className="nav__mark-num">66</span>
            </>
          )}
        </Link>

        <nav
          id="site-nav"
          className={`nav__links${open ? ' is-open' : ''}`}
          aria-label="Điều hướng chính"
        >
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `nav__link${isActive ? ' is-active' : ''}`}
            >
              {link.label}
            </NavLink>
          ))}
          <Link to="/sua-may" className="nav__link nav__link--zalo-mobile">
            Chat Zalo
          </Link>
        </nav>

        <div className="nav__actions">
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
          <Link to="/sua-may" className="nav__cta nav__cta--zalo">
            Zalo
          </Link>
          <button
            type="button"
            className={`nav__burger${open ? ' is-open' : ''}`}
            aria-expanded={open}
            aria-controls="site-nav"
            aria-label={open ? 'Đóng menu' : 'Mở menu'}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  )
}
