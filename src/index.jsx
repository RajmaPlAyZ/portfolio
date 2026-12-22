import { render } from 'solid-js/web'
import { createSignal, createEffect, For, Show, onCleanup, onMount } from 'solid-js'
import { animate, stagger } from 'animejs'
import House from 'lucide-solid/icons/house'
import FolderOpen from 'lucide-solid/icons/folder-open'
import UserRound from 'lucide-solid/icons/user-round'
import Layers from 'lucide-solid/icons/layers'
import Users from 'lucide-solid/icons/users-round'
import Palette from 'lucide-solid/icons/palette'
import Check from 'lucide-solid/icons/check'
import X from 'lucide-solid/icons/x'
import Mail from 'lucide-solid/icons/mail'
import Sun from 'lucide-solid/icons/sun'
import Moon from 'lucide-solid/icons/moon'
import ArrowUpRight from 'lucide-solid/icons/arrow-up-right'
import Github from 'lucide-solid/icons/github'
import Linkedin from 'lucide-solid/icons/linkedin'
import Globe2 from 'lucide-solid/icons/globe-2'
import ChevronLeft from 'lucide-solid/icons/chevron-left'
import ChevronRight from 'lucide-solid/icons/chevron-right'
import Play from 'lucide-solid/icons/play'
import Pause from 'lucide-solid/icons/pause'
import SkipBack from 'lucide-solid/icons/skip-back'
import SkipForward from 'lucide-solid/icons/skip-forward'
import Box from 'lucide-solid/icons/box'
import AudioLines from 'lucide-solid/icons/audio-lines'
import Activity from 'lucide-solid/icons/activity'
import OctagonPause from 'lucide-solid/icons/octagon-pause'
import '@fontsource-variable/space-grotesk'
import '@fontsource/anton/latin-400.css'
import './style.css'
import './pages.css'
import './layout.css'
import { email, github, linkedin, projects } from './content'
import Pages from './Pages'
import Sculpture from './Sculpture'

const routes = [
  ['home', 'Home', House],
  ['projects', 'Projects', FolderOpen],
  ['about', 'About me', UserRound],
  ['stack', 'Tech stack', Layers],
  ['community', 'Code Brawlers', Users],
  ['contact', 'Contact', Mail],
]
const socials = [
  [github, 'GitHub', Github],
  [linkedin, 'LinkedIn', Linkedin],
  ['mailto:' + email, 'Email Aryan', Mail],
]
const sounds = ['./loop0.mp3', './loop1.mp3', './loop2.mp3']
const tracks = [
  ['Night Shift', 'Lo-fi beats'],
  ['Afterglow', 'Ambient'],
  ['First Light', 'Chillhop'],
]
const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
const [playing, setPlaying] = createSignal(false)
let audio
const [motion, setMotion] = createSignal(!preference.matches)
function theme(value) {
  try {
    if (value !== undefined) localStorage.setItem('theme', value ? 'night' : 'day')
    return localStorage.getItem('theme') === 'night'
  } catch {
    return false
  }
}
const [dark, setDark] = createSignal(theme())
const route = () => location.hash.slice(1).split('/')
const readPage = () => routes.find((r) => r[0] === route()[0])?.[0] || 'home'
const readProject = () =>
  Math.max(
    0,
    projects.findIndex((p) => p.slug === route()[1]),
  )
const [page, setPage] = createSignal(readPage())
const [index, setIndex] = createSignal(readProject())
const current = () => projects[index()]
const projectUrl = (p) => '#projects/' + p.slug
const wrap = (i, count) => (i + count) % count

const colors = ['Tangerine', 'Lagoon', 'Sky', 'Orchid', 'Rose', 'Lemon']
function initialColor() {
  try {
    return colors.find((c) => c === localStorage.getItem('accent')) || colors[0]
  } catch {
    return colors[0]
  }
}
const [accent, setAccent] = createSignal(initialColor())
function ColorPicker() {
  let dialog
  function choose(color) {
    setAccent(color)
    try {
      localStorage.setItem('accent', color)
    } catch {
      /* Memory only in restricted browsers. */
    }
  }
  return (
    <>
      <button
        aria-label="Color theme"
        data-label="Color theme"
        aria-haspopup="dialog"
        class="theme-trigger"
        onClick={() => dialog.showModal()}
      >
        <Palette />
      </button>
      <dialog
        class="picker"
        ref={dialog}
        aria-labelledby="palette-title"
        onClick={(e) => {
          if (e.target === dialog) dialog.close()
        }}
      >
        <div class="picker-body">
          <div class="picker-title">
            <h2 id="palette-title">Color theme</h2>
            <button aria-label="Close color theme" onClick={() => dialog.close()}>
              <X />
            </button>
          </div>
          <div class="colors">
            <For each={colors}>
              {(color) => (
                <button aria-pressed={accent() === color} onClick={() => choose(color)}>
                  <span data-swatch={color}>{accent() === color && <Check size={18} />}</span>
                  {color}
                </button>
              )}
            </For>
          </div>
        </div>
      </dialog>
    </>
  )
}
const mobileNames = {
  home: 'Home',
  projects: 'Work',
  about: 'About',
  stack: 'Stack',
  community: 'Club',
  contact: 'Contact',
}
function Rail() {
  return (
    <header class="rail">
      <a href="#home" class="logo" aria-label="Aryan Kaul home">
        <img src="./mark.svg" width="45" height="33" alt="" />
      </a>
      <nav aria-label="Portfolio">
        <For each={routes}>
          {([key, label, Icon]) => (
            <a
              href={'#' + key}
              aria-label={label}
              aria-current={page() === key ? 'page' : undefined}
              data-label={label}
            >
              <Icon />
              <span aria-hidden="true">{mobileNames[key]}</span>
            </a>
          )}
        </For>
      </nav>
      <div class="settings">
        <Show when={playing() && page() !== 'home'}>
          <button aria-label="Pause music" data-label="Pause music" onClick={() => audio.pause()}>
            <AudioLines />
          </button>
        </Show>
        <button
          aria-label={motion() ? 'Pause motion' : 'Enable motion'}
          data-label={motion() ? 'Pause motion' : 'Enable motion'}
          onClick={() => setMotion(!motion())}
        >
          {motion() ? <Activity /> : <OctagonPause />}
        </button>
        <ColorPicker />
        <button
          aria-label="Dark mode"
          aria-pressed={dark()}
          data-label={dark() ? 'Light mode' : 'Dark mode'}
          onClick={() => {
            setDark(!dark())
            theme(dark())
          }}
        >
          {dark() ? <Sun /> : <Moon />}
        </button>
      </div>
    </header>
  )
}

function LocalTime() {
  const format = new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  })
  const [time, setTime] = createSignal(format.format(new Date()))
  const tick = setInterval(() => setTime(format.format(new Date())), 10000)
  onCleanup(() => clearInterval(tick))
  return (
    <div class="time">
      <Globe2 size={18} /> India <span></span> <time>{time()}</time>
    </div>
  )
}
function Links() {
  return (
    <div class="socials">
      <For each={socials}>
        {([link, label, Icon]) => (
          <a
            href={link}
            target={link.startsWith('http') ? '_blank' : undefined}
            rel="noreferrer"
            title={label}
            aria-label={label}
          >
            <Icon size={22} />
          </a>
        )}
      </For>
    </div>
  )
}
function Hero() {
  let art, poster
  function move(e) {
    if (!motion() || e.pointerType !== 'mouse') return
    const rect = poster.getBoundingClientRect()
    art.style.translate =
      ((e.clientX - rect.left) / rect.width - 0.5) * 16 +
      'px ' +
      ((e.clientY - rect.top) / rect.height - 1) * 8 +
      'px'
  }
  return (
    <section
      class="poster"
      ref={poster}
      onPointerMove={move}
      onPointerLeave={() => (art.style.translate = '')}
    >
      <div class="orbit" aria-hidden="true"></div>
      <div class="register" aria-hidden="true"></div>
      <LocalTime />
      <div class="intro">
        <h1 aria-label="Aryan Kaul">
          <span>Aryan</span> <span>Kaul</span>
        </h1>
        <div class="job">
          <strong>Software Engineer</strong>
          <p>Developer tools, AI &amp; cloud</p>
        </div>
        <a class="pill" href={projectUrl(current())}>
          View projects <ArrowUpRight />
        </a>
      </div>
      <img
        ref={art}
        class="hero-art"
        src="./engineer.webp"
        alt=""
        width="1122"
        height="1402"
        fetchpriority="high"
        draggable="false"
      />
      <div class="social-dock">
        <Links />
      </div>
      <div class="serial" aria-hidden="true">
        <i></i>AK / 2026
      </div>
    </section>
  )
}
function Artwork(props) {
  return <div aria-hidden="true" class={'artwork ' + props.project.slug}></div>
}
function Spotlight() {
  let slide,
    start,
    swiped = false
  function finishSwipe(e) {
    if (!start) return
    const dx = e.clientX - start[0],
      dy = e.clientY - start[1]
    start = null
    if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      swiped = true
      next(dx < 0 ? 1 : -1)
    }
  }
  function next(n) {
    setIndex(wrap(index() + n, projects.length))
    if (motion()) animate(slide, { opacity: [0.3, 1], x: [n * 16, 0], duration: 370, ease: 'outExpo' })
  }
  return (
    <section class="feature tile">
      <a
        class="feature-link"
        draggable="false"
        onPointerDown={(e) => {
          swiped = false
          start = [e.clientX, e.clientY]
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerUp={finishSwipe}
        onPointerCancel={() => (start = null)}
        onClick={(e) => {
          if (swiped && e.detail > 0) {
            e.preventDefault()
            swiped = false
          }
        }}
        href={projectUrl(current())}
        aria-label={'View ' + current().name}
      >
        <div ref={slide} class="feature-slide">
          <Artwork project={current()} />
          <div class="caption" aria-live="polite">
            <h2>{current().name}</h2>
            <p>{current().category}</p>
          </div>
        </div>
        <span class="tile-title">
          <FolderOpen size={18} /> Featured project
        </span>
        <span class="open">
          <ArrowUpRight />
        </span>
      </a>
      <div class="arrows">
        <button aria-label="Previous project" onClick={() => next(-1)}>
          <ChevronLeft />
        </button>
        <button aria-label="Next project" onClick={() => next(1)}>
          <ChevronRight />
        </button>
      </div>
    </section>
  )
}
function Player() {
  const [track, setTrack] = createSignal(0)
  const [failed, setFailed] = createSignal(false)
  const [progress, setProgress] = createSignal(0)
  async function play() {
    setFailed(false)
    try {
      await audio.play()
    } catch (e) {
      if (e.name !== 'AbortError') setFailed(true)
    }
  }
  function skip(n) {
    const resume = playing() || audio.ended
    setTrack(wrap(track() + n, tracks.length))
    setProgress(0)
    audio.load()
    if (resume) play()
  }
  return (
    <section class="player" aria-label="Music player">
      <audio
        ref={audio}
        preload="metadata"
        src={sounds[track()]}
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => skip(1)}
        onTimeUpdate={() => setProgress((audio.currentTime / audio.duration) * 100 || 0)}
      />
      <div class="record" classList={{ spinning: playing() }} aria-hidden="true">
        <i />
      </div>
      <div class="track" aria-live="polite">
        <strong>{tracks[track()][0]}</strong>
        <span>{failed() ? 'Retry playback' : tracks[track()][1]}</span>
      </div>
      <div class="controls">
        <button aria-label="Previous track" onClick={() => skip(-1)}>
          <SkipBack />
        </button>
        <button
          aria-label={playing() ? 'Pause music' : 'Play music'}
          class="play"
          onClick={() => (playing() ? audio.pause() : play())}
        >
          {playing() ? <Pause /> : <Play />}
        </button>
        <button aria-label="Next track" onClick={() => skip(1)}>
          <SkipForward />
        </button>
      </div>
      <input
        aria-label="Track position"
        type="range"
        min="0"
        max="100"
        step="0.1"
        value={progress()}
        style={{ '--played': progress() + '%' }}
        onInput={(e) => {
          if (audio.duration) audio.currentTime = (e.currentTarget.value * audio.duration) / 100
        }}
      />
    </section>
  )
}
function Home() {
  return (
    <div class="home" hidden={page() !== 'home'}>
      <Hero />
      <aside>
        <Spotlight />
        <section class="tech tile">
          <Sculpture motion={motion()} />
          <a href="#stack" aria-label="Explore tech stack">
            <span class="tile-title">
              <Box size={19} /> Tech stack
            </span>
            <span class="open">
              <ArrowUpRight />
            </span>
          </a>
          <span class="cross" aria-hidden="true"></span>
        </section>
        <Player />
      </aside>
    </div>
  )
}

function App() {
  let main, transition
  const [opening, setOpening] = createSignal(motion())
  const skipIntro = () => setOpening(false)
  function showPage(initial = false) {
    const previous = page()
    const next = readPage()
    const switching = !initial && previous === 'projects' && next === 'projects'
    if (next === 'projects') setIndex(readProject())
    setPage(next)
    if (!initial) main.focus({ preventScroll: true })
    window.scrollTo(0, 0)
    const title = routes.find((r) => r[0] === next)[1]
    document.title = (next === 'home' ? 'Software Engineer' : title) + ' — Aryan Kaul'
    if (switching) {
      main.querySelector('.story details').open = false
      main.querySelector('.details').scrollTop = 0
    }
    const panel = main.querySelector('.page')
    if (panel) panel.scrollTop = 0
    transition?.revert()
    if (!motion()) return
    const direction =
      routes.findIndex((r) => r[0] === next) < routes.findIndex((r) => r[0] === previous) ? -1 : 1
    const targets = switching
      ? '.details'
      : next === 'home'
        ? '.poster,aside>*'
        : '.page .column,.details,.bio,.lab,.contact-copy,.club-copy,.sculpture[data-kind]'
    transition = animate(main.querySelectorAll(targets), {
      opacity: [0, 1],
      x: [direction * (switching ? 16 : 28), 0],
      duration: switching ? 380 : 530,
      delay: stagger(55, { start: initial ? 430 : 40 }),
      ease: 'outExpo',
    })
  }
  const change = () => {
    skipIntro()
    const next = readPage()
    if (
      next !== page() &&
      motion() &&
      document.startViewTransition &&
      matchMedia('(min-width:981px)').matches
    ) {
      document.startViewTransition(() => showPage())
    } else showPage()
  }
  onMount(() => {
    showPage(true)
    window.addEventListener('hashchange', change)
    const reduce = () => setMotion(!preference.matches)
    preference.addEventListener('change', reduce)
    if (motion() && page() === 'home') {
      animate('.intro h1 span,.job,.intro a', {
        opacity: [0, 1],
        x: [-32, 0],
        delay: stagger(65, { start: 510 }),
        duration: 570,
        ease: 'outExpo',
      })
      animate('.hero-art', { x: ['15%', '0%'], opacity: [0, 1], delay: 500, duration: 810, ease: 'outExpo' })
    }
    onCleanup(() => {
      window.removeEventListener('hashchange', change)
      preference.removeEventListener('change', reduce)
    })
  })
  createEffect(() => {
    document.documentElement.dataset.accent = accent()
    document.documentElement.dataset.theme = dark() ? 'night' : 'day'
    document.documentElement.dataset.motion = motion() ? 'on' : 'off'
  })
  return (
    <div class="shell" onPointerDown={skipIntro} onKeyDown={skipIntro}>
      <Show when={opening() && motion()}>
        <div
          class="curtain"
          aria-hidden="true"
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget) skipIntro()
          }}
        >
          <img src="./mark.svg" width="120" height="88" alt="" />
        </div>
      </Show>
      <Rail />
      <main tabindex="-1" ref={main}>
        <Home />
        <Show when={page() !== 'home'}>
          <Pages page={page()} index={index()} motion={motion()} />
        </Show>
      </main>
    </div>
  )
}
render(() => <App />, document.getElementById('root'))
