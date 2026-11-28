import { useMemo, useState } from 'react'

const BASE = 'https://notion-icon.joojen.com/api/icon'

const TYPES = [
  { value: 'date', label: '月日 + 星期', hint: '每天自动变' },
  { value: 'datetime', label: '年 / 月 / 日', hint: '完整日期' },
  { value: 'month', label: '仅年月', hint: '月度归档' },
  { value: 'year', label: '仅年份', hint: '年度归档' },
  { value: 'week', label: '当年周数', hint: '第几周' },
  { value: 'pass', label: '倒数日', hint: '支持负数' },
  { value: 'percent', label: '百分比进度', hint: '0–100' },
  { value: 'text', label: '自定义文字', hint: '中文 / 字母' },
]

const COLORS = [
  ['red', '#cf5659'], ['blue', '#5AA9E6'], ['yellow', '#DBAD6A'], ['green', '#5FBB97'],
  ['purple', '#E099FF'], ['pink', '#EA5D97'], ['fuchsia', '#93627F'], ['grey', '#565557'],
] as const

const TEMPLATES = [
  { name: '今天的日期', type: 'date', color: 'blue' },
  { name: '考试倒计时', type: 'pass', color: 'red' },
  { name: '项目进度', type: 'percent', color: 'green' },
  { name: '纪念日', type: 'pass', color: 'pink' },
]

function App() {
  const [type, setType] = useState('date')
  const [date, setDate] = useState('')
  const [content, setContent] = useState('')
  const [color, setColor] = useState('red')
  const [locale, setLocale] = useState('cn')
  const [size, setSize] = useState('128')
  const [bg, setBg] = useState('transparent')
  const [copied, setCopied] = useState(false)

  const url = useMemo(() => {
    const params = new URLSearchParams({ type, color, locale, size })
    if (date) params.set('date', date)
    if (content) params.set('content', content)
    if (bg !== 'transparent') params.set('bg', bg)
    return `${BASE}?${params.toString()}`
  }, [type, date, content, color, locale, size, bg])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      const el = document.createElement('textarea')
      el.value = url
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      el.remove()
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="app">
      <header>
        <div className="badge">Notion Icon</div>
        <h1>动态图标生成器</h1>
        <p>配置一次链接，粘贴到 Notion 图标或封面，内容自动随时间更新。</p>
      </header>

      <div className="grid">
        <section className="panel">
          <h2>1. 选择类型</h2>
          <div className="types">
            {TYPES.map((t) => (
              <button key={t.value} className={`type ${type === t.value ? 'active' : ''}`} onClick={() => setType(t.value)}>
                <strong>{t.label}</strong><span>{t.hint}</span>
              </button>
            ))}
          </div>

          <h2>2. 设置参数</h2>
          <div className="form">
            {type !== 'percent' && type !== 'text' && (
              <label>指定日期 <span className="muted">留空 = 使用当天</span>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </label>
            )}
            {(type === 'percent' || type === 'text' || type === 'pass') && (
              <label>{type === 'percent' ? '百分比数值 (0–100)' : type === 'pass' ? '目标日期（可留空）' : '显示文字'}
                <input
                  type={type === 'percent' ? 'number' : type === 'pass' ? 'date' : 'text'}
                  value={type === 'pass' ? date : content}
                  onChange={(e) => (type === 'pass' ? setDate(e.target.value) : setContent(e.target.value))}
                  placeholder={type === 'text' ? '例如：好' : ''}
                  min={type === 'percent' ? 0 : undefined}
                  max={type === 'percent' ? 100 : undefined}
                />
              </label>
            )}
            <label>语言
              <select value={locale} onChange={(e) => setLocale(e.target.value)}>
                <option value="cn">中文</option>
                <option value="en">English</option>
              </select>
            </label>
            <label>尺寸
              <select value={size} onChange={(e) => setSize(e.target.value)}>
                <option value="128">图标 128×128</option>
                <option value="256">大图 256×256</option>
                <option value="cover">封面 1500×600</option>
              </select>
            </label>
          </div>

          <h2>3. 选择颜色</h2>
          <div className="colors">
            {COLORS.map(([name, hex]) => (
              <button key={name} title={name} className={`color ${color === name ? 'active' : ''}`} style={{ background: hex }} onClick={() => setColor(name)} />
            ))}
          </div>

          <h2>4. 快速模板</h2>
          <div className="templates">
            {TEMPLATES.map((t) => (
              <button key={t.name} onClick={() => { setType(t.type); setColor(t.color); setDate(''); setContent('') }}>{t.name}</button>
            ))}
          </div>
        </section>

        <section className="panel preview">
          <h2>实时预览</h2>
          <div className="preview-box">
            <img src={url} alt="动态图标预览" />
          </div>
          <h2>你的链接</h2>
          <div className="link-row">
            <input readOnly value={url} onFocus={(e) => e.target.select()} />
            <button className="copy" onClick={copy}>{copied ? '已复制' : '复制'}</button>
          </div>
          <div className="guide">
            <h3>如何放进 Notion</h3>
            <ol>
              <li>打开 Notion 页面，点击左上角 <b>Add icon</b></li>
              <li>选择 <b>Embed link</b>，粘贴上面复制的链接</li>
              <li>设置一次即可，图标会自动更新</li>
            </ol>
            <p className="muted">封面同理：Add cover → Embed link。链接依赖网络，请保持服务可用。</p>
          </div>
        </section>
      </div>

      <footer>
        <a href="https://github.com/joojen/notion-icon" target="_blank" rel="noreferrer">GitHub 源码</a>
        <span>·</span>
        <span>基于 Cloudflare Workers 免费部署</span>
      </footer>
    </div>
  )
}

export default App
