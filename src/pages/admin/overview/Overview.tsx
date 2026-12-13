import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, formatVnd } from '../../../lib/api'
import './Overview.css'

type Stats = {
  ordersToday: number
  revenue: number
  skuCount: number
  inventoryValue: number
  lowStock: Array<{ id: string; name: string; stock: number }>
  recentOrders: Array<{
    id: string
    customer: string
    total: number
    status: string
    items: number
  }>
  popular: Array<{
    id: string
    name: string
    brand?: string
    price: number
    image: string
  }>
  salesByCategory: Array<{ category: string; skus: number; units: number }>
  byBrand?: Array<{ brand: string; skus: number; units: number }>
}

const categoryLabel: Record<string, string> = {
  moi: 'Máy mới',
  cu: 'Máy cũ',
  'phu-kien': 'Phụ kiện',
}

const BRANDS = ['Apple', 'Samsung', 'Xiaomi', 'OPPO', 'vivo', 'Google']

export function AdminOverview() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api<Stats>('/api/admin/stats')
      .then(setStats)
      .catch((e) => setError(e instanceof Error ? e.message : 'Lỗi tải'))
  }, [])

  const lineup = useMemo(() => {
    if (!stats) return []
    const counts = new Map(
      (stats.byBrand || []).map((b) => [b.brand.toLowerCase(), b]),
    )
    return BRANDS.map((name) => {
      const row = [...counts.entries()].find(([k]) => k.includes(name.toLowerCase()))
      const shot = stats.popular.find((p) =>
        (p.brand || p.name).toLowerCase().includes(name.toLowerCase()),
      )
      return {
        name,
        skus: row?.[1].skus || 0,
        image: shot?.image,
      }
    })
  }, [stats])

  if (error) return <p className="admin-error">{error}</p>
  if (!stats) return <p className="admin-muted">Đang tải dashboard…</p>

  const maxUnits = Math.max(...stats.salesByCategory.map((c) => c.units), 1)

  return (
    <div className="admin-overview">
      <header className="dash-hero">
        <div>
          <p className="dash-kicker">ATM66 Admin</p>
          <h1>Tổng quan cửa hàng</h1>
          <p>Theo dõi máy theo hãng, tồn kho và đơn — cùng hệ thống hình với trang chủ.</p>
        </div>
        <div className="dash-hero__actions">
          <Link to="/admin/san-pham" className="btn btn-accent">
            Quản lý sản phẩm
          </Link>
          <Link to="/" className="btn btn-ghost">
            Xem cửa hàng
          </Link>
        </div>
      </header>

      <div className="admin-kpi-row">
        <article className="admin-kpi">
          <span>Doanh thu đơn</span>
          <strong>{formatVnd(stats.revenue)}</strong>
          <small>Tổng đơn trong DB</small>
        </article>
        <article className="admin-kpi">
          <span>Đơn hàng</span>
          <strong>{stats.ordersToday}</strong>
          <small>Đang theo dõi</small>
        </article>
        <article className="admin-kpi">
          <span>SKU đang bán</span>
          <strong>{stats.skuCount}</strong>
          <small>Từ SQLite local</small>
        </article>
        <article className="admin-kpi">
          <span>Giá trị tồn</span>
          <strong>{formatVnd(stats.inventoryValue)}</strong>
          <small>Ước tính giá × tồn</small>
        </article>
      </div>

      <section className="admin-panel">
        <div className="admin-panel__head">
          <h2>Hãng điện thoại tại quầy</h2>
          <Link to="/admin/san-pham" className="dash-more">
            Sản phẩm →
          </Link>
        </div>
        <div className="dash-lineup">
          {lineup.map((b) => (
            <Link
              key={b.name}
              to="/admin/san-pham"
              className="dash-lineup__card"
              title={`Quản lý máy ${b.name}`}
            >
              <h3>{b.name}</h3>
              <div className="dash-lineup__shot">
                {b.image ? (
                  <img src={b.image} alt="" />
                ) : (
                  <span>Chưa có ảnh</span>
                )}
              </div>
              <em>{b.skus} SKU</em>
            </Link>
          ))}
        </div>
      </section>

      <div className="admin-panel-row">
        <section className="admin-panel admin-panel--wide">
          <div className="admin-panel__head">
            <h2>Máy nổi bật trên trang chủ</h2>
          </div>
          <div className="dash-popular">
            {stats.popular.map((p) => (
              <Link key={p.id} to="/admin/san-pham" className="dash-popular__card">
                <div className="dash-popular__media">
                  {p.image ? <img src={p.image} alt="" /> : <span>Chưa có ảnh</span>}
                </div>
                <strong>{p.name}</strong>
                <span>{formatVnd(p.price)}</span>
              </Link>
            ))}
            {stats.popular.length === 0 && (
              <p className="admin-muted">Chưa gắn máy hot / phổ biến.</p>
            )}
          </div>
        </section>
      </div>

      <div className="admin-panel-row">
        <section className="admin-panel admin-panel--wide">
          <div className="admin-panel__head">
            <h2>Trang nội dung</h2>
          </div>
          <div className="admin-page-shortcuts">
            <Link to="/admin/giao-dien" className="admin-page-shortcut">
              <strong>Home / Giao diện</strong>
              <span>Slogan, hero, SĐT, địa chỉ, map</span>
            </Link>
            <Link to="/admin/san-pham" className="admin-page-shortcut">
              <strong>Sản phẩm</strong>
              <span>/san-pham — danh sách + chi tiết</span>
            </Link>
            <Link to="/admin/bai-viet" className="admin-page-shortcut">
              <strong>Đăng máy</strong>
              <span>/may-moi — gắn danh mục + sản phẩm</span>
            </Link>
            <Link to="/admin/trang" className="admin-page-shortcut">
              <strong>Sửa máy</strong>
              <span>/sua-may — nội dung + QR</span>
            </Link>
            <Link to="/admin/trang" className="admin-page-shortcut">
              <strong>Khuyến mãi</strong>
              <span>/khuyen-mai — banner + máy giảm</span>
            </Link>
            <Link to="/admin/trang" className="admin-page-shortcut">
              <strong>Quy trình thu mua</strong>
              <span>/quy-trinh-thu-mua</span>
            </Link>
            <Link to="/admin/trang" className="admin-page-shortcut">
              <strong>Bảo hành</strong>
              <span>/bao-hanh</span>
            </Link>
            <Link to="/admin/trang" className="admin-page-shortcut">
              <strong>Giới thiệu</strong>
              <span>/gioi-thieu + map</span>
            </Link>
            <Link to="/admin/trang" className="admin-page-shortcut">
              <strong>Liên hệ</strong>
              <span>/lien-he — chữ + QR</span>
            </Link>
          </div>
        </section>
      </div>

      <div className="admin-panel-row">
        <section className="admin-panel admin-panel--wide">
          <div className="admin-panel__head">
            <h2>Tồn theo danh mục</h2>
          </div>
          <div className="admin-bars">
            {stats.salesByCategory.map((c) => (
              <div key={c.category} className="admin-bars__col">
                <div
                  className="admin-bars__fill"
                  style={{ height: `${(c.units / maxUnits) * 100}%` }}
                  title={`${c.units} sp`}
                />
                <span>{categoryLabel[c.category] || c.category}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel__head">
            <h2>Tồn thấp</h2>
          </div>
          <ol className="admin-rank">
            {stats.lowStock.map((p, idx) => (
              <li key={p.id}>
                <span className={idx < 3 ? 'is-top' : ''}>{idx + 1}</span>
                <em>{p.name}</em>
                <strong>{p.stock}</strong>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <div className="admin-panel-row">
        <section className="admin-panel admin-panel--wide">
          <div className="admin-panel__head">
            <h2>Đơn gần đây</h2>
            <Link to="/admin/don-hang" className="dash-more">
              Tất cả đơn →
            </Link>
          </div>
          <div className="admin-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Mã</th>
                  <th>Khách</th>
                  <th>SP</th>
                  <th>Tổng</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((o) => (
                  <tr key={o.id}>
                    <td>{o.id}</td>
                    <td>{o.customer}</td>
                    <td>{o.items}</td>
                    <td>{formatVnd(o.total)}</td>
                    <td>
                      <span className="admin-status">{o.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  )
}
