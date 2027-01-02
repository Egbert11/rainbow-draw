// Shared source: kvlab-play/src/childMode.ts. Sync with scripts/sync-child.mjs.
const limit = 30 * 60_000
const rest = 120 * 60_000
type Budget = { used: number; end: number }

// Charge only the suffix of this visible interval not covered by another tab.
// A suspended event loop has no evidence of play during the gap.
export function advance(state: Budget, start: number | null, now: number): Budget {
  if (now - state.end >= rest) state = { used: 0, end: 0 }
  if (start === null || now - start > 5000 || state.used === limit) return state
  const from = Math.max(start, state.end)
  const elapsed = Math.min(now - from, limit - state.used)
  return elapsed > 0 ? { used: state.used + elapsed, end: from + elapsed } : state
}

const key = 'kvChild1='
function read(): Budget | null {
  const values = document.cookie.split(/; */).filter(s => s.startsWith(key))
  if (!values.length) return null
  const raw = values[0].slice(key.length)
  const [used, end] = raw.split('.').map(Number)
  if (values.length !== 1 || !/^\d+\.\d+$/.test(raw) || !Number.isSafeInteger(end)
    || used > limit || (used > 0 && !end)) throw Error('Invalid budget')
  return { used, end }
}

function write(state: Budget) {
  const shared = /(^|\.)kvlab\.cn$/.test(location.hostname)
  document.cookie = key + state.used + '.' + state.end +
    '; Path=/; Max-Age=86400; SameSite=Strict' + (shared ? '; Domain=kvlab.cn; Secure' : '')
  const check = read()
  if (!check || check.used < state.used || check.end < state.end) throw Error('Storage unavailable')
}

function clock(ms: number) {
  const s = Math.ceil(ms / 1000)
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
    .slice(s >= 3600 ? 0 : 1).map(n => String(n).padStart(2, '0')).join(':')
}

export const activities = {
  english: 'study', 'music-tap': 'study', 'rainbow-draw': 'study',
  gomoku: 'mixed', 'flip-boo': 'mixed', 'block-puzzle': 'mixed', piano: 'mixed',
  'dino-truck-match': 'game', 'little-metro-driver': 'game', 'tiny-station': 'game', 'poker-number-sense': 'game',
} as const

type PlayFrame = HTMLIFrameElement & { changeMode?: (playing: boolean) => boolean }

// Route parameters select a screen only. The enclosing shell authorizes each game.
export function setPlaying(playing: boolean) {
  return (window.frameElement as PlayFrame | null)?.changeMode?.(playing) ?? !playing
}

export function childMode(launch: () => unknown, lobby = false, policy: 'study' | 'mixed' | 'game' = 'game') {
  // Only a frame created by our same-origin shell may launch directly.
  if (window !== window.top) {
    if (window.parent === window.top && window.frameElement?.id === 'kv-play') {
      if (policy === 'mixed') setPlaying(false)
      launch()
    }
    return
  }

  const bar = document.createElement('div')
  bar.id = 'kv-time'
  bar.style.cssText = 'position:sticky;top:0;z-index:2147483647;flex:none;text-align:center;background:#104c51;color:white;font:600 13px/26px system-ui;font-variant-numeric:tabular-nums;padding-top:env(safe-area-inset-top)'
  if (lobby) launch()
  else {
    document.body.replaceChildren()
    document.body.style.cssText = 'display:flex;flex-direction:column;background:#e2f7f0;color:#104c51;height:100vh;height:100dvh;margin:0;overflow:hidden'
  }
  document.body.prepend(bar)
  const panel = document.createElement('section')
  panel.style.cssText = 'margin:auto;padding:16px;text-align:center;font:18px/1.7 system-ui'
  const title = document.createElement('h2')
  const message = document.createElement('p')
  const resume = document.createElement('button')
  resume.textContent = '继续玩'
  resume.style.cssText = 'padding:12px 32px;background:#104c51;color:white;border:none;border-radius:28px;font:bold 18px system-ui'
  panel.append(title, message, resume)
  let frame: PlayFrame | undefined
  let playing = !lobby && policy === 'game'
  const playPage = policy === 'mixed' && new URLSearchParams(location.search).get('zone') === 'play'
  let available = false
  let noticeUntil = 0
  const study = document.createElement('a')
  study.href = '?zone=study'
  study.textContent = '📚 去学一学'
  study.style.cssText = 'display:block;padding:16px;color:#104c51;font-weight:bold'
  if (policy === 'mixed') panel.append(study)
  function changeMode(next: boolean) {
    tick() // settle the preceding interval before changing its billing policy
    if (!frame || (next && !available)) {
      noticeUntil = Date.now() + 3000
      tick()
      return false
    }
    playing = next
    since = null
    noticeUntil = 0
    tick()
    return !!frame
  }
  let since: number | null = null
  let waiting = false
  let leaving = false
  let timer = 0
  function stop() {
    since = null
    waiting = true
    if (frame) {
      frame.contentWindow?.speechSynthesis?.cancel()
      frame.remove()
      frame = undefined
    }
    if (!lobby && !panel.isConnected) document.body.append(panel)
  }
  function tick() {
    clearTimeout(timer)
    const now = Date.now()
    let delay = 500
    try {
      let state: Budget
      let offline = false
      try {
        const saved = read()
        state = advance(saved ?? { used: 0, end: 0 }, since, now)
        if (playing && (!saved || saved !== state)) write(state)
      } catch {
        offline = true
        state = { used: limit, end: now }
      }
      const locked = state.used === limit
      const left = locked ? state.end + rest - now : limit - state.used
      available = !locked
      const budget = offline ? '无法同步时间' : (locked ? '休息还需 ' : '还可玩 ') + clock(left)
      bar.dataset.locked = String(locked)
      bar.dataset.budget = budget
      const prefix = playing || lobby ? '🌱 游戏共享' : '📚 学习不计时 · 游戏'
      bar.style.background = now < noticeUntil ? '#9a3412' : '#104c51'
      bar.textContent = (now < noticeUntil ? '🌙 暂时不能玩 · ' : prefix + ' ') + budget
      if (!lobby) {
        if (((playing || (playPage && !frame)) && locked) || waiting) {
          stop()
          title.textContent = locked ? '🌙 休息一下吧' : '🌞 休息好啦'
          message.textContent = locked ? '喝点水，看看远处。再过 ' + clock(left) + ' 就能玩啦！' : '准备好再出发吧！'
          resume.hidden = locked
          if (offline) {
            title.textContent = '请家长帮忙'
            message.textContent = '请允许本站使用 Cookie 后重新打开。'
          }
        } else if (!document.hidden && !leaving) {
          if (!frame) {
            panel.remove()
            frame = document.createElement('iframe')
            frame.id = 'kv-play'
            if (policy === 'mixed') frame.changeMode = changeMode
            frame.title = document.title
            frame.style.cssText = 'border:none;width:100%;flex:1;min-height:0'
            const url = new URL(location.href)
            url.searchParams.set('kvFrame', '1')
            frame.src = url.href
            document.body.append(frame)
            frame.focus()
          }
          since = playing ? now : null
        } else since = null
      }
      if (locked || playing) delay = Math.min(delay, left)
    } catch {
      stop()
      bar.textContent = '儿童模式 · 无法同步时间'
      title.textContent = '请家长帮忙'
      message.textContent = '请允许本站使用 Cookie 后重新打开。'
      resume.hidden = true
    }
    timer = window.setTimeout(tick, delay)
  }
  resume.onclick = () => { waiting = false; tick() }
  document.addEventListener('visibilitychange', tick)
  window.addEventListener('pagehide', () => { leaving = true; tick() })
  window.addEventListener('pageshow', () => { leaving = false; tick() })
  tick()
}
