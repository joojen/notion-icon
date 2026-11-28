interface Env {
  ASSETS: Fetcher
}

// wolai 动态图标 8 种配色（primary=顶部日历条，secondary=装饰圆点）
const PALETTES: Record<string, { primary: string; secondary: string }> = {
  red: { primary: '#cf5659', secondary: '#f3aab9' },
  blue: { primary: '#5AA9E6', secondary: '#3A79B6' },
  yellow: { primary: '#DBAD6A', secondary: '#AB7D3A' },
  green: { primary: '#5FBB97', secondary: '#2F8867' },
  purple: { primary: '#E099FF', secondary: '#BE66CF' },
  pink: { primary: '#EA5D97', secondary: '#CA3D77' },
  fuchsia: { primary: '#93627F', secondary: '#633241' },
  grey: { primary: '#565557', secondary: '#767577' },
}

const FONT = "-apple-system, BlinkMacSystemFont, 'Noto Sans', 'Noto Sans CJK SC', 'Microsoft YaHei', 'PingFang SC', sans-serif"
const DARK = '#66757F'
const CARD = '#EFEFEF'

const MONTHS_EN = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
const WEEKDAYS_CN = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

type IconType = 'date' | 'datetime' | 'month' | 'year' | 'week' | 'pass' | 'percent' | 'text'

const TYPE_ALIASES: Record<string, IconType> = {
  date: 'date',
  datetime: 'datetime', day: 'datetime', '1': 'date', '3': 'datetime',
  month: 'month', '4': 'month',
  year: 'year', '5': 'year',
  week: 'week', '10': 'week',
  pass: 'pass', '6': 'pass',
  percent: 'percent', '7': 'percent',
  text: 'text', '8': 'text', '9': 'text',
}

interface DateParts { year: number; month: number; day: number }

function shanghaiToday(): DateParts {
  const shifted = new Date(Date.now() + 8 * 60 * 60 * 1000)
  return { year: shifted.getUTCFullYear(), month: shifted.getUTCMonth() + 1, day: shifted.getUTCDate() }
}

function weekdayIndex(parts: DateParts): number {
  return new Date(Date.UTC(parts.year, parts.month - 1, parts.day)).getUTCDay()
}

function isoWeek(parts: DateParts): number {
  const d = new Date(Date.UTC(parts.year, parts.month - 1, parts.day))
  const day = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
}

function parseDate(value: string | null): DateParts | null {
  if (!value) return null
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!m) return null
  return { year: +m[1], month: +m[2], day: +m[3] }
}

function diffDays(target: DateParts): number {
  const t = Date.UTC(target.year, target.month - 1, target.day)
  const n = shanghaiToday()
  const today = Date.UTC(n.year, n.month - 1, n.day)
  return Math.round((t - today) / 86400000)
}

function escapeXml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]!))
}

function fitSize(text: string, sizes: [number, number, number, number]): number {
  const len = [...text].length
  return len >= 6 ? sizes[0] : len === 5 ? sizes[1] : len === 4 ? sizes[2] : sizes[3]
}

interface RenderInput {
  type: IconType
  target: DateParts | null
  content: string
  color: string
  locale: 'cn' | 'en'
  cover: boolean
  background: string
}

// 日历卡片：灰色主体 + 顶部彩色条 + 6 个装饰圆点（wolai 经典样式）
function calendarCard(primary: string, secondary: string, bg: string): string {
  const body = bg === 'transparent' ? CARD : bg
  return `<path d="M512,455c0,32 -25,57 -57,57H57c-32,0 -57,-25 -57,-57V128c0,-31 25,-57 57,-57h398c32,0 57,26 57,57v327z" fill="${body}"/>
<path d="M484,0h-47H28C13,0 0,13 0,28v157h512V28C512,13 499,0 484,0z" fill="${primary}"/>
<g fill="${secondary}">
<circle cx="462" cy="136" r="14"/><circle cx="462" cy="94" r="14"/>
<circle cx="419" cy="136" r="14"/><circle cx="419" cy="94" r="14"/>
<circle cx="376" cy="136" r="14"/><circle cx="376" cy="94" r="14"/>
</g>`
}

function text(x: number, y: number, size: number, fill: string, value: string, anchor = 'middle', weight = 'normal'): string {
  return `<text x="${x}" y="${y}" fill="${fill}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" style="text-anchor:${anchor}">${escapeXml(value)}</text>`
}

function renderSvg(input: RenderInput): string {
  const palette = PALETTES[input.color] ?? PALETTES.red
  const { type, target, content, locale, cover } = input
  const p = target ?? shanghaiToday()
  const bg = input.background === 'white' ? '#ffffff' : /^#[0-9a-f]{6}$/i.test(input.background) ? input.background : 'transparent'

  // 封面：宽幅横向日历卡片
  if (cover) {
    const parts: string[] = []
    parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="600" viewBox="0 0 1500 600">`)
    parts.push(`<rect width="1500" height="600" fill="${bg === 'transparent' ? 'none' : bg}"/>`)
    parts.push(`<rect x="24" y="24" width="1452" height="552" rx="48" fill="${bg === 'transparent' ? CARD : bg}"/>`)
    parts.push(`<path d="M24,72c0,-26 21,-48 48,-48h1356c27,0 48,22 48,48v132H24V72z" fill="${palette.primary}"/>`)
    parts.push(text(80, 150, 88, '#fff', locale === 'en' ? MONTHS_EN[p.month - 1] : `${p.month}月`, 'start', '700'))
    const dots: string[] = []
    for (let i = 0; i < 6; i++) dots.push(`<circle cx="${1120 + (i % 3) * 60}" cy="${100 + Math.floor(i / 3) * 55}" r="14" fill="${palette.secondary}"/>`)
    parts.push(`<g>${dots.join('')}</g>`)
    parts.push(text(750, 470, 320, DARK, String(p.day), 'middle', '400'))
    parts.push(text(750, 545, 60, DARK, locale === 'cn' ? WEEKDAYS_CN[weekdayIndex(p)] : WEEKDAYS_EN[weekdayIndex(p)]))
    parts.push(`</svg>`)
    return parts.join('\n')
  }

  let body = ''
  let headerLeft = ''
  let headerRight = ''

  switch (type) {
    case 'date': {
      // 月/日在顶部彩条，大号日期数字 + 星期在下方
      headerLeft = locale === 'en' ? MONTHS_EN[p.month - 1] : `${p.month}月`
      body = text(256, 400, 256, DARK, String(p.day)) +
        text(256, 480, 64, DARK, locale === 'cn' ? WEEKDAYS_CN[weekdayIndex(p)] : WEEKDAYS_EN[weekdayIndex(p)])
      break
    }
    case 'datetime': {
      headerLeft = locale === 'en' ? MONTHS_EN[p.month - 1] : `${p.month}月`
      body = text(256, 400, 256, DARK, String(p.day)) + text(256, 480, 64, DARK, String(p.year))
      break
    }
    case 'month': {
      headerLeft = String(p.year)
      body = text(256, 400, 200, DARK, locale === 'en' ? MONTHS_EN[p.month - 1] : `${p.month}月`)
      break
    }
    case 'year': {
      body = text(256, 400, 240, DARK, String(p.year))
      break
    }
    case 'week': {
      const w = isoWeek(p)
      headerLeft = String(p.year)
      body = text(256, 400, 240, DARK, String(w)) + text(256, 480, 60, DARK, locale === 'cn' ? `第${w}周` : `WEEK ${w}`)
      break
    }
    case 'pass': {
      const d = diffDays(p)
      let daysText: string
      let desc: string
      if (d === 0) {
        daysText = '--'
        desc = locale === 'en' ? 'Today' : '今天'
      } else {
        daysText = String(Math.abs(d))
        desc = d > 0 ? (locale === 'en' ? 'Left' : '还有') : (locale === 'en' ? 'Past' : '已过')
      }
      const size = fitSize(daysText, [130, 140, 190, 240])
      headerLeft = String(p.year)
      headerRight = `${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`
      body = text(256, 400, size, DARK, daysText) +
        text(256, 480, 64, DARK, locale === 'en' ? 'days' : '天') +
        `<text fill="#FFFFFF" font-family="${FONT}" font-size="62"><tspan x="54.3" y="81.5" style="text-anchor:start">${escapeXml(headerLeft)}</tspan></text>` +
        `<text fill="#FFFFFF" font-family="${FONT}" font-size="77.6"><tspan x="54.3" y="159.6" style="text-anchor:start">${escapeXml(headerRight)}</tspan></text>` +
        `<text fill="#FFFFFF" font-family="${FONT}" font-size="62"><tspan x="333.6" y="153.1" style="text-anchor:start">${escapeXml(desc)}</tspan></text>`
      // 倒数日使用专用头部（含目标日期与描述），不再用通用彩条文字
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%">
${calendarCard(palette.primary, palette.secondary, bg)}
${body}
</svg>`
    }
    case 'percent': {
      const n = Math.max(0, Math.min(100, Math.round(Number(content) || 0)))
      const value = `${n}%`
      body = text(256, 400, fitSize(value, [180, 180, 200, 230]), DARK, value)
      break
    }
    case 'text': {
      const value = content || (locale === 'cn' ? '图' : 'T')
      body = text(256, 400, fitSize(value, [130, 150, 200, 280]), DARK, value)
      break
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%">
${calendarCard(palette.primary, palette.secondary, bg)}
${headerLeft ? text(32, 142, 100, '#fff', headerLeft, 'start') : ''}
${body}
</svg>`
}

function errorResponse(message: string, status = 400): Response {
  return new Response(JSON.stringify({ code: 'BAD_REQUEST', message }), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ ok: true, service: 'notion-icon' }), {
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      })
    }

    if (url.pathname !== '/api/icon') {
      return env.ASSETS.fetch(request)
    }

    const q = url.searchParams
    const rawType = (q.get('type') ?? 'date').toLowerCase()
    const type = TYPE_ALIASES[rawType]
    if (!type) return errorResponse(`Unsupported type: ${rawType}`)

    const target = parseDate(q.get('date'))
    if (q.get('date') && !target) return errorResponse('date must be YYYY-MM-DD')

    const color = (q.get('color') ?? 'red').toLowerCase()
    const locale: 'cn' | 'en' = q.get('locale') === 'en' ? 'en' : 'cn'
    const size = (q.get('size') ?? '128').toLowerCase()
    const background = (q.get('bg') ?? 'transparent').toLowerCase()

    const svg = renderSvg({
      type,
      target,
      content: q.get('content') ?? '',
      color,
      locale,
      cover: size === 'cover',
      background,
    })

    return new Response(svg, {
      headers: {
        'Content-Type': 'image/svg+xml; charset=utf-8',
        'Cache-Control': q.get('date') || type === 'text' || type === 'percent' ? 'public, max-age=86400' : 'public, max-age=3600',
        'Access-Control-Allow-Origin': '*',
      },
    })
  },
}
