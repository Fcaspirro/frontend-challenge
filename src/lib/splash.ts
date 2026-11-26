const SPLASH_ID = 'app-splash'

export function hideSplash() {
  const splash = document.getElementById(SPLASH_ID)
  if (!splash) return

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      splash.dataset.state = 'hidden'
      splash.addEventListener('transitionend', () => splash.remove(), { once: true })
      setTimeout(() => splash.remove(), 600)
    })
  })
}
