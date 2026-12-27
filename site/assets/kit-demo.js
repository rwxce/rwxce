// The example conversation on the agentic-repo-kit card. The page holds it already finished; this plays it
// in a loop, only while it is on screen. With reduced motion it stays finished.
(function () {
  var root = document.querySelector('.kit-demo')
  if (!root || !('IntersectionObserver' in window)) return
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  var chat = root.querySelector('.kit-chat')
  var phases = root.querySelector('.kit-phases')
  var pills = Array.from(phases.children)
  var input = root.querySelector('.kit-input')
  var foot = root.querySelector('.kit-foot')
  var hint = input.textContent
  var steps = Array.from(chat.querySelectorAll('.kit-you, .kit-agent, .kit-say, .kit-rows, .kit-row'))
  var dots = document.createElement('p')
  dots.className = 'kit-dots'
  dots.innerHTML = '<span></span><span></span><span></span>'

  var visible = false
  var started = false
  var held = []

  function sleep(ms) {
    return new Promise(function (resolve) {
      setTimeout(function () { if (visible) resolve(); else held.push(resolve) }, ms)
    })
  }
  function bottom() { chat.scrollTop = chat.scrollHeight }
  function compose(text) {
    input.textContent = text || hint
    foot.classList.toggle('is-active', !!text)
  }
  function phase(n) {
    pills.forEach(function (pill, i) {
      pill.classList.toggle('is-past', i < n)
      pill.classList.toggle('is-current', i === n)
    })
    var pill = pills[n]
    phases.scrollTo({ left: pill ? pill.offsetLeft - (phases.clientWidth - pill.offsetWidth) / 2 : 0, behavior: reduced ? 'auto' : 'smooth' })
  }
  function show(el) { el.classList.remove('is-off'); bottom() }
  function reset() {
    steps.forEach(function (el) { el.classList.add('is-off') })
    phase(-1)
    compose('')
  }

  async function type(text, every, ms, write) {
    for (var n = every; n < text.length + every; n += every) {
      write(text.slice(0, n))
      await sleep(ms)
    }
  }

  async function step(el) {
    if (el.dataset.phase) phase(Number(el.dataset.phase))
    if (el.matches('.kit-you')) {
      await sleep(900)
      await type(el.textContent, 1, 32, compose)
      await sleep(260)
      compose('')
      show(el)
      await sleep(350)
    } else if (el.matches('.kit-agent')) {
      chat.append(dots)
      bottom()
      await sleep(900)
      dots.remove()
      show(el)
      await sleep(220)
    } else if (el.matches('.kit-say')) {
      var text = el.textContent
      el.textContent = ''
      el.classList.add('is-typing')
      show(el)
      await type(text, 3, 14, function (part) { el.textContent = part; bottom() })
      el.classList.remove('is-typing')
      await sleep(420)
    } else if (el.matches('.kit-row')) {
      var works = el.matches('.is-ok')
      el.classList.toggle('is-busy', works)
      show(el)
      await sleep(works ? 750 : 450)
      el.classList.remove('is-busy')
      await sleep(160)
    } else show(el)
  }

  async function play() {
    for (;;) {
      for (var i = 0; i < steps.length; i++) await step(steps[i])
      await sleep(4200)
      reset()
    }
  }

  if (!reduced) reset()
  new IntersectionObserver(function (entries) {
    visible = entries[entries.length - 1].isIntersecting
    if (!visible) return
    if (reduced) { phase(pills.length - 1); bottom(); return }
    if (!started) { started = true; play() }
    held.splice(0).forEach(function (resolve) { resolve() })
  }, { threshold: 0.15 }).observe(root)
})()
