const nav = document.querySelector('nav')
const menu = document.querySelector('.menu')
const links = [...nav.querySelectorAll('a')]
const sections = [...document.querySelectorAll('main > section')]
const mobile = matchMedia('(max-width: 800px)')
menu.hidden = false

function setOpen(open) {
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation')
}
menu.addEventListener('click', () => {
  const open = !nav.classList.contains('open')
  setOpen(open)
  if (open) links[0].focus({preventScroll: true})
})
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setOpen(false)
})
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) setOpen(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setOpen(false)
    menu.focus()
  }
})
mobile.addEventListener('change', () => setOpen(false))

let active
function syncNavigation() {
  const atBottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2
  const current = atBottom ? 'contact' : sections.filter(section =>
    section.getBoundingClientRect().top <= Math.max(90, innerHeight * .32)
  ).pop()?.id || 'home'
  if (current === active) return
  active = current
  for (const link of links) {
    if (link.hash === '#' + current) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  }
}
window.addEventListener('scroll', syncNavigation, {passive:true})
window.addEventListener('resize', syncNavigation)
syncNavigation()

const stage = document.querySelector('.stage')
const motion = matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)')
stage.addEventListener('pointermove', event => {
  if (!motion.matches) return
  const rect = stage.getBoundingClientRect()
  stage.style.setProperty('--ry', ((event.clientX - rect.left) / rect.width - .5) * 12 + 'deg')
  stage.style.setProperty('--rx', (.5 - (event.clientY - rect.top) / rect.height) * 10 + 'deg')
})
stage.addEventListener('pointerleave', () => {
  stage.style.removeProperty('--rx')
  stage.style.removeProperty('--ry')
})

const copy = document.querySelector('#copy')
const notice = document.querySelector('#notice')
let reset
if (navigator.clipboard?.writeText) copy.hidden = false
copy.addEventListener('click', async () => {
  const address = document.querySelector('.contact-row a')
  try {
    await navigator.clipboard.writeText(address.textContent.trim())
    notice.textContent = 'Email copied'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(address)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    notice.textContent = 'Email selected. Copy it from your browser.'
  }
  clearTimeout(reset)
  reset = setTimeout(() => notice.textContent = '', 3500)
})
