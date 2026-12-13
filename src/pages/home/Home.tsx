import { FormEvent, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, formatVnd } from '../../lib/api'
import {
  isContactPrice,
  mapProductRow,
  type Article,
  type Category,
  type Product,
} from '../../lib/types'
import { useAppearance } from '../../context/AppearanceContext'
import { ZaloContactButton } from '../../components/ZaloContactButton'
import { Phone3D } from '../../components/Phone3D'
import './Home.css'

const TICKER = [
  'Đã kiểm định',
  'Pin thật',
  'Giá rõ',
  'Bảo hành 7 ngày',
  'Face ID ổn',
  'Nguồn gốc rõ',
  'Máy cũ chọn kỹ',
]

const BRANDS = [
  { name: 'Apple', mark: '' },
  { name: 'Samsung', mark: 'SAMSUNG' },
  { name: 'Xiaomi', mark: 'mi' },
  { name: 'OPPO', mark: 'OPPO' },
  { name: 'vivo', mark: 'vivo' },
  { name: 'Google', mark: 'G' },
]

const TRUST = [
  {
    title: 'Bảo hành 7 ngày',
    text: 'Đổi máy nếu lỗi phần cứng trong tuần đầu — rõ ràng, không vòng vo.',
    icon: 'shield',
  },
  {
    title: 'Máy đã kiểm định',
    text: 'Pin, Face ID, nguồn gốc được kiểm trước khi lên kệ.',
    icon: 'scan',
  },
  {
    title: 'Giá rõ trên Zalo',
    text: 'Hỏi máy là có giá. Không “để em báo sếp”.',
    icon: 'tag',
  },
  {
    title: 'Sửa uy tín',
    text: 'Điện thoại, iPad, laptop — nhận tại shop 180 Bùi Đình Tuý.',
    icon: 'wrench',
  },
]

const CATEGORY_VISUAL: Record<string, { kicker: string; tone: string }> = {
  moi: { kicker: 'New', tone: 'lime' },
  cu: { kicker: 'Certified', tone: 'blue' },
  'phu-kien': { kicker: 'Gear', tone: 'violet' },
}

function TrustIcon({ name }: { name: string }) {
  if (name === 'scan') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4" y="4" width="16" height="16" rx="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M8 12h8" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    )
  }
  if (name === 'tag') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 12l8-8h8v8l-8 8-8-8z" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="16" cy="8" r="1.4" fill="currentColor" />
      </svg>
    )
  }
  if (name === 'wrench') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M14 7a4 4 0 0 0-5.7 5.4L4 16.7 7.3 20l4.3-4.3A4 4 0 0 0 17 11l-3 1 0-5z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3l8 3v6c0 5-3.4 8.4-8 9.8C7.4 20.4 4 17 4 12V6l8-3z" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M9 12l2 2 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

function ProductShot({
  src,
  alt,
  fallback = 'Không tải được ảnh máy',
}: {
  src?: string
  alt: string
  fallback?: string
}) {
  const [broken, setBroken] = useState(false)
  if (!src || broken) {
    return (
      <div className="store-shot-fallback" role="img" aria-label={fallback}>
        <span>{fallback}</span>
      </div>
    )
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setBroken(true)} />
}

export function Home() {
  const { appearance } = useAppearance()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [articles, setArticles] = useState<Article[]>([])
  const [loadError, setLoadError] = useState('')
  const [newsEmail, setNewsEmail] = useState('')
  const [newsDone, setNewsDone] = useState(false)
  const [brandFilter, setBrandFilter] = useState('all')

  useEffect(() => {
    document.body.classList.add('home-premium')
    return () => document.body.classList.remove('home-premium')
  }, [])

  useEffect(() => {
    let cancelled = false
    Promise.all([
      api<{ products: Record<string, unknown>[] }>('/api/products'),
      api<{ categories: Category[] }>('/api/categories'),
      api<{ articles: Article[] }>('/api/articles'),
    ])
      .then(([p, c, a]) => {
        if (cancelled) return
        setProducts((p.products || []).map(mapProductRow))
        setCategories(c.categories || [])
        setArticles(a.articles || [])
        setLoadError('')
      })
      .catch(() => {
        if (cancelled) return
        setProducts([])
        setCategories([])
        setArticles([])
        setLoadError('Không tải được máy lúc này — liên hệ Zalo để hỏi máy đang có.')
      })
    return () => {
      cancelled = true
    }
  }, [])

  const featured = useMemo(() => {
    return (
      products.find((p) => p.id === appearance.featuredProductId) ||
      products.find((p) => p.id === 'iphone-13-pro-campaign') ||
      products.find((p) => p.hotMonth) ||
      products[0] ||
      null
    )
  }, [products, appearance.featuredProductId])

  const brandLineup = useMemo(
    () =>
      BRANDS.map((b) => {
        const match = products.find((p) =>
          p.brand.toLowerCase().includes(b.name.toLowerCase()),
        )
        return { ...b, image: match?.image }
      }),
    [products],
  )

  const visibleDeals = useMemo(() => {
    const src =
      brandFilter === 'all'
        ? products.filter((p) => p.hotMonth)
        : products.filter((p) =>
            p.brand.toLowerCase().includes(brandFilter.toLowerCase()),
          )
    return src.slice(0, 6)
  }, [products, brandFilter])

  const phones = useMemo(
    () => products.filter((p) => p.category !== 'phu-kien').slice(0, 6),
    [products],
  )
  const accessories = useMemo(
    () => products.filter((p) => p.category === 'phu-kien').slice(0, 3),
    [products],
  )
  const latestNews = articles.slice(0, 3)

  const onNewsletter = (e: FormEvent) => {
    e.preventDefault()
    if (!newsEmail.trim()) return
    setNewsDone(true)
  }

  return (
    <div className="store">
      <section className="store-hero" aria-label="Cửa hàng điện thoại ATM66">
        <div className="store-hero__glow" aria-hidden="true" />
        <div className="container store-hero__grid">
          <div className="store-hero__copy">
            <p className="store-kicker fade-up">{appearance.shopName}</p>
            <h1 className="fade-up fade-up-delay-1">
              {appearance.heroHeadline.split('\n').map((line, i, arr) => (
                <span key={i}>
                  {i === arr.length - 1 ? <em>{line}</em> : line}
                  {i < arr.length - 1 && <br />}
                </span>
              ))}
            </h1>
            <p className="store-hero__support fade-up fade-up-delay-2">
              {appearance.heroSupport ||
                (featured
                  ? isContactPrice(featured)
                    ? `${featured.name} — flagship đang mở bán, liên hệ Zalo.`
                    : `${featured.name} — ${formatVnd(featured.price)}`
                  : appearance.slogan)}
            </p>
            <div className="store-hero__cta fade-up fade-up-delay-3">
              <Link to="/san-pham?hot=1" className="btn btn-accent">
                Xem máy hot
              </Link>
              <Link to="/sua-may" className="btn btn-ghost store-btn-ghost">
                Sửa máy / Zalo
              </Link>
            </div>
            <ul className="store-hero__stats fade-up fade-up-delay-3">
              <li>
                <strong>Zin</strong>
                <span>Máy chọn kỹ</span>
              </li>
              <li>
                <strong>7 ngày</strong>
                <span>Bảo hành</span>
              </li>
              <li>
                <strong>Zalo</strong>
                <span>{appearance.contactName || 'Cô Long'}</span>
              </li>
            </ul>
          </div>
          <div className="store-hero__stage fade-up fade-up-delay-2">
            <Phone3D image={featured?.image} name={featured?.name} />
            {featured && (
              <div className="store-hero__chip">
                <span>Flagship</span>
                <strong>{featured.name}</strong>
                <em>{isContactPrice(featured) ? 'Liên hệ Zalo' : formatVnd(featured.price)}</em>
                <Link to={`/san-pham/${featured.id}`}>Xem máy →</Link>
              </div>
            )}
          </div>
        </div>
        <a href="#brands" className="store-hero__scroll">
          Kéo xuống
        </a>
      </section>

      <div className="store-ticker" aria-hidden="true">
        <div className="store-ticker__track">
          {[...TICKER, ...TICKER].map((t, i) => (
            <span key={`${t}-${i}`}>
              {t}
              <i>·</i>
            </span>
          ))}
        </div>
      </div>

      <section id="brands" className="store-section store-lineup-wrap">
        <div className="container">
          <div className="store-head store-head--center">
            <p className="store-kicker">Thương hiệu</p>
            <h2>Các hãng điện thoại tại ATM66</h2>
            <p>Chọn hãng như chọn dòng xe — Apple, Samsung, Xiaomi và các máy đang có tại quầy.</p>
            <div className="store-lineup__ctas">
              <Link to="/san-pham" className="btn btn-ghost store-btn-ghost">
                Xem tất cả máy
              </Link>
              <Link to="/san-pham?hot=1" className="btn btn-ghost store-btn-ghost">
                Máy hot tháng
              </Link>
            </div>
          </div>
          <div className="store-lineup">
            {brandLineup.map((b) => (
              <Link
                key={b.name}
                to={`/san-pham?q=${encodeURIComponent(b.name)}`}
                className="store-lineup__card"
              >
                <h3>{b.name}</h3>
                <div className="store-lineup__shot">
                  <ProductShot src={b.image} alt={b.name} fallback={`Ảnh ${b.name}`} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="store-section" id="danh-muc">
        <div className="container">
          <div className="store-head store-head--center">
            <h2>Chọn theo nhu cầu</h2>
            <p>Máy mới, máy Zin đã kiểm, phụ kiện — cùng một quầy, cùng cô Long.</p>
          </div>
          <div className="store-cats">
            {(categories.length
              ? categories
              : [
                  { id: 'moi', name: 'Điện thoại mới', description: '' },
                  { id: 'cu', name: 'Điện thoại cũ', description: '' },
                  { id: 'phu-kien', name: 'Phụ kiện', description: '' },
                ]
            ).map((c) => {
              const vis = CATEGORY_VISUAL[c.id] || { kicker: 'Shop', tone: 'lime' }
              return (
                <Link
                  key={c.id}
                  to={`/san-pham?category=${encodeURIComponent(c.id)}`}
                  className={`store-cat store-cat--${vis.tone}`}
                >
                  <span>{vis.kicker}</span>
                  <h3>{c.name}</h3>
                  <p>{c.description || 'Xem máy đang có tại ATM66.'}</p>
                </Link>
              )
            })}
            <Link to="/sua-may" className="store-cat store-cat--gold">
              <span>Service</span>
              <h3>Sửa máy</h3>
              <p>Điện thoại, iPad, laptop — nhận tại shop, chat Zalo.</p>
            </Link>
          </div>
        </div>
      </section>

      <section id="gallery" className="store-section store-deals">
        <div className="container">
          <div className="store-head">
            <p className="store-kicker">Ưu đãi</p>
            <h2>Máy hot tháng</h2>
            <p>Chọn Apple, Samsung hay Xiaomi ở cột trái để xem máy đang mở bán.</p>
          </div>
          <div className="store-browse">
            <aside className="store-browse__filters" aria-label="Bộ lọc hãng">
              <p>Hãng điện thoại</p>
              <button
                type="button"
                className={brandFilter === 'all' ? 'is-active' : ''}
                onClick={() => setBrandFilter('all')}
              >
                Tất cả
              </button>
              {BRANDS.map((b) => (
                <button
                  key={b.name}
                  type="button"
                  className={brandFilter === b.name ? 'is-active' : ''}
                  onClick={() => setBrandFilter(b.name)}
                >
                  {b.name}
                </button>
              ))}
              <p>Nhu cầu</p>
              <Link to="/san-pham?category=moi">Điện thoại mới</Link>
              <Link to="/san-pham?category=cu">Điện thoại cũ</Link>
              <Link to="/san-pham?category=phu-kien">Phụ kiện</Link>
              <Link to="/sua-may">Sửa máy</Link>
            </aside>
            <div>
              <div className="store-showcase">
                {visibleDeals.map((p) => (
                  <article key={p.id} className="store-tile">
                    <Link to={`/san-pham/${p.id}`} className="store-tile__media">
                      <ProductShot src={p.image} alt={p.name} />
                      {p.hotMonth && <span>Hot</span>}
                    </Link>
                    <h3>{p.name}</h3>
                    <p>{isContactPrice(p) ? 'Liên hệ' : formatVnd(p.price)}</p>
                    <ZaloContactButton productName={p.name} className="btn btn-ghost store-btn-ghost">
                      Liên hệ Zalo
                    </ZaloContactButton>
                  </article>
                ))}
              </div>
              {visibleDeals.length === 0 && (
                <p className="store-empty">
                  {loadError || 'Chưa có máy cho hãng này — chọn hãng khác hoặc chat Zalo.'}
                </p>
              )}
              <p className="store-showcase__more">
                <Link
                  to={
                    brandFilter === 'all'
                      ? '/san-pham?hot=1'
                      : `/san-pham?q=${encodeURIComponent(brandFilter)}`
                  }
                  className="store-more"
                >
                  Xem tất cả máy {brandFilter === 'all' ? 'hot' : brandFilter} →
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      {featured && (
        <section className="store-flagship" aria-label="Máy nổi bật">
          <div className="container store-flagship__panel">
            <div className="store-flagship__copy">
              <p className="store-kicker">Flagship</p>
              <h2>{featured.name}</h2>
              <p>
                {featured.description ||
                  'Máy trưng bày kiểu cửa hàng cao cấp — hỏi Zalo để giữ máy, xem máy thật tại 180 Bùi Đình Tuý.'}
              </p>
              <dl>
                {featured.storage && (
                  <>
                    <dt>Bộ nhớ</dt>
                    <dd>{featured.storage}</dd>
                  </>
                )}
                {featured.color && (
                  <>
                    <dt>Màu</dt>
                    <dd>{featured.color}</dd>
                  </>
                )}
                {featured.condition && (
                  <>
                    <dt>Tình trạng</dt>
                    <dd>{featured.condition}</dd>
                  </>
                )}
                <dt>Giá</dt>
                <dd>{isContactPrice(featured) ? 'Liên hệ Zalo' : formatVnd(featured.price)}</dd>
              </dl>
              <div className="store-flagship__cta">
                <Link to={`/san-pham/${featured.id}`} className="btn btn-accent">
                  Xem chi tiết
                </Link>
                <ZaloContactButton productName={featured.name}>Liên hệ máy này</ZaloContactButton>
              </div>
            </div>
            <Link to={`/san-pham/${featured.id}`} className="store-flagship__shot">
              <ProductShot src={featured.image} alt={featured.name} />
            </Link>
          </div>
        </section>
      )}

      <section className="store-section" id="dien-thoai">
        <div className="container">
          <div className="store-head store-head--center">
            <p className="store-kicker">Merchandising</p>
            <h2>Điện thoại nổi bật</h2>
            <p>Lướt như gian hàng Apple Store — chạm vào máy để xem chi tiết.</p>
            <Link to="/san-pham" className="store-more">
              Catalogue →
            </Link>
          </div>
          <div className="store-grid">
            {phones.map((p) => (
              <article key={p.id} className="store-card">
                <Link to={`/san-pham/${p.id}`} className="store-card__media">
                  <ProductShot src={p.image} alt={p.name} />
                </Link>
                <p className="store-card__brand">{p.brand}</p>
                <Link to={`/san-pham/${p.id}`}>
                  <h3>{p.name}</h3>
                </Link>
                <div className="store-card__price">
                  {isContactPrice(p) ? <strong>Liên hệ</strong> : <strong>{formatVnd(p.price)}</strong>}
                  {p.originalPrice && !isContactPrice(p) && <s>{formatVnd(p.originalPrice)}</s>}
                </div>
                <div className="store-card__actions">
                  <Link to={`/san-pham/${p.id}`} className="btn btn-ghost store-btn-ghost">
                    Chi tiết
                  </Link>
                  <ZaloContactButton productName={p.name}>Zalo</ZaloContactButton>
                </div>
              </article>
            ))}
          </div>
          {phones.length === 0 && (
            <p className="store-empty">{loadError || 'Chưa có điện thoại trên kệ.'}</p>
          )}
        </div>
      </section>

      {accessories.length > 0 && (
        <section className="store-section store-acc" id="phu-kien">
          <div className="container">
            <div className="store-head store-head--center">
              <p className="store-kicker">Accessories</p>
              <h2>Phụ kiện đi kèm</h2>
              <p>Ốp, sạc, tai nghe — lấy cùng lúc với máy.</p>
              <Link to="/san-pham?category=phu-kien" className="store-more">
                Tất cả phụ kiện →
              </Link>
            </div>
            <div className="store-grid store-grid--4">
              {accessories.map((p) => (
                <article key={p.id} className="store-card store-card--compact">
                  <Link to={`/san-pham/${p.id}`} className="store-card__media">
                    <ProductShot src={p.image} alt={p.name} />
                  </Link>
                  <h3>{p.name}</h3>
                  <p>{isContactPrice(p) ? 'Liên hệ' : formatVnd(p.price)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="store-section" id="bao-tin">
        <div className="container">
          <div className="store-head store-head--center">
            <p className="store-kicker">Trust</p>
            <h2>Mua máy cũ cũng phải thấy yên</h2>
          </div>
          <div className="store-trust">
            {TRUST.map((item) => (
              <article key={item.title} className="store-trust__card">
                <span className="store-trust__icon">
                  <TrustIcon name={item.icon} />
                </span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
          <div className="store-trust__links">
            <Link to="/bao-hanh" className="btn btn-ghost store-btn-ghost">
              Chính sách bảo hành
            </Link>
            <Link to="/quy-trinh-thu-mua" className="btn btn-primary">
              Quy trình thu mua
            </Link>
          </div>
        </div>
      </section>

      {latestNews.length > 0 && (
        <section className="store-section store-news">
          <div className="container">
            <div className="store-head store-head--center">
              <p className="store-kicker">Arrivals</p>
              <h2>Máy mới về</h2>
              <Link to="/may-moi" className="store-more">
                Tất cả bài →
              </Link>
            </div>
            <div className="store-news__grid">
              {latestNews.map((a) => (
                <Link key={a.id} to={`/may-moi/${a.slug}`} className="store-news__card">
                  {a.cover && <img src={a.cover} alt="" loading="lazy" />}
                  <div>
                    <h3>{a.title}</h3>
                    <p>{a.excerpt}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="store-life">
        <div className="store-life__media" aria-hidden="true">
          <img
            src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1600&q=80"
            alt=""
          />
        </div>
        <div className="store-life__copy">
          <p className="store-kicker">ATM66</p>
          <h2>Ghé 180 Bùi Đình Tuý — xem máy thật, hỏi giá thật.</h2>
          <p>
            Thu mua máy cũ giá cao · bán máy zin · sửa chữa uy tín (điện thoại, iPad, laptop).
            Nhắn Zalo {appearance.contactName || 'cô Long'} hoặc ghé shop.
          </p>
          <div className="store-life__actions">
            <Link to="/gioi-thieu" className="btn btn-accent">
              Giới thiệu
            </Link>
            <Link to="/sua-may" className="btn btn-ghost store-btn-ghost">
              Chat Zalo
            </Link>
          </div>
        </div>
      </section>

      <section className="store-newslet" id="newsletter">
        <div className="container store-newslet__panel">
          <div>
            <p className="store-kicker">Newsletter</p>
            <h2>Máy hot về là báo ngay</h2>
            <p>Để lại email — shop nhắc deal và máy mới về. Hoặc nhắn thẳng Zalo cho nhanh.</p>
          </div>
          {newsDone ? (
            <p className="store-newslet__ok" role="status">
              Cảm ơn. Nhắn Zalo {appearance.contactName || 'cô Long'} để nhận deal sớm hơn inbox.
            </p>
          ) : (
            <form className="store-newslet__form" onSubmit={onNewsletter}>
              <label className="sr-only" htmlFor="store-email">
                Email
              </label>
              <input
                id="store-email"
                type="email"
                required
                placeholder="email@ví dụ.com"
                value={newsEmail}
                onChange={(e) => setNewsEmail(e.target.value)}
              />
              <button type="submit" className="btn btn-accent">
                Nhận tin
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  )
}
