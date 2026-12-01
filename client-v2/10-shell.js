/* ═══════════════════════ M6 · V2 外壳 ═══════════════════════ */

const V2_TAB_STORAGE_KEY = 'lifeos.v2.tab'
let v2M6ProbeStarted = false

function readV2Tab() {
  try {
    if (v2ReadSettings().restoreLastTab === false) return 'task'
    const raw = window.localStorage.getItem(V2_TAB_STORAGE_KEY)
    if (raw && V2_TABS.some(function find(tab) { return tab.id === raw })) return raw
  } catch (error) {
    /* ignore */
  }
  return 'task'
}

function writeV2Tab(tab) {
  try {
    window.localStorage.setItem(V2_TAB_STORAGE_KEY, tab)
  } catch (error) {
    /* ignore */
  }
}

function V2TabIcon(props) {
  const id = props.id
  const map = { task: 'done', calendar: 'calendar', habit: 'leaf', notes: 'text' }
  return h(V2Icon, { name: map[id] || 'text', size: 15 })
}

function V2MissingTab(props) {
  return h(
    'div',
    {
      style: {
        flex: '1 1 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: V2.sub,
        fontSize: v2fs(13),
      },
    },
    (props && props.label ? props.label : '') + ' 模块未加载，请刷新页面或重启 DSH。',
  )
}

/** V2 模块整体不可用时的兜底面板（旧版面板已移除，不再静默回退）。 */
function V2UnavailablePanel() {
  return h(
    'div',
    {
      'data-lifeos-v2': '1',
      style: {
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: COLORS.bgBase,
        color: COLORS.labelPrimary,
        fontFamily: COLORS.fontFamily,
        padding: 24,
        boxSizing: 'border-box',
      },
    },
    h('div', { style: { maxWidth: 520, fontSize: v2fs(13), lineHeight: 1.7 } }, 'LifeOS 界面未能加载。请完全退出 DSH 后重新打开；若问题持续，请反馈该提示与 DSH 版本。'),
  )
}

function LifeosPanelV2() {
  const [runtimeState] = useRuntime(runtime)
  const [boardState] = useRuntime(board)
  const [triageState] = useRuntime(triage)
  const [notesState] = useRuntime(notes)
  const [m3State] = useRuntime(m3)
  const [m4State] = useRuntime(m4)
  const narrow = useIsNarrow()
  const [tab, setTab] = useState(readV2Tab)
  const [quickAddSignal, setQuickAddSignal] = useState(0)
  const [moreOpen, setMoreOpen] = useState(false)
  const [captureOpen, setCaptureOpen] = useState(false)
  const [captureTarget, setCaptureTarget] = useState('task')
  const [captureText, setCaptureText] = useState('')
  const [captureSaving, setCaptureSaving] = useState(false)
  const [captureBump, setCaptureBump] = useState(0)

  useEffect(function onMount() {
    runtime.report('panel-mount-v2')
    /* 面板已挂载：再把主题变量落到面板根节点（:root 已生效时这一步只是兜底） */
    v2ApplyTheme(v2ReadThemeKey())
    runtime.refreshBootstrap('panel-mount')
    runtime.refreshInbox('panel-mount')
    runtime.startEvents()
    runtime.setChangeHandler(function onHostChange(reason, payload) {
      board.onExternalChange(reason)
      triage.onExternalChange(reason)
      notes.onExternalChange(reason, payload)
      m3.onExternalChange(reason, payload)
      m4.onExternalChange(reason, payload)
      if (reason === 'hello') m3.refreshAll()
    })
    board.init()
    triage.init()
    notes.init()
    m3.init()
    m4.init()
    return function onUnmount() {
      try {
        runtime.setChangeHandler(null)
      } catch (error) {
        /* ignore */
      }
      runtime.stopEvents()
    }
  }, [])

  useEffect(function persistTab() {
    writeV2Tab(tab)
  }, [tab])

  const tabRef = useRef(tab)
  tabRef.current = tab

  useEffect(function exposeDebugHandle() {
    if (typeof window === 'undefined') return undefined
    window.__lifeosV2Debug = {
      version: 2,
      setTab: function setTabFromDebug(id) {
        if (V2_TABS.some(function find(item) { return item.id === id })) setTab(id)
      },
      getTab: function getTabFromDebug() {
        return tabRef.current
      },
    }
    return function cleanup() {
      try {
        delete window.__lifeosV2Debug
      } catch (error) {
        window.__lifeosV2Debug = null
      }
    }
  }, [])

  useEffect(function exposeCaptureBridge() {
    if (typeof window === 'undefined') return undefined
    window.__lifeosV2OpenCapture = function openCaptureFromHost() {
      setCaptureOpen(true)
    }
    return function cleanup() {
      try {
        delete window.__lifeosV2OpenCapture
      } catch (error) {
        window.__lifeosV2OpenCapture = null
      }
    }
  }, [])

  useEffect(function globalKeys() {
    function isEditable(target) {
      if (!target) return false
      const tagName = String(target.tagName || '').toUpperCase()
      return tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT' || target.isContentEditable === true
    }
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        if (captureOpen) {
          setCaptureOpen(false)
          event.preventDefault()
          return
        }
        if (moreOpen) {
          setMoreOpen(false)
          event.preventDefault()
          return
        }
      }
      if ((event.ctrlKey || event.metaKey) && event.altKey && (event.key === 'n' || event.key === 'N')) {
        event.preventDefault()
        setCaptureOpen(true)
        return
      }
      if (isEditable(event.target)) return
      if (event.nativeEvent && event.nativeEvent.isComposing) return
      if (event.key === 'n' || event.key === 'N') {
        event.preventDefault()
        if (tab !== 'task') setTab('task')
        setQuickAddSignal(function bump(value) { return value + 1 })
      }
    }
    window.addEventListener('keydown', onKeyDown, true)
    return function cleanup() {
      window.removeEventListener('keydown', onKeyDown, true)
    }
  }, [tab, moreOpen, captureOpen])

  function openMoreMenu(event) {
    setMoreOpen(false)
    const rect = event && event.currentTarget ? event.currentTarget.getBoundingClientRect() : null
    const items = [
      { label: '刷新数据', icon: 'refresh', onClick: function refresh() { runtime.refreshAll('v2-menu'); board.init() } },
      { label: '搜索任务', icon: 'search', onClick: function focusSearch() { setTab('task'); setQuickAddSignal(function bump(v) { return v + 1 }) } },
      {
        label: '运行界面自检',
        icon: 'check',
        onClick: function runSelfCheck() {
          try {
            Promise.resolve(runM6SelfCheck(true)).then(function done(result) {
              const ok = result && result.ok === true
              const skipped = result && result.skipped === true
              if (typeof runtime.toast === 'function') {
                const message = skipped ? '界面自检已跳过' : ok ? '界面自检通过，结果已回传' : '界面自检未通过，详情见 runtime-client-report.json'
                runtime.toast(ok ? 'success' : 'error', message)
              }
            }).catch(function failed() {
              if (typeof runtime.toast === 'function') runtime.toast('error', '界面自检执行失败')
            })
          } catch (error) {
            if (typeof runtime.toast === 'function') runtime.toast('error', '界面自检执行失败')
          }
        },
      },
    ]
    openV2Menu(document.body, rect ? rect.right - 160 : 20, rect ? rect.bottom + 6 : 60, items)
  }

  function openV2Menu(root, x, y, items) {
    const wrapper = document.createElement('div')
    wrapper.style.position = 'fixed'
    wrapper.style.left = Math.max(8, Math.min(x, window.innerWidth - 200)) + 'px'
    wrapper.style.top = Math.max(8, y) + 'px'
    wrapper.style.zIndex = '99999'
    wrapper.style.background = V2_T.surface.panel2
    wrapper.style.border = '1px solid ' + V2.line
    wrapper.style.borderRadius = '10px'
    wrapper.style.padding = '4px'
    wrapper.style.boxShadow = V2_T.shadow.raised
    wrapper.style.minWidth = '170px'
    let closed = false
    function close() {
      if (closed) return
      closed = true
      if (wrapper.parentNode) wrapper.parentNode.removeChild(wrapper)
      document.removeEventListener('mousedown', onOutside, true)
      document.removeEventListener('keydown', onEsc, true)
    }
    function onOutside(e) {
      if (!wrapper.contains(e.target)) close()
    }
    function onEsc(e) {
      if (e.key === 'Escape') {
        e.preventDefault()
        close()
      }
    }
    items.forEach(function render(item) {
      if (!item) return
      if (item.type === 'separator') {
        const sep = document.createElement('div')
        sep.style.height = '1px'
        sep.style.background = V2.line
        sep.style.margin = '4px 6px'
        wrapper.appendChild(sep)
        return
      }
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.style.display = 'flex'
      btn.style.alignItems = 'center'
      btn.style.gap = '8px'
      btn.style.width = '100%'
      btn.style.background = 'transparent'
      btn.style.border = 'none'
      btn.style.color = item.danger ? V2.danger : V2.text
      btn.style.fontFamily = COLORS.fontFamily
      btn.style.fontSize = v2fs(12)
      btn.style.padding = '7px 10px'
      btn.style.borderRadius = '7px'
      btn.style.cursor = 'pointer'
      btn.style.textAlign = 'left'
      btn.textContent = item.label
      btn.addEventListener('mouseenter', function enter() { btn.style.background = V2.hover })
      btn.addEventListener('mouseleave', function leave() { btn.style.background = 'transparent' })
      btn.addEventListener('click', function click() {
        close()
        try {
          item.onClick()
        } catch (error) {
          runtime.toast('error', '操作失败：' + errorText(error))
        }
      })
      wrapper.appendChild(btn)
    })
    document.body.appendChild(wrapper)
    setTimeout(function bind() {
      document.addEventListener('mousedown', onOutside, true)
      document.addEventListener('keydown', onEsc, true)
    }, 0)
  }

  useEffect(function m6SelfCheckProbe() {
    if (v2M6ProbeStarted) return undefined
    v2M6ProbeStarted = true
    let disposed = false
    let attempts = 0
    let timer = null
    function panelVisible() {
      try {
        if (typeof document === 'undefined' || document.visibilityState !== 'visible') return false
        const root = document.querySelector('[data-lifeos-v2="1"]')
        if (!root) return false
        const rect = root.getBoundingClientRect()
        return rect.width > 0 && rect.height > 0
      } catch (error) {
        return false
      }
    }
    function attempt() {
      if (disposed) return
      attempts += 1
      if (!panelVisible() && attempts < 30) {
        timer = setTimeout(attempt, 1000)
        return
      }
      timer = setTimeout(function run() {
        if (!disposed) runM6SelfCheck()
      }, attempts === 1 ? 2200 : 600)
    }
    timer = setTimeout(attempt, 2200)
    return function cleanup() {
      disposed = true
      if (timer) clearTimeout(timer)
    }
  }, [])

  function closeCapture() {
    setCaptureOpen(false)
    setCaptureText('')
    setCaptureSaving(false)
  }

  function captureNoteName(text) {
    const compact = String(text || '').replace(/\s+/g, ' ').trim()
    const first = compact.slice(0, 12)
    const cleaned = first.replace(/[\\/:*?"<>|]/g, '').replace(/[. ]+$/g, '').trim()
    return cleaned || '未命名笔记'
  }

  async function submitCapture() {
    const text = String(captureText || '').trim()
    if (!text || captureSaving) return
    setCaptureSaving(true)
    try {
      if (captureTarget === 'task') {
        await apiRequest('/tasks', {
          method: 'POST',
          headers: { 'content-type': 'application/json', accept: 'application/json' },
          body: JSON.stringify({ title: text }),
        })
        setCaptureBump(function bump(value) { return value + 1 })
        setCaptureText('')
        runtime.toast('success', '已加入收集箱')
      } else {
        try {
          await notes.createFolder('', '随记')
        } catch (error) {
          /* 目录已存在时忽略 */
        }
        const base = captureNoteName(text)
        let saved = ''
        let lastError = null
        for (let index = 0; index < 9; index += 1) {
          const name = base + (index === 0 ? '' : '(' + (index + 1) + ')') + '.md'
          try {
            await notesCreateApi('随记/' + name, text + '\n')
            saved = name
            lastError = null
            break
          } catch (error) {
            lastError = error
            const message = String((error && error.message) || '')
            if (!/存在|exist|conflict/i.test(message)) break
          }
        }
        if (lastError) throw lastError
        try {
          await notes.loadTree()
        } catch (error) {
          /* ignore */
        }
        setCaptureText('')
        runtime.toast('success', '已存为随记：' + saved)
      }
    } catch (error) {
      runtime.toast('error', (captureTarget === 'task' ? '创建失败：' : '保存失败：') + errorText(error))
    } finally {
      setCaptureSaving(false)
    }
  }

  // S2：Host 存储降级时给出常驻提示，避免用户以为“修改成功”。
  const hostBootstrap = (runtimeState.bootstrap && runtimeState.bootstrap.data) || null
  const degraded = !!(hostBootstrap && hostBootstrap.degraded === true)
  const storeBackend = hostBootstrap && hostBootstrap.backend ? String(hostBootstrap.backend) : 'unknown'

  const tabDefs = V2_TABS
  const content =
    tab === 'task'
      ? h(TaskTabV2, {
          runtime: runtime,
          refreshSignal: ((runtimeState.sse && runtimeState.sse.changedCount) || 0) + captureBump,
          quickAddSignal: quickAddSignal,
          narrow: narrow,
        })
      : tab === 'calendar'
        ? h(
            'div',
            { style: { flex: '1 1 auto', minHeight: 0, overflow: 'hidden', display: 'flex' } },
            typeof CalendarTabV2 === 'function'
              ? h(CalendarTabV2, { runtime: runtime, narrow: narrow })
              : h(V2MissingTab, { label: '日历' }),
          )
        : tab === 'habit'
          ? h(
              'div',
              { style: { flex: '1 1 auto', minHeight: 0, overflow: 'auto' } },
              typeof HabitTabV2 === 'function'
                ? h(HabitTabV2, { runtime: runtime, narrow: narrow })
                : h(V2MissingTab, { label: '习惯' }),
            )
          : h(
              'div',
              { style: { flex: '1 1 auto', minHeight: 0, minWidth: 0, overflow: 'hidden', display: 'flex', position: 'relative' } },
              typeof NotesTabV2 === 'function'
                ? h(NotesTabV2, { runtime: runtime, notes: notes, notesState: notesState, narrow: narrow })
                : h(V2MissingTab, { label: '笔记' }),
            )

  return h(
    'section',
    {
      'aria-label': 'LifeOS',
      'data-lifeos-v2': '1',
      style: {
        height: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        background: V2_T.surface.app,
        color: V2_T.text.primary,
        fontFamily: COLORS.fontFamily,
        paddingTop: TOP_CLEARANCE,
        minHeight: 0,
      },
    },
    h(
      'header',
      {
        style: {
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '0 16px',
          borderBottom: '1px solid ' + V2_T.border.subtle,
          background: V2_T.surface.shell,
          flex: '0 0 auto',
          minHeight: V2_T.line.header,
        },
      },
      h(
        'div',
        { style: { display: 'flex', alignItems: 'center', gap: 6, flex: '1 1 auto', minWidth: 0 } },
        tabDefs.map(function renderTab(def) {
          const active = tab === def.id
          return h(
            'button',
            {
              key: def.id,
              type: 'button',
              'data-v2-tab': def.id,
              'data-v2-active': active ? '1' : '0',
              onClick: function onClick() { setTab(def.id) },
              style: {
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '8px 15px',
                border: active ? '1px solid ' + V2_T.accent.line : '1px solid transparent',
                background: active ? V2_T.accent.soft : 'transparent',
                color: active ? V2_T.accent.base : V2_T.text.secondary,
                fontSize: v2fs(13),
                fontWeight: active ? 600 : 500,
                fontFamily: COLORS.fontFamily,
                borderRadius: V2_T.radius.md,
                cursor: 'pointer',
                position: 'relative',
                transition: 'background 120ms ease, color 120ms ease, border-color 120ms ease',
              },
            },
            h(V2TabIcon, { id: def.id }),
            def.label,
          )
        }),
      ),
      h(
        'div',
        { style: { display: 'flex', alignItems: 'center', gap: 4, flex: '0 0 auto' } },
        h(
          'button',
          {
            type: 'button',
            onClick: function quickCapture() { setCaptureOpen(true) },
            style: v2BtnStyle('soft', {
              gap: 7,
              height: 32,
              padding: '0 12px',
              borderRadius: V2_T.radius.md,
              background: V2_T.surface.panel2,
              border: '1px solid ' + V2_T.border.subtle,
              color: V2_T.text.primary,
            }),
            title: '快速记录',
          },
          h(V2Icon, { name: 'plus', size: 14 }),
          '快速记录',
          h('span', { style: { color: V2.faint, fontSize: v2fs(10), marginLeft: 2 } }, '⌘⇧Space'),
        ),
        h(
          'button',
          {
            type: 'button',
            onClick: openMoreMenu,
            style: v2BtnStyle('ghost'),
            title: '更多',
          },
          h(V2Icon, { name: 'more', size: 16 }),
        ),
      ),
    ),
    degraded
      ? h(
          'div',
          {
            role: 'status',
            style: {
              flex: '0 0 auto',
              padding: '7px 12px',
              background: V2_T.status.warnSoft,
              borderBottom: '1px solid ' + V2_T.status.warnLine,
              color: V2_T.status.warn,
              fontSize: v2fs(12),
              lineHeight: 1.5,
            },
          },
          '存储降级为只读模式（' + storeBackend + '）：当前修改不会保存。请检查数据目录/备份后完整重启 DSH。',
        )
      : null,
    h(
      'div',
      {
        'data-v2-content': '1',
        style: {
          flex: '1 1 auto',
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          overflow: 'hidden',
        },
      },
      content,
    ),
    captureOpen ? h(V2HostCaptureDialog, { onClose: closeCapture, onSaved: function onCaptured() { setCaptureBump(function bump(v) { return v + 1 }) } }) : null,
  )
}

/* V2 渲染失败时自动回退旧版面板，避免整个主面板白屏 */
class V2PanelBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error: error }
  }

  componentDidCatch(error) {
    try {
      window.__lifeosV2Crashed = String((error && error.message) || error || 'unknown')
    } catch (inner) {
      /* ignore */
    }
    try {
      console.error('[lifeos] V2 panel crashed', error)
    } catch (inner) {
      /* ignore */
    }
  }

  render() {
    if (!this.state.error) return this.props.children
    // S3：V2 崩溃必须给出可见提示，不允许静默回退/白屏。
    const message = String((this.state.error && this.state.error.message) || this.state.error || '未知错误')
    return h(
      'div',
      {
        style: {
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: V2_T.surface.app,
          color: V2_T.text.primary,
          fontFamily: COLORS.fontFamily,
          padding: 24,
          boxSizing: 'border-box',
        },
      },
      h(
        'div',
        {
          style: {
            maxWidth: 560,
            width: '100%',
            padding: 20,
            borderRadius: 12,
            border: '1px solid ' + V2.line,
            background: V2_T.surface.panel,
          },
        },
        h('div', { style: { fontSize: v2fs(16), fontWeight: 600, marginBottom: 8 } }, 'LifeOS 界面加载失败'),
        h(
          'div',
          { style: { fontSize: v2fs(13), color: V2.sub, lineHeight: 1.6, wordBreak: 'break-word' } },
          message,
        ),
        h(
          'div',
          { style: { display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' } },
          h(
            'button',
            {
              type: 'button',
              onClick: function reloadPage() {
                try {
                  window.location.reload()
                } catch (error) {
                  /* ignore */
                }
              },
              style: v2BtnStyle('primary'),
            },
            '刷新页面',
          ),
          h(
            'button',
            {
              type: 'button',
              onClick: function copyError() {
                try {
                  if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText('[LifeOS] ' + message)
                  }
                } catch (error) {
                  /* ignore */
                }
              },
              style: v2BtnStyle('ghost'),
            },
            '复制错误信息',
          ),
        ),
      ),
    )
  }
}

function LifeosMainV2() {
  return h(V2PanelBoundary, null, h(LifeosPanelV2))
}

/*
 * M6 浏览器自检：仅 clientSelfCheck=true 时由 V2 面板挂载后触发。
 * 验证 V2 外壳已挂载、四个 Tab 按钮齐全、逐个切换不崩溃、主内容存在；
 * 结果直接回传 /dev/client-report（phase=m6-selfcheck），供 M6f 门禁取证。
 */
async function runM6SelfCheck(force) {
  const steps = []
  const push = function (name, ok, detail) {
    steps.push({ name: name, ok: ok === true, detail: detail === undefined ? null : detail })
  }
  const wait = function (ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms)
    })
  }
  let flags = {}
  for (let attempt = 0; attempt < 6; attempt += 1) {
    try {
      const response = await fetch(apiUrl('/bootstrap'), { headers: { accept: 'application/json' } })
      const payload = await response.json()
      flags = (payload && payload.value && payload.value.flags) || {}
      if (flags && flags.clientSelfCheck === true) break
    } catch (error) {
      flags = {}
    }
    await wait(700)
  }
  if ((!flags || flags.clientSelfCheck !== true) && force !== true) return { skipped: true, reason: 'clientSelfCheck=false' }
  let root = null
  let buttons = []
  for (let attempt = 0; attempt < 10; attempt += 1) {
    root = document.querySelector('[data-lifeos-v2="1"]')
    buttons = Array.prototype.slice.call(document.querySelectorAll('[data-v2-tab]'))
    if (root && buttons.length === 4) break
    await wait(400)
  }
  try {
    push('v2.root', !!root, { mounted: !!root })
    push('v2.tabs', buttons.length === 4, {
      count: buttons.length,
      ids: buttons.map(function (item) { return item.getAttribute('data-v2-tab') }),
    })
    const saved = buttons.filter(function (item) { return item.getAttribute('data-v2-active') === '1' })[0]
    const savedId = saved ? saved.getAttribute('data-v2-tab') : ((window.__lifeosV2Debug && window.__lifeosV2Debug.getTab && window.__lifeosV2Debug.getTab()) || 'task')
    const setTabExternal = function (id) {
      const debug = window && window.__lifeosV2Debug
      if (debug && typeof debug.setTab === 'function') {
        try {
          debug.setTab(id)
          return 'debug'
        } catch (error) {
          /* fall through */
        }
      }
      const target = document.querySelector('[data-v2-tab="' + id + '"]')
      if (target) {
        try {
          target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }))
          return 'event'
        } catch (error) {
          /* fall through */
        }
        try {
          target.click()
          return 'click'
        } catch (error) {
          /* fall through */
        }
      }
      return 'missing'
    }
    const keywordsById = {
      task: ['任务', '收件箱', '今天'],
      calendar: ['日历', '周', '月', '今天'],
      habit: ['习惯'],
      notes: ['笔记', '日记'],
    }
    for (const id of ['task', 'calendar', 'habit', 'notes']) {
      if (!document.querySelector('[data-v2-tab="' + id + '"]')) {
        push('v2.tab.' + id, false, { reason: 'button missing' })
        continue
      }
      const via = setTabExternal(id)
      let active = null
      for (let probe = 0; probe < 12 && !active; probe += 1) {
        await wait(250)
        active = document.querySelector('[data-v2-tab="' + id + '"][data-v2-active="1"]')
      }
      const rootAlive = !!document.querySelector('[data-lifeos-v2="1"]')
      const buttonsAfter = document.querySelectorAll('[data-v2-tab]').length
      const persistedTab = (function () {
        try {
          return window.localStorage.getItem(V2_TAB_STORAGE_KEY)
        } catch (error) {
          return null
        }
      })()
      const crashed = !!(window && window.__lifeosV2Crashed)
      const contentEl = document.querySelector('[data-v2-content="1"]')
      const contentBlocks = contentEl ? contentEl.querySelectorAll('*').length : 0
      const keywords = keywordsById[id] || []
      let contentText = ''
      let keywordOk = false
      let errorVisible = false
      for (let probe = 0; probe < 8; probe += 1) {
        contentText = (document.querySelector('[data-v2-content="1"]') || {}).textContent || ''
        keywordOk = keywords.some(function match(word) { return contentText.indexOf(word) >= 0 })
        errorVisible = /加载失败|validation_failed|请求失败/.test(contentText)
        if (keywordOk && !errorVisible) break
        await wait(250)
      }
      push('v2.tab.' + id, !!active && rootAlive && !crashed && contentBlocks > 0 && keywordOk && !errorVisible, {
        via: via,
        active: !!active,
        rootAlive: rootAlive,
        buttonsAfter: buttonsAfter,
        persistedTab: persistedTab,
        crashed: crashed,
        contentBlocks: contentBlocks,
        keywordOk: keywordOk,
        errorVisible: errorVisible,
        textLength: contentText.length,
      })
    }
    setTabExternal(savedId)
    push('v2.noCrash', !(window && window.__lifeosV2Crashed), {
      crashed: (window && window.__lifeosV2Crashed) || null,
    })
    const ok = steps.every(function (step) { return step.ok })
    const report = {
      phase: 'm6-selfcheck',
      at: new Date().toISOString(),
      final: true,
      uiVersion: 'v2',
      manual: force === true,
      m6: { ok: ok, steps: steps },
    }
    try {
      await fetch(apiUrl('/dev/client-report'), {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(report),
      })
    } catch (error) {
      /* ignore report failure */
    }
    return { ok: ok, steps: steps }
  } catch (error) {
    const failure = { phase: 'm6-selfcheck', at: new Date().toISOString(), final: true, m6: { ok: false, error: String(error && error.message ? error.message : error) } }
    try {
      await fetch(apiUrl('/dev/client-report'), {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(failure),
      })
    } catch (inner) {
      /* ignore */
    }
    return { ok: false, error: failure.m6.error }
  }
}


/* ── 全局快速记录：草稿自动保存（#15） + 分类选择（#21） ── */
const V2_CAPTURE_DRAFT_KEY = 'lifeos.v2.captureDraft'
const V2_CAPTURE_CLASSIFY_KEY = 'lifeos.v2.captureClassify'
const V2_CAPTURE_WHEN_ITEMS = [
  { id: null, label: '不指定' },
  { id: 'today', label: '今天' },
  { id: 'tomorrow', label: '明天' },
  { id: 'next_week', label: '下周' },
]

/* M20 #3：快速记录的文本边界。上限与 Host 的 MAX_CAPTURE_CHARS（contract.js）一致，
   客户端提前拦下，避免 Host 返回 409 之后才告诉用户。 */
const V2_CAPTURE_MAX_CHARS = 20000
const V2_CAPTURE_WARN_RATIO = 0.9
const V2_CAPTURE_NOTICE_MS = 3000
const V2_CAPTURE_TEXT_MIN_HEIGHT = 96
const V2_CAPTURE_TEXT_MAX_HEIGHT = 240

/** 文本是否超过上限（超限时禁止提交）。 */
function v2CaptureTextTooLong(text) {
  return String(text || '').length > V2_CAPTURE_MAX_CHARS
}

/** 计数提示：临近或超过上限时只显示用量，拆分建议放在气泡里，避免重复。 */
function v2CaptureLengthHint(text) {
  const length = String(text || '').length
  if (length >= Math.floor(V2_CAPTURE_MAX_CHARS * V2_CAPTURE_WARN_RATIO)) {
    return '已用 ' + length + ' / ' + V2_CAPTURE_MAX_CHARS + ' 字'
  }
  return ''
}

/** 超限时的行动建议（气泡用）。 */
function v2CaptureLimitMessage() {
  return '超过 ' + V2_CAPTURE_MAX_CHARS + ' 字上限，请拆成多条，或先存为随记'
}

/** 归一化分类选择：只保留已知字段，避免脏 localStorage 影响提交。 */
function v2CaptureNormalizeClassify(value) {
  const source = value && typeof value === 'object' ? value : {}
  const when = V2_CAPTURE_WHEN_ITEMS.some(function match(item) { return item.id === source.when }) ? source.when : null
  const tags = Array.isArray(source.tags)
    ? source.tags
      .map(function normalizeTag(tag) {
        if (!tag || typeof tag !== 'object') return null
        const name = String(tag.name || '').trim()
        if (!name) return null
        return { id: typeof tag.id === 'string' && tag.id ? tag.id : null, name: name }
      })
      .filter(Boolean)
    : []
  return {
    listId: typeof source.listId === 'string' && source.listId ? source.listId : null,
    groupId: typeof source.groupId === 'string' && source.groupId ? source.groupId : null,
    tags: tags,
    when: when,
    time: /^\d{2}:\d{2}$/.test(String(source.time || '')) ? String(source.time) : '',
    open: source.open === true,
  }
}

function v2ReadCaptureClassify() {
  try {
    const raw = window.localStorage.getItem(V2_CAPTURE_CLASSIFY_KEY)
    if (!raw) return v2CaptureNormalizeClassify(null)
    return v2CaptureNormalizeClassify(JSON.parse(raw))
  } catch (error) {
    return v2CaptureNormalizeClassify(null)
  }
}

function v2WriteCaptureClassify(classify) {
  try {
    window.localStorage.setItem(V2_CAPTURE_CLASSIFY_KEY, JSON.stringify(v2CaptureNormalizeClassify(classify)))
  } catch (error) {
    /* 忽略写入失败 */
  }
}

function v2ReadCaptureDraft() {
  try {
    const raw = window.localStorage.getItem(V2_CAPTURE_DRAFT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed.text !== 'string') return null
    return {
      text: parsed.text,
      target: parsed.target === 'note' ? 'note' : 'task',
      classify: parsed.classify ? v2CaptureNormalizeClassify(parsed.classify) : null,
    }
  } catch (error) {
    return null
  }
}

function v2WriteCaptureDraft(draft) {
  try {
    window.localStorage.setItem(
      V2_CAPTURE_DRAFT_KEY,
      JSON.stringify({
        text: String(draft.text || ''),
        target: draft.target === 'note' ? 'note' : 'task',
        classify: v2CaptureNormalizeClassify(draft.classify),
      }),
    )
  } catch (error) {
    /* 忽略写入失败 */
  }
}

function v2ClearCaptureDraft() {
  try {
    window.localStorage.removeItem(V2_CAPTURE_DRAFT_KEY)
  } catch (error) {
    /* 忽略 */
  }
}

/* ── 快速记录的分类提交（#21） ── */

/** 分类里「今天/明天/下周」折算成本地日期键（自算，不依赖宿主全局日期函数）。 */
function v2CaptureDateKeyAfter(days) {
  const date = new Date()
  date.setDate(date.getDate() + (Number(days) || 0))
  const pad = function pad2(n) { return String(n).padStart(2, '0') }
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate())
}

function v2CaptureWhenDate(when) {
  if (!when) return null
  const days = when === 'today' ? 0 : when === 'tomorrow' ? 1 : when === 'next_week' ? 7 : null
  if (days === null) return null
  return v2CaptureDateKeyAfter(days)
}

function v2CaptureLocalDateTimeIso(dateKey, time) {
  const parts = String(dateKey || '').split('-').map(Number)
  const hm = String(time || '').split(':').map(Number)
  if (parts.length !== 3 || parts.some(function bad(n) { return !Number.isFinite(n) })) return null
  const date = new Date(parts[0], parts[1] - 1, parts[2], Number.isFinite(hm[0]) ? hm[0] : 0, Number.isFinite(hm[1]) ? hm[1] : 0, 0, 0)
  if (Number.isNaN(date.getTime())) return null
  return date.toISOString()
}

/** 标签按名称解析：已有就用，没有就建。 */
async function v2CaptureResolveTags(tags, knownTags) {
  const ids = []
  for (const tag of Array.isArray(tags) ? tags : []) {
    const name = String(tag && tag.name ? tag.name : '').trim()
    if (!name) continue
    if (tag.id) {
      if (ids.indexOf(tag.id) < 0) ids.push(tag.id)
      continue
    }
    const known = (Array.isArray(knownTags) ? knownTags : []).find(function find(item) {
      return String(item.name || '').toLowerCase() === name.toLowerCase()
    })
    if (known && known.id) {
      if (ids.indexOf(known.id) < 0) ids.push(known.id)
      continue
    }
    const created = await apiRequest('/tags', { method: 'POST', body: JSON.stringify({ name: name }) })
    const id = created && (created.tag ? created.tag.id : created.id)
    if (id && ids.indexOf(id) < 0) ids.push(id)
  }
  return ids
}

function v2CaptureGroupName(meta, listId, groupId) {
  if (!groupId) return ''
  const group = ((meta && meta.groups) || []).find(function find(g) {
    return g.id === groupId && (!listId || g.listId === listId)
  })
  return group ? group.name : ''
}

function v2CaptureListName(meta, listId) {
  if (!listId) return '收集箱'
  const list = ((meta && meta.lists) || []).find(function find(item) {
    return item.id === listId
  })
  return list ? list.name : '收集箱'
}

function v2CaptureSummary(classify, meta) {
  const parts = []
  const groupName = v2CaptureGroupName(meta, classify.listId, classify.groupId)
  if (classify.listId || groupName) {
    parts.push(groupName ? v2CaptureListName(meta, classify.listId) + ' / ' + groupName : v2CaptureListName(meta, classify.listId))
  }
  if (classify.when) {
    const whenLabel = V2_CAPTURE_WHEN_ITEMS.find(function find(item) { return item.id === classify.when })
    parts.push((whenLabel ? whenLabel.label : '') + (classify.time ? ' ' + classify.time : ''))
  }
  if (classify.tags.length) parts.push(classify.tags.map(function tag(item) { return '#' + item.name }).join(' '))
  return parts.join(' · ')
}

/** 按分类创建收集箱任务；未选择分类时等价于原来的「直接进收集箱」。 */
async function v2CaptureSubmitTask(text, classify, meta) {
  const body = { title: text }
  if (classify.listId) body.listId = classify.listId
  if (classify.groupId) body.groupId = classify.groupId
  const tagIds = await v2CaptureResolveTags(classify.tags, meta && meta.tags)
  if (tagIds.length) body.tagIds = tagIds
  const dateKey = v2CaptureWhenDate(classify.when)
  if (dateKey) {
    if (classify.time) {
      const iso = v2CaptureLocalDateTimeIso(dateKey, classify.time)
      if (iso) body.scheduledStartAt = iso
      else body.scheduledDate = dateKey
    } else {
      body.scheduledDate = dateKey
    }
  }
  await apiRequest('/tasks', { method: 'POST', body: JSON.stringify(body) })
  const summary = v2CaptureSummary(classify, meta)
  return { kind: 'task', label: summary ? '已加入' + summary : '已加入收集箱' }
}

/* ── 全局快速记录浮层（DSH 对话页也使用 V2 样式与提交语义） ── */
function V2HostCaptureDialog(props) {
  const closeCallback = props && typeof props.onClose === 'function' ? props.onClose : null
  const savedCallback = props && typeof props.onSaved === 'function' ? props.onSaved : null
  const initialDraft = v2ReadCaptureDraft()
  const [target, setTarget] = useState(initialDraft && initialDraft.target === 'note' ? 'note' : 'task')
  const [text, setText] = useState(initialDraft && initialDraft.text ? initialDraft.text : '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [hintPulse, setHintPulse] = useState(false)
  const [shakeOffset, setShakeOffset] = useState(0)
  const [notice, setNotice] = useState(null)
  /* M20 #3：把实测高度存进 state，重渲染后仍保持自增高结果 */
  const [textHeight, setTextHeight] = useState(0)
  const noticeTimerRef = useRef(null)
  const shakeFrameRef = useRef(0)
  const [draftRestored] = useState(!!(initialDraft && initialDraft.text.trim()))
  const [classify, setClassify] = useState(function initClassify() {
    const remembered = v2ReadCaptureClassify()
    const fromDraft = initialDraft && initialDraft.classify ? initialDraft.classify : null
    if (!fromDraft) return remembered
    return Object.assign({}, remembered, fromDraft, { open: remembered.open === true })
  })
  const [meta, setMeta] = useState({ loaded: false, loading: false, lists: [], groups: [], tags: [], error: '' })
  const [tagDraft, setTagDraft] = useState('')
  const textareaRef = useRef(null)

  useEffect(function persistDraft() {
    if (String(text || '').trim()) v2WriteCaptureDraft({ text: text, target: target, classify: classify })
    else v2ClearCaptureDraft()
  }, [text, target, classify])

  useEffect(function persistClassify() {
    v2WriteCaptureClassify(classify)
  }, [classify])

  useEffect(function focusOnOpen() {
    const timer = setTimeout(function focusLater() {
      try {
        if (textareaRef.current) {
          textareaRef.current.focus()
          autoGrowTextarea(textareaRef.current)
        }
      } catch (inner) {
        /* ignore */
      }
    }, 30)
    return function cleanup() {
      try {
        clearTimeout(timer)
      } catch (inner) {
        /* ignore */
      }
    }
  }, [])

  function close() {
    try {
      if (closeCallback) closeCallback()
      else runtime.closeOverlay()
    } catch (error) {
      /* ignore */
    }
  }

  /* M20 #3：3 秒气泡（role=status）——长文按 Enter、超限都走这里，不新增常驻文案。 */
  function showNotice(kind, message) {
    setNotice({ kind: kind, message: message })
    try {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current)
    } catch (inner) {
      /* ignore */
    }
    noticeTimerRef.current = setTimeout(function clearNotice() {
      noticeTimerRef.current = null
      setNotice(null)
    }, V2_CAPTURE_NOTICE_MS)
  }

  /* M20 #3：抖动用 rAF 衰减位移，不引入 CSS keyframes（客户端没有全局样式表）。 */
  function shakeOnce() {
    const startedAt = Date.now()
    const duration = 320
    try {
      if (shakeFrameRef.current) cancelAnimationFrame(shakeFrameRef.current)
    } catch (inner) {
      /* ignore */
    }
    function step() {
      const elapsed = Date.now() - startedAt
      if (elapsed >= duration) {
        shakeFrameRef.current = 0
        setShakeOffset(0)
        return
      }
      const progress = elapsed / duration
      const amplitude = 6 * (1 - progress)
      setShakeOffset(Math.round(Math.sin(progress * Math.PI * 6) * amplitude))
      shakeFrameRef.current = requestAnimationFrame(step)
    }
    shakeFrameRef.current = requestAnimationFrame(step)
  }

  /* M20 #3：文本域自增高（96–240px），只改行高不改受控值。 */
  function autoGrowTextarea(element) {
    if (!element || !element.style) return
    try {
      element.style.height = 'auto'
      const next = Math.max(V2_CAPTURE_TEXT_MIN_HEIGHT, Math.min(V2_CAPTURE_TEXT_MAX_HEIGHT, element.scrollHeight))
      element.style.height = next + 'px'
      setTextHeight(next)
    } catch (inner) {
      /* ignore */
    }
  }

  useEffect(function cleanupNoticeTimers() {
    return function cleanup() {
      try {
        if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current)
      } catch (inner) {
        /* ignore */
      }
      try {
        if (shakeFrameRef.current) cancelAnimationFrame(shakeFrameRef.current)
      } catch (inner) {
        /* ignore */
      }
    }
  }, [])

  function updateClassify(patch) {
    setClassify(function merge(current) {
      return v2CaptureNormalizeClassify(Object.assign({}, current, patch))
    })
  }

  async function loadCaptureMeta() {
    setMeta(function markLoading(current) {
      return Object.assign({}, current, { loading: true })
    })
    try {
      const listsValue = await apiRequest('/lists')
      const tagsValue = await apiRequest('/tags')
      const lists = (listsValue && listsValue.items) || []
      const tags = (tagsValue && tagsValue.items) || []
      const groupLists = await Promise.all(
        lists.map(async function loadGroups(list) {
          try {
            const value = await apiRequest('/lists/' + encodeURIComponent(list.id) + '/groups')
            return ((value && value.items) || []).map(function attach(g) {
              return Object.assign({}, g, { listId: list.id })
            })
          } catch (inner) {
            return []
          }
        }),
      )
      setMeta({
        loaded: true,
        loading: false,
        lists: lists,
        tags: tags,
        groups: [].concat.apply([], groupLists),
        error: '',
      })
    } catch (error) {
      setMeta(function markError(current) {
        return Object.assign({}, current, { loaded: true, loading: false, error: errorText(error) })
      })
    }
  }

  function toggleClassifyPanel() {
    const next = classify.open !== true
    updateClassify({ open: next })
    if (next && !meta.loaded && !meta.loading) loadCaptureMeta()
  }

  function addTagDraft() {
    const name = String(tagDraft || '').trim().replace(/^#/, '')
    if (!name) return
    const exists = classify.tags.some(function same(tag) {
      return tag.name === name
    })
    if (!exists) {
      const known = meta.tags.find(function find(t) {
        return String(t.name || '').toLowerCase() === name.toLowerCase()
      })
      updateClassify({ tags: classify.tags.concat([{ id: known ? known.id : null, name: name }]) })
    }
    setTagDraft('')
  }

  function toggleTag(tag) {
    const picked = classify.tags.some(function has(item) {
      return item.name === tag.name
    })
    updateClassify({
      tags: picked
        ? classify.tags.filter(function drop(item) {
          return item.name !== tag.name
        })
        : classify.tags.concat([{ id: tag.id, name: tag.name }]),
    })
  }

  async function submit() {
    const value = String(text || '').trim()
    if (saving) return
    if (v2CaptureTextTooLong(text)) {
      /* M20 #3：超限先抖动 + 气泡，不把 409 留给 Host */
      shakeOnce()
      showNotice('error', v2CaptureLimitMessage())
      return
    }
    if (!value) return
    setSaving(true)
    setError('')
    try {
      const result =
        target === 'task'
          ? await v2CaptureSubmitTask(value, classify, meta)
          : await lifeosQuickCaptureSubmit(value, target)
      if (result && result.label) runtime.toast('success', result.label)
      if (savedCallback) {
        try {
          savedCallback(result)
        } catch (inner) {
          /* ignore */
        }
      }
      v2ClearCaptureDraft()
      close()
    } catch (error) {
      setError(errorText(error))
      runtime.toast('error', '保存失败：' + errorText(error))
    } finally {
      setSaving(false)
    }
  }

  function onKeyDown(event) {
    if (event.nativeEvent && event.nativeEvent.isComposing) return
    if (event.isComposing) return
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
      return
    }
    if (event.key !== 'Enter') return
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault()
      submit()
      return
    }
    if (event.shiftKey) return
    if (String(text || '').length > 30) {
      // 长内容 Enter 不会立即保存：给 3 秒气泡，说明 Shift+Enter 换行 / Ctrl+Enter 立即保存
      setHintPulse(true)
      showNotice('info', '内容较长：Shift+Enter 换行，Ctrl/⌘+Enter 立即保存')
      setTimeout(function stopPulse() {
        setHintPulse(false)
      }, V2_CAPTURE_NOTICE_MS)
      return
    }
    event.preventDefault()
    submit()
  }

  function renderClassifyPanel() {
    const panelStyle = {
      marginTop: 2,
      padding: '10px 12px',
      borderRadius: 10,
      border: '1px solid ' + V2.line,
      background: V2_T.surface.hover,
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
    }
    const labelStyle = { fontSize: v2fs(11), color: V2.faint, marginBottom: 4 }
    const selectStyle = v2InputStyle({
      fontSize: v2fs(12),
      padding: '3px 8px',
      height: 28,
      background: V2_T.surface.input,
      border: '1px solid ' + V2_T.border.subtle,
      borderRadius: V2_T.radius.sm,
    })
    if (meta.loading && !meta.loaded) {
      return h('div', { style: Object.assign({}, panelStyle, { color: V2.sub }) }, '正在读取清单与标签…')
    }
    if (meta.error) {
      return h('div', { style: Object.assign({}, panelStyle, { color: V2.danger }) }, '分类信息加载失败：' + meta.error)
    }
    const groupOptions = meta.groups.filter(function ofList(group) {
      return !classify.listId || group.listId === classify.listId
    })
    const pickedNames = classify.tags.map(function name(tag) { return tag.name })
    const suggestionTags = meta.tags
      .filter(function available(tag) { return pickedNames.indexOf(tag.name) < 0 })
      .slice(0, 8)
    return h(
      'div',
      { style: panelStyle },
      h(
        'div',
        { style: { display: 'flex', gap: 10 } },
        h(
          'div',
          { style: { flex: '1 1 0', minWidth: 0 } },
          h('div', { style: labelStyle }, '清单'),
          h(
            'select',
            {
              value: classify.listId || '',
              'aria-label': '清单',
              onChange: function onChange(event) {
                updateClassify({ listId: event.target.value || null, groupId: null })
              },
              style: Object.assign({}, selectStyle, { width: '100%' }),
            },
            h('option', { value: '' }, '收集箱'),
            meta.lists.map(function map(list) {
              return h('option', { key: list.id, value: list.id }, list.name)
            }),
          ),
        ),
        h(
          'div',
          { style: { flex: '1 1 0', minWidth: 0 } },
          h('div', { style: labelStyle }, '分组'),
          h(
            'select',
            {
              value: classify.groupId || '',
              'aria-label': '分组',
              disabled: groupOptions.length === 0,
              onChange: function onChange(event) {
                updateClassify({ groupId: event.target.value || null })
              },
              style: Object.assign({}, selectStyle, { width: '100%' }),
            },
            h('option', { value: '' }, groupOptions.length ? '不分组' : '该清单没有分组'),
            groupOptions.map(function map(group) {
              return h('option', { key: group.id, value: group.id }, group.name)
            }),
          ),
        ),
      ),
      h(
        'div',
        null,
        h('div', { style: labelStyle }, '时间'),
        h(
          'div',
          { style: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' } },
          h(
            'div',
            { style: { display: 'flex', gap: 2, border: '1px solid ' + V2.line, borderRadius: 8, padding: 2 } },
            V2_CAPTURE_WHEN_ITEMS.map(function map(item) {
              const active = classify.when === item.id
              return h(
                'button',
                {
                  key: item.id || 'none',
                  type: 'button',
                  onClick: function onClick() {
                    updateClassify({ when: item.id })
                  },
                  style: {
                    padding: '3px 8px',
                    borderRadius: 6,
                    border: 'none',
                    cursor: 'pointer',
                    background: active ? V2.hover : 'transparent',
                    color: active ? V2.text : V2.sub,
                    fontFamily: COLORS.fontFamily,
                    fontSize: v2fs(12),
                  },
                },
                item.label,
              )
            }),
          ),
          h('input', {
            type: 'time',
            value: classify.time,
            'aria-label': '具体时间',
            disabled: !classify.when,
            onChange: function onChange(event) {
              updateClassify({ time: event.target.value })
            },
            style: Object.assign({}, selectStyle, { width: 92, opacity: classify.when ? 1 : 0.45 }),
          }),
        ),
      ),
      h(
        'div',
        null,
        h('div', { style: labelStyle }, '标签'),
        classify.tags.length
          ? h(
            'div',
            { style: { display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 } },
            classify.tags.map(function picked(tag) {
              return h(
                'span',
                {
                  key: 'picked-' + tag.name,
                  style: {
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: v2fs(11),
                    padding: '2px 8px',
                    borderRadius: V2_T.radius.pill,
                    background: V2_T.accent.soft,
                    border: '1px solid ' + V2_T.accent.line,
                    color: V2.text,
                  },
                },
                '#' + tag.name,
                h('button', {
                  type: 'button',
                  title: '移除标签',
                  onClick: function onClick() {
                    updateClassify({
                      tags: classify.tags.filter(function keep(item) { return item.name !== tag.name }),
                    })
                  },
                  style: { border: 'none', background: 'transparent', color: V2.sub, cursor: 'pointer', padding: 0, fontSize: v2fs(11) },
                }, '×'),
              )
            }),
          )
          : null,
        h('input', {
          type: 'text',
          value: tagDraft,
          'aria-label': '新标签',
          placeholder: '输入标签名，Enter 添加',
          onChange: function onChange(event) {
            setTagDraft(event.target.value)
          },
          onKeyDown: function onKeyDown(event) {
            if (event.key !== 'Enter') return
            event.preventDefault()
            event.stopPropagation()
            addTagDraft()
          },
          style: Object.assign({}, selectStyle, { width: '100%' }),
        }),
        suggestionTags.length
          ? h(
            'div',
            { style: { display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 } },
            suggestionTags.map(function suggest(tag) {
              return h('button', {
                key: 'suggest-' + tag.id,
                type: 'button',
                onClick: function onClick() { toggleTag(tag) },
                style: {
                  padding: '2px 8px',
                  borderRadius: V2_T.radius.pill,
                  border: '1px solid ' + V2_T.border.subtle,
                  background: 'transparent',
                  color: V2.text.secondary,
                  cursor: 'pointer',
                  fontSize: v2fs(11),
                  fontFamily: COLORS.fontFamily,
                },
              }, '#' + tag.name)
            }),
          )
          : null,
      ),
    )
  }

  return h(
    'div',
    {
      style: {
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: (typeof TOP_CLEARANCE === 'number' ? TOP_CLEARANCE : 0) + 60,
        paddingLeft: 16,
        paddingRight: 16,
        background: V2_T.surface.overlay,
      },
      onMouseDown: function onMouseDown(event) {
        if (event.target === event.currentTarget) close()
      },
    },
    h(
      'div',
      {
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': '快速记录',
        style: {
          width: 'min(560px,92vw)',
          background: V2_T.surface.panel2,
          border: '1px solid ' + V2.line,
          borderRadius: 12,
          boxShadow: V2_T.shadow.pop,
          padding: '14px 16px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          transform: shakeOffset ? 'translateX(' + shakeOffset + 'px)' : 'none',
        },
      },
      h(
        'div',
        { style: { display: 'flex', alignItems: 'center', gap: 8 } },
        h('div', { style: { fontSize: v2fs(13), fontWeight: 600, color: V2.text, flex: '1 1 auto' } }, '快速记录'),
        h(
          'span',
          { title: 'Enter 保存；Shift+Enter 换行；Ctrl+Enter 立即保存；关闭后草稿会保留', 'aria-label': '输入规则', style: { width: 20, height: 20, borderRadius: 10, border: '1px solid ' + V2.line, color: V2.sub, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: v2fs(11), cursor: 'help' } },
          'i',
        ),
        h(
          'button',
          {
            type: 'button',
            title: '关闭',
            onClick: close,
            style: { width: 24, height: 24, border: 'none', background: 'transparent', color: V2.faint, cursor: 'pointer', fontSize: v2fs(16) },
          },
          '×',
        ),
      ),
      h(
        'div',
        { style: { display: 'flex', gap: 2, border: '1px solid ' + V2.line, borderRadius: 8, padding: 2, alignSelf: 'flex-start' } },
        [
          { id: 'task', label: '收集箱任务', icon: 'inbox' },
          { id: 'note', label: '随记', icon: 'text' },
        ].map(function renderTarget(item) {
          const active = target === item.id
          return h(
            'button',
            {
              key: item.id,
              type: 'button',
              onClick: function onClick() {
                setTarget(item.id)
              },
              style: {
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '5px 10px',
                borderRadius: 7,
                border: 'none',
                cursor: 'pointer',
                background: active ? V2.hover : 'transparent',
                color: active ? V2.text : V2.sub,
                fontFamily: COLORS.fontFamily,
                fontSize: v2fs(12),
              },
            },
            h(V2Icon, { name: item.icon, size: 13 }),
            item.label,
          )
        }),
      ),
      target === 'task'
        ? h(
          'div',
          { style: { display: 'flex', alignItems: 'center', gap: 8, minHeight: 24 } },
          h(
            'button',
            {
              type: 'button',
              onClick: toggleClassifyPanel,
              'aria-expanded': classify.open === true ? 'true' : 'false',
              title: '选择清单、分组、标签与时间',
              style: Object.assign({}, v2BtnStyle('ghost'), {
                padding: '2px 8px',
                fontSize: v2fs(12),
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                color: v2CaptureSummary(classify, meta) ? V2.text : V2.sub,
              }),
            },
            h(V2Icon, { name: 'filter', size: 12 }),
            v2CaptureSummary(classify, meta) || '分类',
            h(V2Icon, { name: classify.open ? 'chevronDown' : 'chevronRight', size: 11 }),
          ),
          v2CaptureSummary(classify, meta)
            ? h('button', {
              type: 'button',
              title: '清除分类',
              onClick: function onClick() {
                updateClassify({ listId: null, groupId: null, tags: [], when: null, time: '' })
              },
              style: Object.assign({}, v2BtnStyle('ghost'), { padding: '2px 6px', fontSize: v2fs(11) }),
            }, '清除')
            : null,
        )
        : null,
      target === 'task' && classify.open === true ? renderClassifyPanel() : null,
      h('textarea', {
        ref: textareaRef,
        autoFocus: true,
        value: text,
        rows: 4,
        placeholder: target === 'task' ? '记一条任务，Enter 保存；Shift+Enter 换行' : '随手记点什么，Enter 保存（长文用 Shift+Enter 换行，Ctrl+Enter 立即保存）',
        onChange: function onChange(event) {
          setText(event.target.value)
          autoGrowTextarea(event.target)
        },
        onKeyDown: onKeyDown,
        style: v2InputStyle({
          height: textHeight ? textHeight + 'px' : V2_CAPTURE_TEXT_MIN_HEIGHT,
          minHeight: V2_CAPTURE_TEXT_MIN_HEIGHT,
          maxHeight: V2_CAPTURE_TEXT_MAX_HEIGHT,
          overflowY: 'auto',
          marginTop: 2,
          padding: '9px 11px',
          border: '1px solid ' + V2.line,
          borderRadius: 8,
          background: V2_T.surface.hover,
          resize: 'vertical',
          fontFamily: COLORS.fontFamily,
          lineHeight: 1.6,
        }),
      }),
      error ? h('div', { style: { fontSize: v2fs(11), color: V2.danger, lineHeight: '17px' } }, error) : null,
      notice
        ? h(
          'div',
          {
            role: 'status',
            'aria-live': 'polite',
            style: {
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 9px',
              borderRadius: 8,
              fontSize: v2fs(11),
              lineHeight: '16px',
              color: notice.kind === 'error' ? V2.danger : V2.text,
              background: notice.kind === 'error' ? V2_T.status.dangerSoft : V2_T.accent.soft,
              border: '1px solid ' + (notice.kind === 'error' ? V2_T.status.dangerLine : V2_T.accent.line),
            },
          },
          h(V2Icon, { name: notice.kind === 'error' ? 'flag' : 'bell', size: 12 }),
          notice.message,
        )
        : null,
      v2CaptureLengthHint(text)
        ? h('div', {
          style: {
            fontSize: v2fs(11),
            lineHeight: '16px',
            color: v2CaptureTextTooLong(text) ? V2.danger : V2.faint,
            textAlign: 'right',
          },
        }, v2CaptureLengthHint(text))
        : null,
      draftRestored && !error
        ? h('div', { style: { fontSize: v2fs(11), color: V2.faint, lineHeight: '16px' } }, '已恢复上次未发送的草稿')
        : null,
      h(
        'div',
        { style: { display: 'flex', alignItems: 'center', gap: 8, fontSize: v2fs(11), color: hintPulse ? V2.accent : V2.faint } },
        h('span', null, 'Enter 保存 · Shift+Enter 换行' + (hintPulse ? ' · 内容较长，请用 Shift+Enter 换行' : '')),
        h('span', { style: { flex: '1 1 auto' } }),
        h('button', { type: 'button', onClick: close, style: v2BtnStyle('ghost') }, '取消'),
        h(
          'button',
          {
            type: 'button',
            disabled: saving,
            onClick: submit,
            style: Object.assign({}, v2BtnStyle('primary'), hintPulse ? { boxShadow: '0 0 0 2px ' + V2_T.accent.soft } : null),
          },
          saving ? '保存中…' : '保存',
        ),
      ),
    ),
  )
}
