/* ═══════════════════════ UI/UX · A2 主题 token ═══════════════════════
 * 方向：A2 轻量卡片（2026-11-19 用户选定），2026-11-30 接入纯色主题系统。
 * 颜色全部走 CSS 变量（--v2-*），切换主题只改根元素变量，不需要重渲染 React 树。
 * 六套主题：靛蓝 / 松绿 / 琥珀 / 樱粉 / 石墨 / 雪白（3 深 3 浅）。
 * 校验：theme-audit 要求正文、弱化、强调、按钮字、状态胶囊 ≥ WCAG AA 4.5。
 * 本文件在 build-v2 中排在 00-core 之后、10-shell 之前，可直接引用 V2 / COLORS。
 */

const V2_THEME_SETTINGS_KEY = 'lifeos.v2.settings'
const V2_THEME_DEFAULT = 'indigo'

/* 主题表：键名与设置项 V2_SETTINGS_ENUMS.theme 一一对应（60-settings.js） */
const V2_THEMES = {
  indigo: {
    name: '靛蓝',
    mode: 'dark',
    desc: '冷静理性的默认深色',
    vars: {
      '--v2-app': '#141827', '--v2-shell': '#181d2e', '--v2-side': '#1b2134',
      '--v2-panel': '#1f2539', '--v2-panel2': '#252c44', '--v2-panel3': '#2d3550', '--v2-input': '#1b2134',
      '--v2-overlay': 'rgba(6,7,15,0.64)',
      '--v2-border': '#333b58', '--v2-border-strong': '#42507a', '--v2-grid': 'rgba(51,59,88,0.55)',
      '--v2-accent': '#8b9aff', '--v2-accent-soft': 'rgba(139,154,255,0.14)', '--v2-accent-line': 'rgba(139,154,255,0.45)',
      '--v2-accent-on': '#141827', '--v2-accent-hover': '#a3aeff', '--v2-accent-wash': 'rgba(139,154,255,0.06)',
      '--v2-text': '#eef0ff', '--v2-text-2': '#b7bddf', '--v2-text-3': '#969cc1',
      '--v2-success': '#5fd1a8', '--v2-success-soft': 'rgba(95,209,168,0.12)', '--v2-success-line': 'rgba(95,209,168,0.45)',
      '--v2-warn': '#f0c05e', '--v2-warn-soft': 'rgba(240,192,94,0.12)', '--v2-warn-line': 'rgba(240,192,94,0.45)',
      '--v2-danger': '#ff8f8f', '--v2-danger-soft': 'rgba(255,143,143,0.12)', '--v2-danger-line': 'rgba(255,143,143,0.40)',
      '--v2-violet': '#c4b5fd', '--v2-violet-soft': 'rgba(196,181,253,0.12)',
      '--v2-hover': 'rgba(255,255,255,0.05)',
      '--v2-shadow-card': '0 1px 2px rgba(0,0,0,0.28)',
      '--v2-shadow-raise': '0 12px 32px rgba(0,0,0,0.38)',
      '--v2-shadow-pop': '0 20px 52px rgba(0,0,0,0.55)',
    },
  },
  forest: {
    name: '松绿',
    mode: 'light',
    desc: '浅绿底 + 白卡片，黑字久看不累',
    vars: {
      '--v2-app': '#e8f3ed', '--v2-shell': '#ffffff', '--v2-side': '#f4faf7',
      '--v2-panel': '#ffffff', '--v2-panel2': '#eef7f1', '--v2-panel3': '#dcece3', '--v2-input': '#ffffff',
      '--v2-overlay': 'rgba(16,40,30,0.35)',
      '--v2-border': '#cfe0d7', '--v2-border-strong': '#a9c6b8', '--v2-grid': 'rgba(169,198,184,0.45)',
      '--v2-accent': '#0f766e', '--v2-accent-soft': 'rgba(15,118,110,0.10)', '--v2-accent-line': 'rgba(15,118,110,0.35)',
      '--v2-accent-on': '#ffffff', '--v2-accent-hover': '#0b5f59', '--v2-accent-wash': 'rgba(15,118,110,0.05)',
      '--v2-text': '#0f2019', '--v2-text-2': '#3c584c', '--v2-text-3': '#546e62',
      '--v2-success': '#166534', '--v2-success-soft': 'rgba(22,101,52,0.10)', '--v2-success-line': 'rgba(22,101,52,0.35)',
      '--v2-warn': '#854d0e', '--v2-warn-soft': 'rgba(133,77,14,0.10)', '--v2-warn-line': 'rgba(133,77,14,0.35)',
      '--v2-danger': '#b91c1c', '--v2-danger-soft': 'rgba(185,28,28,0.10)', '--v2-danger-line': 'rgba(185,28,28,0.30)',
      '--v2-violet': '#6d28d9', '--v2-violet-soft': 'rgba(109,40,217,0.10)',
      '--v2-hover': 'rgba(16,40,30,0.05)',
      '--v2-shadow-card': '0 1px 2px rgba(16,40,30,0.06)',
      '--v2-shadow-raise': '0 10px 28px rgba(16,40,30,0.10)',
      '--v2-shadow-pop': '0 18px 44px rgba(16,40,30,0.16)',
    },
  },
  amber: {
    name: '琥珀',
    mode: 'light',
    desc: '浅杏底 + 白卡片，暖而不暗',
    vars: {
      '--v2-app': '#faf3e6', '--v2-shell': '#ffffff', '--v2-side': '#fdf8ee',
      '--v2-panel': '#ffffff', '--v2-panel2': '#fdf6e9', '--v2-panel3': '#f6e6c8', '--v2-input': '#ffffff',
      '--v2-overlay': 'rgba(60,40,10,0.35)',
      '--v2-border': '#e5d3b3', '--v2-border-strong': '#c9b183', '--v2-grid': 'rgba(201,177,131,0.45)',
      '--v2-accent': '#9c5410', '--v2-accent-soft': 'rgba(156,84,16,0.10)', '--v2-accent-line': 'rgba(156,84,16,0.35)',
      '--v2-accent-on': '#ffffff', '--v2-accent-hover': '#86460b', '--v2-accent-wash': 'rgba(156,84,16,0.05)',
      '--v2-text': '#241a0c', '--v2-text-2': '#5c4526', '--v2-text-3': '#7a6040',
      '--v2-success': '#166534', '--v2-success-soft': 'rgba(22,101,52,0.10)', '--v2-success-line': 'rgba(22,101,52,0.35)',
      '--v2-warn': '#7d6a00', '--v2-warn-soft': 'rgba(125,106,0,0.10)', '--v2-warn-line': 'rgba(125,106,0,0.35)',
      '--v2-danger': '#b3122f', '--v2-danger-soft': 'rgba(179,18,47,0.10)', '--v2-danger-line': 'rgba(179,18,47,0.30)',
      '--v2-violet': '#7c3aed', '--v2-violet-soft': 'rgba(124,58,237,0.10)',
      '--v2-hover': 'rgba(60,40,10,0.05)',
      '--v2-shadow-card': '0 1px 2px rgba(60,40,10,0.06)',
      '--v2-shadow-raise': '0 10px 28px rgba(60,40,10,0.10)',
      '--v2-shadow-pop': '0 18px 44px rgba(60,40,10,0.16)',
    },
  },
  rose: {
    name: '樱粉',
    mode: 'light',
    desc: '浅粉底 + 白卡片，柔和不清淡',
    vars: {
      '--v2-app': '#fbeef3', '--v2-shell': '#ffffff', '--v2-side': '#fdf4f7',
      '--v2-panel': '#ffffff', '--v2-panel2': '#fdf1f5', '--v2-panel3': '#f7dde7', '--v2-input': '#ffffff',
      '--v2-overlay': 'rgba(60,20,35,0.35)',
      '--v2-border': '#eccfd9', '--v2-border-strong': '#cfa3b3', '--v2-grid': 'rgba(207,163,179,0.45)',
      '--v2-accent': '#be185d', '--v2-accent-soft': 'rgba(190,24,93,0.10)', '--v2-accent-line': 'rgba(190,24,93,0.35)',
      '--v2-accent-on': '#ffffff', '--v2-accent-hover': '#a51450', '--v2-accent-wash': 'rgba(190,24,93,0.05)',
      '--v2-text': '#2a1018', '--v2-text-2': '#5f3a47', '--v2-text-3': '#83596a',
      '--v2-success': '#166534', '--v2-success-soft': 'rgba(22,101,52,0.10)', '--v2-success-line': 'rgba(22,101,52,0.35)',
      '--v2-warn': '#854d0e', '--v2-warn-soft': 'rgba(133,77,14,0.10)', '--v2-warn-line': 'rgba(133,77,14,0.35)',
      '--v2-danger': '#b91c1c', '--v2-danger-soft': 'rgba(185,28,28,0.10)', '--v2-danger-line': 'rgba(185,28,28,0.30)',
      '--v2-violet': '#7c3aed', '--v2-violet-soft': 'rgba(124,58,237,0.10)',
      '--v2-hover': 'rgba(60,20,35,0.05)',
      '--v2-shadow-card': '0 1px 2px rgba(60,20,35,0.06)',
      '--v2-shadow-raise': '0 10px 28px rgba(60,20,35,0.10)',
      '--v2-shadow-pop': '0 18px 44px rgba(60,20,35,0.16)',
    },
  },
  graphite: {
    name: '石墨',
    mode: 'dark',
    desc: '中性灰，彩色只留给状态',
    vars: {
      '--v2-app': '#15171a', '--v2-shell': '#1a1d21', '--v2-side': '#1e2226',
      '--v2-panel': '#23272c', '--v2-panel2': '#2a2f35', '--v2-panel3': '#333940', '--v2-input': '#1e2226',
      '--v2-overlay': 'rgba(6,7,10,0.64)',
      '--v2-border': '#3a4048', '--v2-border-strong': '#4c545e', '--v2-grid': 'rgba(58,64,72,0.55)',
      '--v2-accent': '#9aa6b6', '--v2-accent-soft': 'rgba(154,166,182,0.16)', '--v2-accent-line': 'rgba(154,166,182,0.45)',
      '--v2-accent-on': '#15171a', '--v2-accent-hover': '#b3bfcd', '--v2-accent-wash': 'rgba(154,166,182,0.06)',
      '--v2-text': '#eef1f5', '--v2-text-2': '#bcc3cc', '--v2-text-3': '#9aa2ac',
      '--v2-success': '#7fcf9f', '--v2-success-soft': 'rgba(127,207,159,0.12)', '--v2-success-line': 'rgba(127,207,159,0.45)',
      '--v2-warn': '#e6c07a', '--v2-warn-soft': 'rgba(230,192,122,0.12)', '--v2-warn-line': 'rgba(230,192,122,0.45)',
      '--v2-danger': '#f08a92', '--v2-danger-soft': 'rgba(240,138,146,0.12)', '--v2-danger-line': 'rgba(240,138,146,0.40)',
      '--v2-violet': '#c4b5fd', '--v2-violet-soft': 'rgba(196,181,253,0.12)',
      '--v2-hover': 'rgba(255,255,255,0.05)',
      '--v2-shadow-card': '0 1px 2px rgba(0,0,0,0.28)',
      '--v2-shadow-raise': '0 12px 32px rgba(0,0,0,0.36)',
      '--v2-shadow-pop': '0 20px 52px rgba(0,0,0,0.52)',
    },
  },
  snow: {
    name: '雪白',
    mode: 'light',
    desc: '浅色纯色，白天/投影场景',
    vars: {
      '--v2-app': '#f4f5f8', '--v2-shell': '#fafbfc', '--v2-side': '#ffffff',
      '--v2-panel': '#ffffff', '--v2-panel2': '#f0f2f6', '--v2-panel3': '#e6e9f0', '--v2-input': '#ffffff',
      '--v2-overlay': 'rgba(20,30,60,0.35)',
      '--v2-border': '#d9dee7', '--v2-border-strong': '#bcc4d2', '--v2-grid': 'rgba(188,196,210,0.45)',
      '--v2-accent': '#4f63d2', '--v2-accent-soft': 'rgba(79,99,210,0.10)', '--v2-accent-line': 'rgba(79,99,210,0.40)',
      '--v2-accent-on': '#ffffff', '--v2-accent-hover': '#4356c2', '--v2-accent-wash': 'rgba(79,99,210,0.05)',
      '--v2-text': '#1b2130', '--v2-text-2': '#49536b', '--v2-text-3': '#5f697f',
      '--v2-success': '#1f7a52', '--v2-success-soft': 'rgba(31,122,82,0.12)', '--v2-success-line': 'rgba(31,122,82,0.40)',
      '--v2-warn': '#8f5e0f', '--v2-warn-soft': 'rgba(143,94,15,0.12)', '--v2-warn-line': 'rgba(143,94,15,0.40)',
      '--v2-danger': '#b83c4e', '--v2-danger-soft': 'rgba(184,60,78,0.12)', '--v2-danger-line': 'rgba(184,60,78,0.35)',
      '--v2-violet': '#5b4bd6', '--v2-violet-soft': 'rgba(91,75,214,0.10)',
      '--v2-hover': 'rgba(20,30,60,0.045)',
      '--v2-shadow-card': '0 1px 2px rgba(16,24,40,0.06)',
      '--v2-shadow-raise': '0 10px 28px rgba(16,24,40,0.10)',
      '--v2-shadow-pop': '0 18px 44px rgba(16,24,40,0.16)',
    },
  },
}

const V2_THEME_KEYS = Object.keys(V2_THEMES)

function v2ReadThemeKey() {
  try {
    const raw = window.localStorage.getItem(V2_THEME_SETTINGS_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    const key = parsed && parsed.theme
    if (key && V2_THEMES[key]) return key
  } catch (error) {
    /* localStorage 不可用或内容损坏时回退默认主题 */
  }
  return V2_THEME_DEFAULT
}

/* 只改根元素上的 CSS 变量：已渲染的 inline style 会在下一次绘制时重新解析 var()，
 * 因此切换主题不需要 React 重渲染，也不会闪回旧色。
 * 同时写到 LifeOS 面板根节点上：万一面板被挂到 shadow/隔离容器里，变量仍然可见。 */
function v2ApplyTheme(key) {
  const resolved = V2_THEMES[key] ? key : V2_THEME_DEFAULT
  const theme = V2_THEMES[resolved]
  try {
    if (typeof document === 'undefined' || !document.documentElement) return resolved
    const root = document.documentElement
    const targets = [root]
    try {
      Array.prototype.forEach.call(document.querySelectorAll('[data-lifeos-v2="1"]'), function addPanel(node) {
        targets.push(node)
      })
    } catch (error) {
      /* 老浏览器忽略 */
    }
    targets.forEach(function applyTo(target) {
      Object.keys(theme.vars).forEach(function applyVar(name) {
        target.style.setProperty(name, theme.vars[name])
      })
    })
    root.setAttribute('data-lifeos-theme', resolved)
  } catch (error) {
    /* 非浏览器环境忽略 */
  }
  return resolved
}

/* 设置页「关于」里的自检：确认变量到底有没有落到页面 */
function v2ThemeProbe() {
  try {
    const root = document.documentElement
    const app = window.getComputedStyle ? window.getComputedStyle(root).getPropertyValue('--v2-app').trim() : ''
    return {
      theme: root.getAttribute('data-lifeos-theme') || '（未写入）',
      app: app || '（变量未生效）',
      panels: document.querySelectorAll('[data-lifeos-v2="1"]').length,
    }
  } catch (error) {
    return { theme: '（读取失败）', app: '（读取失败）', panels: 0 }
  }
}

v2ApplyTheme(v2ReadThemeKey())

try {
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('lifeos:settings-changed', function onThemeSetting(event) {
      const detail = event && event.detail
      if (detail && typeof detail.theme === 'string') v2ApplyTheme(detail.theme)
    })
  }
} catch (error) {
  /* 非浏览器环境忽略 */
}

const V2_T = {
  space: { x1: 4, x2: 8, x3: 12, x4: 16, x5: 20, x6: 24, x7: 32 },
  radius: { sm: 8, md: 10, lg: 12, xl: 16, pill: 999 },
  font: { caption: 11, meta: 12, body: 13, title: 15, hero: 18 },
  line: { hair: 1, row: 40, header: 52, input: 34 },
  surface: {
    app: 'var(--v2-app)',
    shell: 'var(--v2-shell)',
    side: 'var(--v2-side)',
    panel: 'var(--v2-panel)',
    panel2: 'var(--v2-panel2)',
    panel3: 'var(--v2-panel3)',
    input: 'var(--v2-input)',
    overlay: 'var(--v2-overlay)',
    hover: 'var(--v2-hover)',
  },
  border: {
    subtle: 'var(--v2-border)',
    strong: 'var(--v2-border-strong)',
    grid: 'var(--v2-grid)',
  },
  accent: {
    base: 'var(--v2-accent)',
    soft: 'var(--v2-accent-soft)',
    line: 'var(--v2-accent-line)',
    on: 'var(--v2-accent-on)',
    hover: 'var(--v2-accent-hover)',
    wash: 'var(--v2-accent-wash)',
  },
  text: {
    primary: 'var(--v2-text)',
    secondary: 'var(--v2-text-2)',
    tertiary: 'var(--v2-text-3)',
  },
  status: {
    success: 'var(--v2-success)',
    successSoft: 'var(--v2-success-soft)',
    successLine: 'var(--v2-success-line)',
    warn: 'var(--v2-warn)',
    warnSoft: 'var(--v2-warn-soft)',
    warnLine: 'var(--v2-warn-line)',
    danger: 'var(--v2-danger)',
    dangerSoft: 'var(--v2-danger-soft)',
    dangerLine: 'var(--v2-danger-line)',
    violet: 'var(--v2-violet)',
    violetSoft: 'var(--v2-violet-soft)',
  },
  shadow: {
    card: 'var(--v2-shadow-card)',
    raised: 'var(--v2-shadow-raise)',
    pop: 'var(--v2-shadow-pop)',
  },
  motion: { fast: 120, base: 180, slow: 240 },
}

/* 把 A2 token 写回 V2，旧组件里引用 V2.* 的地方整体跟随主题。 */
Object.assign(V2, {
  text: V2_T.text.primary,
  sub: V2_T.text.secondary,
  faint: V2_T.text.tertiary,
  line: V2_T.border.subtle,
  hover: V2_T.surface.hover,
  active: V2_T.accent.soft,
  accent: V2_T.accent.base,
  success: V2_T.status.success,
  warn: V2_T.status.warn,
  danger: V2_T.status.danger,
  bg: V2_T.surface.app,
  panel: V2_T.surface.shell,
  panel2: V2_T.surface.panel,
  bgElevated: V2_T.surface.panel2,
  card: V2_T.surface.panel,
  cardHover: V2_T.surface.panel2,
  cardActive: V2_T.surface.panel3,
  borderStrong: V2_T.border.strong,
  accentSoft: V2_T.accent.soft,
  accentLine: V2_T.accent.line,
  successSoft: V2_T.status.successSoft,
  warnSoft: V2_T.status.warnSoft,
  dangerSoft: V2_T.status.dangerSoft,
  shadowCard: V2_T.shadow.card,
  shadowRaised: V2_T.shadow.raised,
  shadowPop: V2_T.shadow.pop,
  radiusSm: V2_T.radius.sm,
  radiusMd: V2_T.radius.md,
  radiusLg: V2_T.radius.lg,
  rowH: V2_T.line.row,
})

/* 卡片：任务分组、详情区块、统计卡、日历面板等统一使用。 */
function v2CardStyle(extra) {
  return Object.assign(
    {
      background: V2_T.surface.panel,
      border: '1px solid ' + V2_T.border.subtle,
      borderRadius: V2_T.radius.lg,
      boxShadow: V2_T.shadow.card,
    },
    extra || {},
  )
}

/* 浮起卡片：hover / 选中态 / 详情行。 */
function v2RaisedStyle(extra) {
  return Object.assign(
    {
      background: V2_T.surface.panel2,
      border: '1px solid ' + V2_T.border.strong,
      borderRadius: V2_T.radius.md,
      boxShadow: V2_T.shadow.card,
    },
    extra || {},
  )
}

/* 强调色浅底胶囊 / 选中导航项。 */
function v2AccentPillStyle(extra) {
  return Object.assign(
    {
      background: V2_T.accent.soft,
      color: V2_T.accent.base,
      border: '1px solid ' + V2_T.accent.line,
      borderRadius: V2_T.radius.sm,
    },
    extra || {},
  )
}

/* 可见 focus 环（键盘可达性；满足“焦点必须可见”）。 */
function v2FocusRing(extra) {
  return Object.assign(
    {
      outline: 'none',
      boxShadow: '0 0 0 2px ' + V2_T.accent.soft + ', 0 0 0 1px ' + V2_T.accent.base,
    },
    extra || {},
  )
}

/* 段落级排版 token。 */
function v2TextStyle(kind) {
  const map = {
    caption: { fontSize: v2fs(V2_T.font.caption), color: V2_T.text.tertiary, lineHeight: '16px' },
    meta: { fontSize: v2fs(V2_T.font.meta), color: V2_T.text.tertiary, lineHeight: '18px' },
    body: { fontSize: v2fs(V2_T.font.body), color: V2_T.text.primary, lineHeight: '20px' },
    sub: { fontSize: v2fs(V2_T.font.body), color: V2_T.text.secondary, lineHeight: '20px' },
    title: { fontSize: v2fs(V2_T.font.title), color: V2_T.text.primary, fontWeight: 600, lineHeight: '22px' },
    hero: { fontSize: v2fs(V2_T.font.hero), color: V2_T.text.primary, fontWeight: 600, lineHeight: '26px' },
  }
  return map[kind] || map.body
}

function v2PageBgStyle(extra) {
  return Object.assign(
    {
      background: V2_T.surface.app,
      color: V2_T.text.primary,
    },
    extra || {},
  )
}
