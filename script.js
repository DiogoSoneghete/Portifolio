import { english, englishProjects } from './en.js'
import { animateLanguage, refreshLanguage, refreshScene, updateProgress } from './motion.js'

const portugueseProjects = {
  broker: {
    category: 'Gestão comercial',
    description: 'Criei o SABE, sistema web que centralizou a operação da Consultoria na Broker Corretora. Os gestores acompanham vendas e metas em um painel executivo, e os corretores veem os resultados em tempo real na TV.',
    problem: 'Os dados ficavam espalhados em planilhas. A equipe precisava digitar informações várias vezes e enviar comunicados manualmente.',
    result: 'O SABE reduziu em 60% o tempo de processamento dos dados comerciais. A equipe agora importa dados do Excel e o sistema envia e-mails automáticos e alertas pelo WhatsApp.',
    techs: ['React 18', 'TypeScript', 'Vite 7', 'Tailwind CSS', 'Shadcn UI', 'React Query', 'Supabase', 'PostgreSQL', 'Realtime', 'Edge Functions', 'Resend API', 'Vitest']
  },
  bot: {
    category: 'Atendimento e automação',
    description: 'Desenvolvi o bot e configurei uma máquina virtual (VM) na Oracle Cloud para hospedá-lo. Ele dá continuidade pelo WhatsApp ao cadastro iniciado no site, adapta as perguntas às respostas de cada pessoa e pode usar o Gemini para esclarecer dúvidas com base nos materiais da empresa.',
    problem: 'Antes de preparar uma cotação, o vendedor precisa entender o perfil do interessado. Quando surge uma dúvida no meio do cadastro, o atendimento precisa retomar a conversa sem repetir perguntas.',
    result: 'O bot retoma o roteiro após esclarecer a dúvida e envia ao vendedor um resumo das respostas. No painel, a equipe pode simular o atendimento antes de usar o fluxo com clientes.',
    techs: ['TypeScript', 'Node.js', 'Express', 'whatsapp-web.js', 'Google Gemini', 'Oracle Cloud (VM)', 'Docker', 'Jest', 'Supertest']
  },
  backup: {
    category: 'Desktop e nuvem',
    description: 'Em parceria com Eduardo Martins, desenvolvi um sistema de backup incremental para desktop com uma API na nuvem. O aplicativo identifica os arquivos alterados e armazena as cópias no Amazon S3.',
    problem: 'As cópias de segurança dependiam de intervenções diárias. Era difícil verificar se cada rotina havia sido executada e recuperar arquivos em caso de falha.',
    result: 'As cópias passaram a ser automáticas, com criptografia AES, registros de auditoria e restauração de versões anteriores.',
    techs: ['Python', 'FastAPI', 'SQLite', 'PostgreSQL', 'Docker', 'AWS S3', 'REST', 'AES', 'Testes automatizados']
  },
  avaliacao: {
    category: 'Avaliação acadêmica',
    description: 'Criei uma plataforma web para avaliar projetos de uma feira universitária de ciências e inovação. Administradores e avaliadores têm acessos diferentes para gerenciar o evento e registrar as notas.',
    problem: 'A equipe distribuía fichas em papel, somava as notas manualmente e precisava conferir os cálculos antes de divulgar a classificação.',
    result: '100% das avaliações foram digitalizadas. O sistema calcula as notas, atualiza a classificação e gera relatórios assim que os avaliadores registram os dados.',
    techs: ['TypeScript', 'JavaScript', 'Node.js', 'SQL', 'Express', 'REST', 'MVC', 'Git']
  }
}

const select = selector => document.querySelector(selector)
const languageToggle = select('#language-toggle')
let isEnglish = false
const translate = (pt, en) => isEnglish ? en : pt

function projectData(id) {
  const project = portugueseProjects[id]
  if (!isEnglish) return project
  return {
    ...englishProjects[id],
    techs: project.techs.map(tech => tech === 'Testes automatizados' ? 'Automated testing' : tech)
  }
}

const theme = select('#theme-toggle')
function updateThemeLabel() {
  const dark = document.documentElement.classList.contains('dark')
  theme.setAttribute('aria-label', dark
    ? translate('Ativar tema claro', 'Switch to light mode')
    : translate('Ativar tema escuro', 'Switch to dark mode'))
}
updateThemeLabel()
theme.addEventListener('click', () => {
  const dark = document.documentElement.classList.toggle('dark')
  refreshScene()
  updateThemeLabel()
  try {
    localStorage.setItem('color-theme', dark ? 'dark' : 'light')
  } catch { /* O tema permanece ativo mesmo com o armazenamento bloqueado. */ }
})

const menu = select('#navigation')
const toggle = select('#mobile-menu-button')
function setMenu(open) {
  menu.classList.toggle('open', open)
  toggle.setAttribute('aria-expanded', String(open))
}
toggle.addEventListener('click', () => {
  setMenu(!menu.classList.contains('open'))
  if (menu.classList.contains('open')) menu.querySelector('a').focus()
})
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false)
    toggle.focus()
  }
})
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) setMenu(false)
})
window.matchMedia('(max-width: 1020px)').addEventListener('change', () => setMenu(false))

const sections = [...document.querySelectorAll('main > section')]
const links = document.querySelectorAll('header a:not(.logo)')
let current
function highlightSection() {
  updateProgress()
  document.querySelector('header').classList.toggle('scrolled', scrollY > 12)
  const active = sections.findLast(section => section.getBoundingClientRect().top <= window.innerHeight * .3)
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
  const id = atEnd ? 'contato' : active?.id
  if (current === id) return
  current = id
  for (const link of links) {
    if (link.hash === '#' + id) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  }
}
window.addEventListener('scroll', highlightSection, { passive: true })
window.addEventListener('resize', highlightSection)
highlightSection()

// Busca também nas tecnologias e descrições dos detalhes.
const cards = [...document.querySelectorAll('.project-card')]
select('#project-count').textContent = cards.length
select('.featured-count').textContent = String(cards.length).padStart(2, '0')
const filters = document.querySelectorAll('[data-filter]')
const search = select('#project-search')
const searchToggle = select('#search-toggle')
const empty = select('#no-results')
const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
function searchableText(card) {
  const project = projectData(card.dataset.project)
  return normalize([card.textContent, ...Object.values(project)].flat().join(' ')).replace(/\s+/g, ' ')
}

function filterProjects() {
  const filter = select('[data-filter][aria-pressed="true"]').dataset.filter
  const term = normalize(search.value.trim())
  let count = 0
  cards.forEach(card => {
    const { techs } = projectData(card.dataset.project)
    const match = filter === 'all' || techs.some(tech => normalize(tech).startsWith(filter))
    card.hidden = !match || !searchableText(card).includes(term)
    if (!card.hidden) count++
  })
  empty.hidden = count > 0
  select('#results').textContent = count === 1
    ? translate('1 projeto encontrado', '1 project found')
    : count + translate(' projetos encontrados', ' projects found')
}

function selectFilter(button) {
  for (const filter of filters) filter.setAttribute('aria-pressed', String(filter === button))
  filterProjects()
}
filters.forEach(button => button.addEventListener('click', () => selectFilter(button)))
search.addEventListener('input', filterProjects)
searchToggle.addEventListener('click', () => {
  const box = select('#search-box')
  box.hidden = !box.hidden
  searchToggle.setAttribute('aria-expanded', String(!box.hidden))
  if (!box.hidden) search.focus()
  else {
    search.value = ''
    filterProjects()
    searchToggle.focus()
  }
})
search.addEventListener('keydown', event => {
  if (event.key === 'Escape') searchToggle.click()
})
empty.querySelector('button').addEventListener('click', () => {
  search.value = ''
  selectFilter(filters[0])
  filters[0].focus()
})

const modal = select('#project-modal')
const modalLink = modal.querySelector('a')
modalLink.addEventListener('click', () => {
  if (modalLink.hash === '#contato') modal.close()
})
cards.forEach(card => {
  card.querySelector('button').addEventListener('click', () => {
    const project = projectData(card.dataset.project)
    const link = card.querySelector('a')
    select('#modal-title').textContent = card.querySelector('h3').textContent
    for (const field of ['category', 'description', 'problem', 'result']) {
      select('#modal-' + field).textContent = project[field]
    }
    modal.querySelector('.tags').replaceChildren(...project.techs.map(tech => {
      const item = document.createElement('li')
      item.textContent = tech
      return item
    }))
    modalLink.href = link.href
    modalLink.target = link.target || '_self'
    modalLink.querySelector('use').setAttribute('href', link.querySelector('use').getAttribute('href'))
    const label = modalLink.querySelector('span')
    if (link.hash === '#contato') label.textContent = translate('Conversar sobre o bot', 'Ask me about the bot')
    else if (link.hostname === 'github.com') label.textContent = translate('Ver no GitHub', 'View on GitHub')
    else label.textContent = translate('Abrir aplicativo', 'Open app')
    modal.showModal()
    modal.scrollTop = 0
  })
})
modal.querySelector('.close').addEventListener('click', () => modal.close())
modal.addEventListener('click', event => {
  if (event.target === modal) modal.close()
})

const email = select('.channel a').textContent.trim()
let toastTimer
async function copyText(text, success) {
  const toast = select('#toast')
  try {
    await navigator.clipboard.writeText(text)
    toast.textContent = success
  } catch {
    window.prompt(translate('Selecione o texto e copie manualmente.', 'Select the text and copy it manually.'), text)
    return
  }
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.textContent = '' }, 3200)
}
document.querySelectorAll('[data-copy-email]').forEach(button => {
  button.addEventListener('click', () => copyText(email, translate('E-mail copiado!', 'Email address copied!')))
})

const form = select('#contact-form')
form.addEventListener('input', event => event.target.setCustomValidity(''))
form.addEventListener('submit', event => {
  event.preventDefault()
  const data = {}
  for (const [field, value] of new FormData(form)) {
    if (!value.trim()) {
      form.elements.namedItem(field).setCustomValidity(translate('Preencha este campo.', 'Please fill in this field.'))
      form.reportValidity()
      return
    }
    data[field] = value.trim()
  }
  const greeting = translate('Olá, Diogo!\n\nMeu nome é', 'Hi Diogo!\n\nMy name is')
  const message = `${greeting} ${data.name} (${data.email}).\n\n${data.message}`
  const fullText = data.subject + '\n\n' + message
  const action = event.submitter?.value
  if (action === 'copy') return copyText(fullText, translate('Mensagem copiada!', 'Message copied!'))
  const whatsapp = action === 'whatsapp'
  const url = new URL(whatsapp ? 'https://wa.me/5527988495578' : 'https://mail.google.com/mail/')
  url.search = new URLSearchParams(whatsapp
    ? { text: fullText }
    : { view: 'cm', fs: '1', to: email, su: data.subject, body: message })
  window.open(url, '_blank', 'noopener,noreferrer')
})

const year = new Date().getFullYear()
select('#current-year').textContent = year
select('.portfolio-year').textContent = year

// Guarda o português original e atualiza apenas os textos, sem recriar os controles.
const translations = [...document.querySelectorAll('[data-i18n]')].map(element => ({
  element,
  pt: element.textContent,
  en: english[element.dataset.i18n]
}))
const attributes = []
for (const name of ['aria-label', 'title', 'placeholder', 'content']) {
  const key = 'data-en-' + name.replace('aria-', '')
  for (const element of document.querySelectorAll('[' + key + ']')) {
    attributes.push({ element, name, pt: element.getAttribute(name), en: element.getAttribute(key) })
  }
}

function applyLanguage(lang) {
  isEnglish = lang === 'en'
  document.documentElement.lang = isEnglish ? 'en' : 'pt-BR'
  for (const { element, pt, en } of translations) element.textContent = translate(pt, en)
  for (const { element, name, pt, en } of attributes) element.setAttribute(name, translate(pt, en))
  languageToggle.querySelector('span').textContent = translate('EN', 'PT')
  select('#profile-cv').href = select('a[download][hreflang="' + document.documentElement.lang + '"]').href
  select('#toast').textContent = ''
  for (const field of form.elements) field.setCustomValidity('')
  updateThemeLabel()
  filterProjects()
  refreshLanguage()
  highlightSection()
}

function initialLanguage() {
  const requested = new URLSearchParams(location.search).get('lang')
  if (requested === 'pt' || requested === 'en') return requested
  try {
    return localStorage.getItem('portfolio-language')
  } catch {
    return 'pt'
  }
}

languageToggle.addEventListener('click', () => {
  const lang = isEnglish ? 'pt' : 'en'
  applyLanguage(lang)
  animateLanguage()
  const url = new URL(location.href)
  url.searchParams.set('lang', lang)
  history.replaceState(history.state, '', url)
  try {
    localStorage.setItem('portfolio-language', lang)
  } catch { /* O idioma continua indicado na URL. */ }
})
applyLanguage(initialLanguage())
