import { useRef, StrictMode, Suspense, lazy, useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Routes, Route, useLocation, Link } from 'react-router-dom'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import {
  MapPin,
  ChevronDown,
  ArrowLeft,
  ArrowRight,
  Search,
  Menu,
  X,
  Compass,
  BookUser,
  Map,
  ArrowUpRight,
} from 'lucide-react'
import '@fontsource/anton/latin.css'
import '@fontsource-variable/dm-sans/index.css'
import '@fontsource-variable/source-serif-4/index.css'
import './style.css'
import { park, sources, photo, art, place, coordinates, parks } from './core'
import { Provider, Cards } from './shared'
const Pages = lazy(() => import('./Pages'))
const nav = [
  [
    'Explore Parks',
    'parks',
    'Interactive Map',
    'parks?view=Map',
    'Poster Collection',
    'parks?view=Posters',
    'Compare Parks',
    'compare',
    'America in Numbers',
    'numbers',
  ],
  ['Interactive Map', 'parks?view=Map'],
  [
    'Field Guide',
    'guide',
    'Seasonal Explorer',
    'seasons',
    'Discover Your Park',
    'discover',
    'Travel Posters',
    'parks?view=Posters',
  ],
  ['Roadbook', 'roadbook'],
]
function Brand() {
  return (
    <Link to="/" className="brand">
      <img src="mark.svg" alt="" />
      FRONTIER
    </Link>
  )
}
function Header() {
  const [open, set] = useState(''),
    [menu, toggle] = useState(false)
  const loc = useLocation()
  const menuButton = useRef<HTMLButtonElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const view = new URLSearchParams(loc.search).get('view')
  useEffect(() => {
    if (menu) navRef.current?.querySelector('a')?.focus({ preventScroll: true })
  }, [menu])
  useEffect(() => {
    set('')
    toggle(false)
    scrollTo(0, 0)
    document.getElementById('main')?.focus({ preventScroll: true })
    const destination = park(loc.pathname.split('/')[2])
    const titles: Record<string, string> = {
      '/': 'America’s National Parks',
      '/parks':
        view === 'Map' ? 'Interactive Map' : view === 'Posters' ? 'Travel Posters' : 'Explore the Parks',
      '/credits': 'Sources & Credits',
      '/discover': 'Discover Your Park',
      '/guide': 'Field Guide',
      '/seasons': 'Seasonal Explorer',
      '/roadbook': 'The Roadbook',
      '/numbers': 'America in Numbers',
      '/compare': 'Compare Parks',
      '/passport': 'My Passport',
    }
    document.title =
      (destination
        ? destination.name +
          (loc.pathname.startsWith('/poster/') ? ' • Travel Poster' : ' National Park')
        : titles[loc.pathname] || 'Page not found') + ' | FRONTIER'
  }, [loc.pathname, view])
  useEffect(() => {
    function close(e: Event) {
      if (!(e.target as Element)?.closest('header')) {
        set('')
        toggle(false)
      }
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [])
  return (
    <header
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) {
          set('')
          toggle(false)
        }
      }}
      onClick={(e) => {
        if ((e.target as Element).closest('a')) {
          toggle(false)
          set('')
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          if (open) {
            navRef.current?.querySelector<HTMLButtonElement>('button[aria-expanded=true]')?.focus()
            set('')
          } else if (menu) {
            toggle(false)
            menuButton.current?.focus()
          }
        }
      }}
    >
      <Brand />
      <nav
        ref={navRef}
        id="mainNav"
        aria-label="Main"
        onClick={(e) => {
          if ((e.target as Element).closest('a')) {
            toggle(false)
            set('')
          }
        }}
        className={menu ? 'on' : ''}
      >
        {nav.map(([title, path, ...rest]) => (
          <div
            key={title}
            onBlur={(e) => {
              if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) set('')
            }}
          >
            <Link to={'/' + path}>{title}</Link>
            {!!rest.length && (
              <>
                <button
                  aria-label={title + ' menu'}
                  aria-expanded={open === title}
                  onClick={() => set(open === title ? '' : title)}
                >
                  <ChevronDown size={15} />
                </button>
                {open === title && (
                  <div className="drop">
                    {rest.map((s, i) =>
                      i % 2 ? null : (
                        <Link key={s} to={'/' + rest[i + 1]}>
                          {s}
                        </Link>
                      ),
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        ))}
      </nav>
      <div className="actions">
        <Link className="search" aria-label="Search parks" to="/parks?search=1">
          <Search />
        </Link>
        <Link aria-label="My Passport" className="pass" to="/passport">
          <BookUser size={19} />
          <span>My Passport</span>
        </Link>
        <button
          ref={menuButton}
          aria-controls="mainNav"
          className="menu"
          aria-label="Navigation"
          aria-expanded={menu}
          onClick={() => toggle(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  )
}
const slides = ['glac', 'yose', 'zion', 'grte', 'grca']
function InsetPhoto({ id, alt }: { id: string; alt: string }) {
  const ref = useRef<HTMLImageElement>(null),
    [ready, set] = useState(false)
  useEffect(() => {
    if (!window.IntersectionObserver) {
      set(true)
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          set(true)
          io.disconnect()
        }
      },
      { rootMargin: '350px' },
    )
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [])
  return (
    <img
      ref={ref}
      alt={alt}
      srcSet={ready ? sources(park(id)) : undefined}
      sizes="(max-width:720px) 100vw, 50vw"
    />
  )
}
function Home() {
  const [index, set] = useState(0),
    p = park(slides[index])
  return (
    <>
      <section
        className="hero"
        style={
          {
            '--accent': ['#ff823d', '#f0b653', '#ff8955', '#ffbc60', '#ffa379'][index],
          } as React.CSSProperties
        }
      >
        <AnimatePresence initial={false}>
          <motion.img
            className="back"
            key={p.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.75,
            }}
            fetchPriority="high"
            alt={p.pics[0].altText}
            srcSet={sources(p)}
            sizes="(max-width: 900px) 1152px, 100vw"
            src={photo(p, true)}
          />
        </AnimatePresence>
        <div className="intro">
          <div className="eyebrow">
            <i /> The National Parks Field Guide
          </div>
          <h1>
            America,
            <br />
            Untamed<span>.</span>
          </h1>
          <p>
            Explore all {parks.length} U.S. national parks. Plan your journey and collect memories along
            the way.
          </p>
          <div className="row">
            <Link className="btn orange" to="/parks">
              Explore the Parks <ArrowRight />
            </Link>
            <Link className="btn outline" to="/discover">
              <Compass />
              Discover Your Park
            </Link>
          </div>
        </div>
        <div className="controls">
          <Link aria-live="polite" className="location" to={'/park/' + p.id}>
            <MapPin size={28} />
            <div>
              {p.name} National Park, {place(p)} <ArrowUpRight size={15} />
              <small>{coordinates(p)}</small>
            </div>
          </Link>
          <div className="slider">
            <button aria-label="Previous landscape" onClick={() => set((index + 4) % 5)}>
              <ArrowLeft />
            </button>
            <strong>0{index + 1}</strong>
            <div className="track">
              {slides.map((s, i) => (
                <button
                  key={s}
                  aria-label={'Show ' + park(s).name}
                  aria-pressed={index === i}
                  onClick={() => set(i)}
                />
              ))}
            </div>
            05
            <button aria-label="Next landscape" onClick={() => set((index + 1) % 5)}>
              <ArrowRight />
            </button>
          </div>
        </div>
      </section>
      <section className="wrap">
        <div className="eyebrow">
          <i />
          Editor’s picks
        </div>
        <div className="between">
          <h2>Into the wild</h2>
          <Link to="/parks">
            All parks <ArrowRight />
          </Link>
        </div>
        <Cards items={['yose', 'yell', 'acad'].map(park)} />
      </section>
      <section className="spread">
        <InsetPhoto id="grte" alt="The Teton Range" />
        <div>
          <div className="eyebrow">The seasonal explorer</div>
          <h2>Follow the seasons</h2>
          <p>
            From the first rush of Sierra snowmelt to the last gold of the Tetons. Find a landscape for
            each month.
          </p>
          <Link className="btn outline" to="/seasons">
            Explore the calendar <ArrowRight />
          </Link>
        </div>
      </section>
      <section className="wrap duo">
        <div>
          <img loading="lazy" className="animal" src="img/spec0.webp" alt="Illustrated American bison" />
          <h3>Life on the range</h3>
          <Link to="/guide">
            Open the field guide <ArrowRight />
          </Link>
        </div>
        <div className="stack">
          <Link to="/parks?view=Posters">
            {['yose', 'zion', 'olym'].map((k) => (
              <img key={k} loading="lazy" src={art(park(k))} alt={park(k).name} />
            ))}
          </Link>
          <h3>Posters from the parks</h3>
          <Link to="/parks?view=Posters">
            Collect the series <ArrowRight />
          </Link>
        </div>
      </section>
      <section className="spread">
        <div>
          <div className="eyebrow">Curated journey • Utah</div>
          <h2>Red rock country</h2>
          <p>
            Trace a line across the Colorado Plateau from Zion’s river corridor to the needles and
            windows of Arches.
          </p>
          <div className="row">
            <Link className="btn outline" to="/roadbook?route=utah">
              <Map />
              Preview journey
            </Link>
            <Link to="/roadbook?route=sierra">Sierra journey →</Link>
          </div>
        </div>
        <InsetPhoto id="arch" alt="Natural sandstone arch" />
      </section>
    </>
  )
}
function App() {
  const home = useLocation().pathname === '/'
  return (
    <Provider>
      <a
        href="#main"
        className="skip"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
      >
        Skip to content
      </a>
      <div className={home ? 'home' : ''}>
        <Header />
        <main id="main" tabIndex={-1}>
          <Suspense fallback={<div className="wrap opening">Opening guide…</div>}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="*" element={<Pages />} />
            </Routes>
          </Suspense>
        </main>
        <footer>
          <Brand />
          <div>
            {[
              'parks',
              'parks?view=Map',
              'parks?view=Posters',
              'discover',
              'guide',
              'seasons',
              'compare',
              'numbers',
              'roadbook',
              'passport',
              'credits',
            ].map((k) => (
              <Link key={k} to={'/' + k}>
                {k.split('=')[1] || k}
              </Link>
            ))}
          </div>
          <small>Independent field guide • Unaffiliated with the National Park Service</small>
        </footer>
      </div>
    </Provider>
  )
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    </HashRouter>
  </StrictMode>,
)
