import { drawScene } from './scene.js'

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
const pointer = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 761px)')
const home = document.querySelector('#home')
const scene = home.querySelector('.scene')
const canvas = scene.querySelector('canvas')
const ctx = canvas.getContext('2d')
const typed = home.querySelector('#typed-role')
const pause = home.querySelector('#pause-hero')
const roles = {
  'pt-BR': ['Desenvolvedor Full-Stack', 'Desenvolvedor Back-End', 'Automação & IA', 'Infraestrutura & Cloud'],
  en: ['Full-Stack Developer', 'Back-End Developer', 'Automation & AI', 'Infrastructure & Cloud']
}

let visible = false
let paused = false
let elapsed = 0
let roleStart = 0
let frame
let previous
let lang = document.documentElement.lang

function typeRole() {
  const list = roles[lang]
  const slot = Math.floor((elapsed - roleStart) / 5300)
  const t = (elapsed - roleStart) % 5300
  const current = list[slot % list.length]
  const next = list[(slot + 1) % list.length]
  const text = t < 3000 || paused ? current
    : t < 3650 ? current.slice(0, Math.ceil(current.length * (3650 - t) / 650))
    : next.slice(0, Math.floor((t - 3650) / 65))
  if (typed.textContent !== text) typed.textContent = text
}

function paint() {
  typeRole()
  refreshScene()
}

function tick(now) {
  // Mantém a cadência da pixel art, mesmo em telas com alta taxa de atualização.
  if (now - previous >= 1000 / 24 - 1) {
    elapsed += now - previous
    previous = now
    paint()
  }
  frame = requestAnimationFrame(tick)
}

function centerScene() {
  scene.style.removeProperty('--dx')
  scene.style.removeProperty('--dy')
}

function updateHero() {
  cancelAnimationFrame(frame)
  const running = visible && !document.hidden && !reduced.matches && !paused
  home.classList.toggle('paused', !running)
  pause.hidden = reduced.matches
  const label = lang === 'en'
    ? (paused ? 'Resume intro animations' : 'Pause intro animations')
    : (paused ? 'Retomar animações da apresentação' : 'Pausar animações da apresentação')
  pause.title = label
  pause.setAttribute('aria-label', label)
  if (!running) {
    centerScene()
    if (reduced.matches) {
      typed.textContent = roles[lang][0]
      roleStart = elapsed
    } else if (paused) typeRole()
    return
  }
  previous = performance.now()
  paint()
  frame = requestAnimationFrame(tick)
}

export function refreshLanguage() {
  lang = document.documentElement.lang
  roleStart = elapsed
  typed.textContent = roles[lang][0]
  updateHero()
}

export function refreshScene() {
  if (ctx && !reduced.matches && document.documentElement.classList.contains('dark')) {
    drawScene(ctx, elapsed / 1000)
  }
}

// A mudança de idioma preserva o foco, a posição de leitura e os campos preenchidos.
export function animateLanguage() {
  if (reduced.matches) return
  for (const node of document.querySelectorAll('[data-i18n], #typed-role, #language-toggle span')) {
    const rect = node.getBoundingClientRect()
    if (rect.bottom > 0 && rect.top < innerHeight) {
      node.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' })
    }
  }
}

pause.addEventListener('click', () => {
  paused = !paused
  updateHero()
})
home.addEventListener('pointermove', event => {
  if (!pointer.matches || home.classList.contains('paused') || event.pointerType === 'touch') return
  const bounds = home.getBoundingClientRect()
  scene.style.setProperty('--dx', (0.5 - (event.clientX - bounds.left) / bounds.width) * 14 + 'px')
  scene.style.setProperty('--dy', (0.5 - (event.clientY - bounds.top) / bounds.height) * 10 + 'px')
})
home.addEventListener('pointerleave', centerScene)
pointer.addEventListener('change', centerScene)
reduced.addEventListener('change', updateHero)
document.addEventListener('visibilitychange', updateHero)
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting
  updateHero()
}).observe(home)

const progress = document.querySelector('.reading-progress')
const jobs = [...document.querySelectorAll('.timeline article')]
const clamp = value => Math.max(0, Math.min(1, value))

export function updateProgress() {
  const length = document.documentElement.scrollHeight - innerHeight
  const focus = innerHeight * .6
  const positions = jobs.map(job => job.getBoundingClientRect().top + 10)
  progress.style.setProperty('--read', length > 0 ? clamp(scrollY / length) : 0)
  jobs.forEach((job, index) => {
    const start = positions[index]
    job.classList.toggle('upcoming', start > focus)
    if (index < jobs.length - 1) {
      const amount = clamp((focus - start) / (positions[index + 1] - start))
      job.style.setProperty('--fill', amount * 100 + '%')
    }
  })
}

new ResizeObserver(updateProgress).observe(document.body)