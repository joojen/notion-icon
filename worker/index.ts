interface Env {
  ASSETS: Fetcher
}

const PALETTES: Record<string, { main: string; soft: string }> = {
  red: { main: '#e5484d', soft: '#ffe4e6' },
  blue: { main: '#3b82f6', soft: '#dbeafe' },
  yellow: { main: '#eab308', soft: '#fef3c7' },
  green: { main: '#22c55e', soft: '#dcfce7' },
  purple: { main: '#a855f7', soft: '#f3e8ff' },
  pink: { main: '#ec4899', soft: '#fce7f3' },
  fuchsia: { main: '#d946ef', soft: '#fae8ff' },
  grey: { main: '#6b7280', soft: '#f3f4f6' },
}

const WEEKDAYS_CN = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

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

function fontSizeFor(text: string, cover: boolean): number {
  const len = [...text].length
  if (cover) return Math.max(48, Math.min(200, Math.floor(900 / Math.max(3, len))))
  return Math.max(16, Math.min(56, Math.floor(220 / Math.max(3, len))))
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

function renderContent(input: RenderInput): { big: string; small: string } {
  const { type, target, content, locale, cover } = input
  const p = target ?? shanghaiToday()
  const weekday = locale === 'cn' ? WEEKDAYS_CN[weekdayIndex(p)] : WEEKDAYS_EN[weekdayIndex(p)]

  switch (type) {
    case 'date':
      return { big: String(p.day), small: locale === 'cn' ? `${p.month}月 · ${weekday}` : `${p.month}/${String(p.day).padStart(2, '0')} · ${weekday}` }
    case 'datetime':
      return { big: `${p.month}/${String(p.day).padStart(2, '0')}`, small: String(p.year) }
    case 'month':
      return { big: `${p.year}.${String(p.month).padStart(2, '0')}`, small: locale === 'cn' ? '本月' : 'MONTH' }
    case 'year':
      return { big: String(p.year), small: locale === 'cn' ? '今年' : 'YEAR' }
    case 'week': {
      const w = isoWeek(p)
      return { big: String(w), small: locale === 'cn' ? `第${w}周` : `WEEK ${w}` }
    }
    case 'pass': {
      const d = diffDays(p)
      return { big: String(Math.abs(d)), small: locale === 'cn' ? (d >= 0 ? '天后' : '天前') : (d >= 0 ? 'DAYS LEFT' : 'DAYS AGO') }
    }
    case 'percent': {
      const n = Math.max(0, Math.min(100, Number(content) || 0))
      return { big: String(Math.round(n)), small: '%' }
    }
    case 'text':
      return { big: content || (locale === 'cn' ? '图' : 'T'), small: '' }
  }
}

function renderSvg(input: RenderInput): string {
  const palette = PALETTES[input.color] ?? PALETTES.red
  const { big, small } = renderContent(input)
  const w = input.cover ? 1500 : 128
  const h = input.cover ? 600 : 128
  const whiteBg = input.background === 'white'
  const bg = input.background === 'transparent' ? 'none' : whiteBg ? '#ffffff' : input.background
  const fill = whiteBg ? palette.soft : palette.main
  const textColor = whiteBg ? palette.main : '#ffffff'
  const smallColor = whiteBg ? palette.main : 'rgba(255,255,255,.85)'
  const bigSize = input.cover ? Math.min(260, fontSizeFor(big, true)) : Math.min(64, fontSizeFor(big, false))
  const smallSize = input.cover ? 52 : 20
  const cy = input.cover ? 300 : 64
  const rx = input.cover ? 60 : 28
  const bigY = cy + (input.cover ? -40 : -8)

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<rect width="100%" height="100%" fill="${bg}"/>
<rect x="${input.cover ? 12 : 4}" y="${input.cover ? 12 : 4}" width="${w - (input.cover ? 24 : 8)}" height="${h - (input.cover ? 24 : 8)}" rx="${rx}" fill="${fill}"/>
<text x="50%" y="${bigY}" text-anchor="middle" dominant-baseline="middle" font-family="system-ui,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif" font-size="${bigSize}" font-weight="700" fill="${textColor}">${escapeXml(big)}</text>
${small ? `<text x="50%" y="${cy + (input.cover ? 150 : 42)}" text-anchor="middle" dominant-baseline="middle" font-family="system-ui,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif" font-size="${smallSize}" fill="${smallColor}">${escapeXml(small)}</text>` : ''}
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
    const cover = size === 'cover'
    const background = /^#[0-9a-f]{6}$/i.test(q.get('bg') ?? '') ? q.get('bg')! : (q.get('bg') === 'white' ? 'white' : 'transparent')

    const svg = renderSvg({
      type,
      target,
      content: q.get('content') ?? '',
      color,
      locale,
      cover,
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
