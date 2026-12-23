import { useEffect, useState, type CSSProperties } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  FileSearch,
  MapPin,
  Pause,
  Phone,
  Play,
  Search,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import { useContent } from '../lib/content-context'
import { useRollingTrack } from '../lib/use-rolling-track'
import RollingShowcase from '../components/RollingShowcase'
import { CompanyCards } from './Companies'
import { companyPath } from '../../shared/seo.mjs'
import type { Article, HomeDirectory, LandingData } from '../lib/types'
import './home.css'

const actions = [
  { icon: Search, title: '피해 업체 검색', description: '업체·플랫폼 정보 조회', to: '/companies' },
  { icon: Wallet, title: '피해 유형 확인', description: '금융사기 대응 분야', to: '/practice' },
  { icon: ShieldCheck, title: '대응 절차 안내', description: '상담 준비와 자료 확인', to: '/guides' },
  { icon: FileSearch, title: '유사 사례 확인', description: '상황별 사례 살펴보기', to: '/cases' },
]

function HeroTitle({ title }: { title: string }) {
  const characters =
    typeof Intl.Segmenter === 'function'
      ? Array.from(new Intl.Segmenter('ko').segment(title), ({ segment }) => segment)
      : Array.from(title)
  const interval = Math.min(65, 1600 / Math.max(characters.length, 1))

  return (
    <h1
      aria-label={title}
      className="home-typed-title"
      style={{ '--type-interval': `${interval}ms` } as CSSProperties}
    >
      {characters.map((character, index) =>
        /\s/.test(character) ? (
          character
        ) : (
          <span
            key={index}
            className="home-typed-letter"
            style={{ animationDelay: `${120 + index * interval}ms` }}
          >
            {character}
          </span>
        ),
      )}
    </h1>
  )
}

function CompanyDirectory({ directory, ready }: { directory?: HomeDirectory; ready: boolean }) {
  const [params] = useSearchParams()
  const { pathname } = useLocation()
  const total = directory?.total ?? 0
  const page = directory?.page ?? 1
  const last = Math.max(1, Math.ceil(total / (directory?.pageSize ?? 16)))
  const numbers = [...new Set([1, page - 1, page, page + 1, last])]
    .filter((n) => n >= 1 && n <= last)
    .sort((a, b) => a - b)
  const pageUrl = (number: number) => {
    const query = new URLSearchParams(params)
    if (number === 1) query.delete('page')
    else query.set('page', String(number))
    return { pathname, search: query.size ? `?${query}` : '', hash: '#case-list' }
  }
  return (
    <section className="home-directory" id="case-list" aria-labelledby="case-list-title">
      <div className="container home-section">
        <div className="home-section-heading" data-reveal>
          <div>
            <h2 id="case-list-title">사건 목록</h2>
            <p>최신 등록순으로 정렬됩니다. 업체명을 선택하면 관련 정보를 확인할 수 있습니다.</p>
          </div>
          <Link to="/companies" className="home-section-link">
            전체 업체 정보 <ArrowRight size={16} />
          </Link>
        </div>
        <div className="home-table-wrap" data-reveal="zoom" aria-busy={!ready}>
          <table className="home-table">
            <thead>
              <tr>
                <th scope="col">NO.</th>
                <th scope="col">사건명 / 피해 업체</th>
                <th scope="col">등록일</th>
              </tr>
            </thead>
            <tbody>
              {!ready ? (
                <tr>
                  <td colSpan={3} className="home-table-empty" role="status">
                    업체 정보를 불러오는 중입니다…
                  </td>
                </tr>
              ) : directory?.items.length ? (
                directory.items.map((item, index) => (
                  <tr key={item.id}>
                    <td>{total - (page - 1) * directory.pageSize - index}</td>
                    <td>
                      <Link to={companyPath(item)}>
                        {item.name}
                        <span className="home-table-type">{item.service}</span>
                        <ChevronRight size={16} />
                      </Link>
                    </td>
                    <td>
                      <time dateTime={item.createdAt}>{item.createdAt.slice(0, 10) || '—'}</time>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="home-table-empty">
                    <Search size={26} strokeWidth={1.5} />
                    <strong>등록된 업체 정보가 없습니다.</strong>
                    <p>찾으시는 정보가 있다면 나란에 문의해 주세요.</p>
                    <Link className="home-section-link" to="/consultation">
                      상담 신청 <ArrowRight size={14} />
                    </Link>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {ready && last > 1 && (
          <nav className="home-pagination" data-reveal aria-label="사건 목록 페이지">
            {page > 1 ? (
              <Link to={pageUrl(page - 1)} aria-label="이전 페이지" rel="prev">
                <ChevronLeft size={18} />
              </Link>
            ) : (
              <span className="disabled">
                <ChevronLeft size={18} />
              </span>
            )}
            {numbers.map((number, i) => (
              <span key={number} className="home-page-number">
                {i > 0 && number - numbers[i - 1] > 1 && <span className="home-page-gap">…</span>}
                <Link to={pageUrl(number)} aria-current={number === page ? 'page' : undefined}>
                  {number}
                </Link>
              </span>
            ))}
            {page < last ? (
              <Link to={pageUrl(page + 1)} aria-label="다음 페이지" rel="next">
                <ChevronRight size={18} />
              </Link>
            ) : (
              <span className="disabled">
                <ChevronRight size={18} />
              </span>
            )}
          </nav>
        )}
      </div>
    </section>
  )
}

function OfficeSection() {
  const { settings } = useContent()
  const [branchSelected, setBranch] = useState(true)
  const hasBranch = Boolean(settings.branchAddress?.trim())
  const branch = branchSelected && hasBranch
  const address = branch ? settings.branchAddress : settings.address
  const mapUrl = `https://map.naver.com/p/search/${encodeURIComponent(address)}`
  return (
    <section className="home-office" id="office">
      <div className="container home-section">
        <div className="home-section-heading" data-reveal>
          <div>
            <h2>나란의 변호사와 상담하세요.</h2>
            <p>본사무소와 분사무소에서 상담을 진행합니다. 방문 전 상담 일정을 확인해 주세요.</p>
          </div>
        </div>
        <div className="office-tabs" data-reveal aria-label="사무소 선택">
          <button type="button" aria-pressed={!branch} onClick={() => setBranch(false)}>
            본사무소
          </button>
          {hasBranch && (
            <button type="button" aria-pressed={branch} onClick={() => setBranch(true)}>
              분사무소
            </button>
          )}
        </div>
        <div className="office-grid" data-reveal-group>
          <div className="office-map">
            <iframe
              title={`${branch ? '분사무소' : '본사무소'} 위치`}
              src={`https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=15&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer"
            />
            <a href={mapUrl} target="_blank" rel="noreferrer">
              네이버 지도로 보기 <ArrowUpRight size={15} />
            </a>
          </div>
          <div className="office-card">
            <div className="office-detail">
              <span className="office-icon">
                <MapPin size={21} />
              </span>
              <div>
                <p>주소</p>
                <strong>{address}</strong>
              </div>
            </div>
            <div className="office-detail">
              <span className="office-icon">
                <Phone size={20} />
              </span>
              <div>
                <p>대표전화</p>
                <a href={`tel:${settings.phone}`}>{settings.phone}</a>
              </div>
            </div>
            <p className="office-hours">{settings.hours}</p>
            <Link className="button" to="/consultation">
              상담 신청하기 <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

function LawyerShowcase({ lawyers }: { lawyers: Article[] }) {
  const { track, paused, setPaused, move } = useRollingTrack(lawyers.length)
  if (!lawyers.length) return null

  return (
    <section className="home-lawyers" id="lawyers" aria-labelledby="home-lawyers-title">
      <div className="container home-section">
        <div className="home-section-heading" data-reveal>
          <div>
            <h2 id="home-lawyers-title">사건을 함께 살피는 변호사</h2>
            <p>법무법인 나란의 변호사가 피해 경위와 필요한 대응을 함께 검토합니다.</p>
          </div>
          <div className="home-lawyer-heading-actions">
            {lawyers.length > 1 && (
              <div className="rolling-controls" aria-label="변호사 카드 이동">
                <button
                  className="icon-button"
                  type="button"
                  aria-label="이전 변호사"
                  onClick={() => move(-1, true)}
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  className="icon-button"
                  type="button"
                  aria-label={paused ? '변호사 자동 재생' : '변호사 자동 재생 정지'}
                  onClick={() => setPaused(!paused)}
                >
                  {paused ? <Play size={17} /> : <Pause size={17} />}
                </button>
                <button
                  className="icon-button"
                  type="button"
                  aria-label="다음 변호사"
                  onClick={() => move(1, true)}
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            )}
            <Link className="home-section-link" to="/lawyers">
              변호사 소개 <ArrowRight size={16} />
            </Link>
          </div>
        </div>
        <div className="home-lawyer-grid" data-reveal ref={track}>
          {lawyers.map((lawyer) => (
            <Link className="home-lawyer" to={`/lawyers/${lawyer.id}`} key={lawyer.id}>
              <div className="home-lawyer-image">
                <img src={lawyer.image} alt={lawyer.title} loading="lazy" />
              </div>
              <div className="home-lawyer-info">
                <div>
                  <h3>{lawyer.title}</h3>
                  <p>{lawyer.excerpt}</p>
                </div>
                <ArrowUpRight size={19} />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

// 홈페이지와 광고 랜딩은 동일한 검색·사건 목록을 사용합니다.
export default function Home({ landing }: { landing?: LandingData | null }) {
  const { articles, settings, rollingCases = [], homeDirectory, path } = useContent()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const page = Math.max(
    1,
    Math.min(
      Math.max(1, Math.ceil((homeDirectory?.total ?? 0) / (homeDirectory?.pageSize ?? 16))),
      Number.parseInt(params.get('page') || '1', 10) || 1,
    ),
  )
  const ready = !!homeDirectory && path === pathname.replace(/(.)\/+$/, '$1') && page === homeDirectory.page
  useEffect(() => {
    if (!ready) window.dispatchEvent(new Event('content-updated'))
  }, [pathname, page, ready])
  const lawyers = articles.filter((article) => article.kind === 'lawyer')
  return (
    <div className="directory-home">
      <section className="search-hero" aria-label="금융사기 피해 정보 검색">
        <div className="container search-hero-inner">
          <p className="search-hero-label" data-reveal>
            NARAN <span /> 금융사기 피해 상담
          </p>
          {landing && (
            <p className="landing-keyword" data-reveal>
              {landing.keyword}
            </p>
          )}
          <HeroTitle key={settings.heroTitle} title={settings.heroTitle} />
          <p className="search-hero-description" data-reveal data-reveal-delay={160}>
            {settings.heroDescription}
          </p>
          <form
            className="home-search"
            data-reveal
            data-reveal-delay={200}
            onSubmit={(event) => {
              event.preventDefault()
              navigate(query.trim() ? `/companies?${new URLSearchParams({ q: query.trim() })}` : '/companies')
            }}
          >
            <div className="home-search-input">
              <Search size={22} strokeWidth={1.8} />
              <input
                type="search"
                aria-label="피해 업체명 또는 사건명 검색"
                placeholder="피해 업체명, 플랫폼명, 피해 유형을 검색하세요"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <button className="button" type="submit">
              검색
            </button>
          </form>
          <p className="home-search-count" data-reveal data-reveal-delay={240}>
            {homeDirectory ? (
              <>
                나란에 등록된 공개 업체 정보 <strong>{homeDirectory.total.toLocaleString('ko-KR')}건</strong>
              </>
            ) : (
              '등록된 업체 정보를 검색해 보세요.'
            )}
          </p>
          <div className="home-actions" data-reveal-group>
            {actions.map(({ icon: Icon, title, description, to }) => (
              <Link to={to} key={to}>
                <Icon size={23} strokeWidth={1.7} />
                <span>
                  <strong>{title}</strong>
                  <small>{description}</small>
                </span>
              </Link>
            ))}
          </div>
          <Link className="home-hero-consult" to="/consultation" data-reveal>
            내 상황 상담하기 <ArrowRight size={16} />
          </Link>
        </div>
      </section>
      {landing && landing.companies.length > 0 && (
        <section className="home-section container landing-results">
          <div className="home-section-heading" data-reveal>
            <div>
              <h2>“{landing.keyword}” 관련 정보</h2>
            </div>
            <Link className="home-section-link" to="/companies">
              업체 정보 전체 보기 <ArrowRight size={16} />
            </Link>
          </div>
          <CompanyCards items={landing.companies} />
        </section>
      )}
      <CompanyDirectory directory={homeDirectory} ready={ready} />
      <RollingShowcase items={rollingCases} />
      <LawyerShowcase lawyers={lawyers} />
      <OfficeSection />
    </div>
  )
}
