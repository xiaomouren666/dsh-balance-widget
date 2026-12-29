window.__ModuleLoader__.load({
  id: '@local/dsh-balance-widget',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useRef, useState } = React

    const NS = 'dshBalanceWidget'
    const zh = {
      balanceLabel: '当前余额',
      todayUsed: '今日已用',
      usageShare: '占今日期初余额 {percent}',
      openingBalanceShort: '期初 {amount}',
      bonusIncluded: '含赠金 {amount}',
      progressAria: '今日已用 {used}，占今日期初余额的 {percent}',
      progressAriaZero: '今日暂无余额消耗',
      ratioHint: '今日已用 {used}，占今日期初余额 {opening} 的 {percent}。期初余额 = 当前余额 + 今日已用。',
      balanceBreakdown: '当前余额 {total}（充值 {toppedUp} + 赠金 {bonus}）',
      refresh: '刷新余额',
      refreshing: '正在刷新余额…',
      refreshFailed: '刷新失败，点击重试',
      staleNotice: '更新失败 · 数据截至 {time}',
      refreshedAnnouncement: '余额与今日用量已更新（{time}）',
      balanceRefreshedAnnouncement: '余额已更新（{time}）；今日用量暂不可用',
      loading: '正在读取余额…',
      balanceUnavailable: '余额暂时无法读取',
      balanceUnavailableHint: '点击刷新重试',
      usageUnavailable: '今日用量暂不可用',
      usageUnavailableHint: '余额已更新，但今日用量读取失败。点击刷新重试。',
      railTitle: '当前余额 {balance} · 今日已用 {used}（占今日期初余额 {percent}）',
      railTitleUnavailable: '当前余额 {balance} · 今日用量暂不可用',
      railLoading: '正在读取余额…',
      railError: '余额暂时无法读取，展开侧边栏后重试',
    }
    const en = {
      balanceLabel: 'Current balance',
      todayUsed: 'Used today',
      usageShare: '{percent} of today’s starting balance',
      openingBalanceShort: 'Start balance {amount}',
      bonusIncluded: 'Includes {amount} bonus',
      progressAria: 'Spent {used} today, {percent} of today’s starting balance',
      progressAriaZero: 'No balance used today',
      ratioHint: 'Spent {used} today, {percent} of today’s starting balance of {opening}. Starting balance = current balance + today’s spend.',
      balanceBreakdown: 'Current balance {total} (topped up {toppedUp} + granted {bonus})',
      refresh: 'Refresh balance',
      refreshing: 'Refreshing balance…',
      refreshFailed: 'Refresh failed. Click to retry',
      staleNotice: 'Update failed · Data as of {time}',
      refreshedAnnouncement: 'Balance and today’s usage updated ({time})',
      balanceRefreshedAnnouncement: 'Balance updated ({time}); today’s usage is unavailable',
      loading: 'Loading balance…',
      balanceUnavailable: 'Balance unavailable right now',
      balanceUnavailableHint: 'Click refresh to try again',
      usageUnavailable: 'Today’s usage is unavailable',
      usageUnavailableHint: 'The balance is up to date, but today’s usage could not be read. Click refresh to retry.',
      railTitle: 'Current balance {balance} · Used today {used} ({percent} of today’s starting balance)',
      railTitleUnavailable: 'Current balance {balance} · Today’s usage is unavailable',
      railLoading: 'Loading balance…',
      railError: 'Balance unavailable right now. Expand the sidebar to retry.',
    }

    const CSS = [
      '.dsh-bw-root{flex:1 1 auto;min-width:0;box-sizing:border-box;margin:0 10px 8px;font-family:inherit;text-align:left;}',
      '.dsh-bw-card{position:relative;display:flex;flex-direction:column;gap:6px;box-sizing:border-box;padding:11px 12px 10px;border:1px solid var(--dsw-alias-border-l1);border:1px solid color-mix(in srgb,var(--dsw-alias-border-l2) 72%,transparent);border-radius:14px;background:var(--dsw-alias-bg-layer-2);background:linear-gradient(155deg,color-mix(in srgb,var(--dsw-alias-brand-primary) 7%,var(--dsw-alias-bg-layer-2)) 0%,var(--dsw-alias-bg-layer-2) 58%);box-shadow:0 1px 2px color-mix(in srgb,var(--dsw-alias-label-primary) 9%,transparent);color:var(--dsw-alias-label-primary);}',
      '.dsh-bw-header{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:28px;}',
      '.dsh-bw-heading{display:inline-flex;align-items:center;gap:6px;min-width:0;}',
      '.dsh-bw-mark{display:inline-flex;align-items:center;justify-content:center;flex:none;width:22px;height:22px;border-radius:7px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 14%,transparent);color:var(--dsw-alias-brand-primary);}',
      '.dsh-bw-mark[data-error="true"]{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 13%,transparent);color:var(--dsw-alias-state-error-primary);}',
      '.dsh-bw-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;line-height:18px;font-weight:500;letter-spacing:.02em;color:var(--dsw-alias-label-secondary);}',
      '.dsh-bw-refresh{display:inline-flex;align-items:center;justify-content:center;flex:none;width:28px;height:28px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;transition:background-color .15s ease,color .15s ease;}',
      '.dsh-bw-refresh:hover:not(:disabled):not([aria-disabled="true"]){background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);color:var(--dsw-alias-label-primary);}',
      '.dsh-bw-refresh:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px;}',
      '.dsh-bw-refresh:disabled,.dsh-bw-refresh[aria-disabled="true"]{cursor:default;opacity:.62;}',
      '.dsh-bw-refresh[data-tone="warn"]{color:var(--dsw-alias-state-warn-primary);}',
      '.dsh-bw-refresh[data-tone="error"]{color:var(--dsw-alias-state-error-primary);}',
      '.dsh-bw-refresh svg{display:block;}',
      '.dsh-bw-spin{animation:dsh-bw-spin .8s linear infinite;transform-origin:50% 50%;}',
      '.dsh-bw-amount{font-size:24px;line-height:30px;font-weight:600;letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-primary);overflow-wrap:anywhere;}',
      '.dsh-bw-usage{display:flex;align-items:baseline;justify-content:space-between;gap:8px;min-width:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);}',
      '.dsh-bw-usage-label{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.dsh-bw-usage-value{flex:none;font-size:13px;line-height:18px;font-weight:600;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums;white-space:nowrap;}',
      '.dsh-bw-bar{position:relative;width:100%;height:6px;border-radius:999px;overflow:hidden;background:color-mix(in srgb,var(--dsw-alias-label-primary) 11%,transparent);}',
      '.dsh-bw-fill{display:block;height:100%;border-radius:inherit;background:var(--dsw-alias-brand-primary);transition:width .35s ease,background-color .2s ease;}',
      '.dsh-bw-card[data-tone="warn"] .dsh-bw-fill{background:var(--dsw-alias-state-warn-primary);}',
      '.dsh-bw-card[data-tone="error"] .dsh-bw-fill{background:var(--dsw-alias-state-error-primary);}',
      '.dsh-bw-foot{display:flex;align-items:baseline;flex-wrap:wrap;justify-content:space-between;gap:2px 8px;min-width:0;font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;white-space:normal;}',
      '.dsh-bw-foot-main{min-width:0;overflow-wrap:break-word;}',
      '.dsh-bw-foot-side{flex:none;margin-left:auto;white-space:nowrap;}',
      '.dsh-bw-stale{display:flex;align-items:center;gap:5px;font-size:11px;line-height:16px;color:var(--dsw-alias-state-warn-primary);}',
      '.dsh-bw-stale svg{flex:none;}',
      '.dsh-bw-card[data-stale="true"] .dsh-bw-amount,.dsh-bw-card[data-stale="true"] .dsh-bw-usage,.dsh-bw-card[data-stale="true"] .dsh-bw-bar,.dsh-bw-card[data-stale="true"] .dsh-bw-foot{opacity:.68;}',
      '.dsh-bw-usage-unavailable{display:flex;align-items:center;gap:6px;font-size:12px;line-height:18px;color:var(--dsw-alias-state-warn-primary);}',
      '.dsh-bw-usage-unavailable svg{flex:none;}',
      '.dsh-bw-usage-hint{margin-top:-2px;font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);}',
      '.dsh-bw-error-hint{padding-bottom:2px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);}',
      '.dsh-bw-skeleton{gap:7px;min-height:142px;}',
      '.dsh-bw-sk-row{display:flex;align-items:center;justify-content:space-between;gap:8px;}',
      '.dsh-bw-sk{display:block;flex:none;border-radius:6px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 11%,transparent);animation:dsh-bw-pulse 1.4s ease-in-out infinite;}',
      '.dsh-bw-sk-mark{width:22px;height:22px;border-radius:7px;}',
      '.dsh-bw-sk-label{width:64px;height:10px;margin-right:auto;}',
      '.dsh-bw-sk-val{width:24px;height:10px;}',
      '.dsh-bw-sk-amount{width:112px;height:24px;}',
      '.dsh-bw-sk-small{width:86px;height:10px;}',
      '.dsh-bw-sk-percent{width:46px;height:10px;}',
      '.dsh-bw-sk-bar{width:100%;height:6px;border-radius:999px;}',
      '.dsh-bw-sk-foot{width:98px;height:8px;}',
      '.dsh-bw-rail-wrap{display:flex;align-items:center;justify-content:center;padding:0 0 4px;}',
      '.dsh-bw-rail{position:relative;display:inline-flex;align-items:center;justify-content:center;flex:none;width:36px;height:36px;padding:0;border:0;border-radius:50%;background:transparent;color:var(--dsw-alias-brand-primary);font:inherit;}',
      'button.dsh-bw-rail{cursor:pointer;}',
      'button.dsh-bw-rail:hover .dsh-bw-rail-glyph{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,var(--dsw-alias-bg-layer-2));}',
      'button.dsh-bw-rail:disabled,button.dsh-bw-rail[aria-disabled="true"]{cursor:default;opacity:.62;}',
      '.dsh-bw-rail:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px;}',
      '.dsh-bw-rail[data-tone="warn"]{color:var(--dsw-alias-state-warn-primary);}',
      '.dsh-bw-rail[data-tone="error"]{color:var(--dsw-alias-state-error-primary);}',
      '.dsh-bw-ring{position:absolute;inset:0;display:block;overflow:visible;}',
      '.dsh-bw-rail-glyph{position:relative;display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;background:color-mix(in srgb,var(--dsw-alias-bg-layer-2) 84%,transparent);}',
      '.dsh-bw-pulse{animation:dsh-bw-pulse 1.4s ease-in-out infinite;}',
      '.dsh-bw-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}',
      '@keyframes dsh-bw-spin{to{transform:rotate(360deg);}}',
      '@keyframes dsh-bw-pulse{0%,100%{opacity:.55;}50%{opacity:1;}}',
      '@media (prefers-reduced-motion:reduce){.dsh-bw-fill{transition:none;}.dsh-bw-spin,.dsh-bw-pulse,.dsh-bw-sk{animation:none;}}',
    ].join('\n')

    function WalletGlyph(props) {
      const size = props && props.size ? props.size : 16
      return h('svg', {
        width: size, height: size, viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': 'true', focusable: 'false',
      },
      h('path', {
        d: 'M3.2 6.4C3.2 5.07 4.27 4 5.6 4h8.8c1.33 0 2.4 1.07 2.4 2.4v.85h-3.38a2.9 2.9 0 0 0 0 5.8h3.38v.55c0 1.33-1.07 2.4-2.4 2.4H5.6a2.4 2.4 0 0 1-2.4-2.4V6.4Z',
        stroke: 'currentColor', strokeWidth: 1.4, strokeLinejoin: 'round',
      }),
      h('path', {
        d: 'M13 8.4h3a1.55 1.55 0 0 1 1.55 1.55v1.1A1.55 1.55 0 0 1 16 12.6h-3a2.1 2.1 0 0 1 0-4.2Z',
        stroke: 'currentColor', strokeWidth: 1.4, strokeLinejoin: 'round',
      }),
      h('circle', { cx: 13.35, cy: 10.5, r: 0.75, fill: 'currentColor' }))
    }

    function RefreshIcon(props) {
      return h('svg', {
        className: props && props.spinning ? 'dsh-bw-spin' : undefined,
        width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true', focusable: 'false',
      },
      h('path', { d: 'M13.15 6.6A5.4 5.4 0 1 0 13.4 9.7', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' }),
      h('path', { d: 'M13.3 3.2v3.55H9.75', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }))
    }

    function WarningIcon(props) {
      const size = props && props.size ? props.size : 13
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true', focusable: 'false',
      },
      h('circle', { cx: 8, cy: 8, r: 6.25, stroke: 'currentColor', strokeWidth: 1.4 }),
      h('path', { d: 'M8 4.7v3.8', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' }),
      h('circle', { cx: 8, cy: 11.15, r: 0.8, fill: 'currentColor' }))
    }

    function safeLocale(locale) {
      return typeof locale === 'string' && locale.length > 0 ? locale : 'en'
    }

    function formatMoney(value, currency, locale, options) {
      if (typeof value !== 'number' || !Number.isFinite(value)) return ''
      const settings = options || {}
      const digits = typeof settings.digits === 'number' ? settings.digits : 2
      const intlOptions = {
        style: 'currency',
        currency,
        currencyDisplay: 'narrowSymbol',
        minimumFractionDigits: 2,
        maximumFractionDigits: Math.max(2, digits),
      }
      if (settings.roundDown === true) intlOptions.roundingMode = 'floor'
      try {
        return new Intl.NumberFormat(safeLocale(locale), intlOptions).format(value)
      } catch (firstError) {
        delete intlOptions.roundingMode
        try {
          return new Intl.NumberFormat(safeLocale(locale), intlOptions).format(value)
        } catch (secondError) {
          const symbol = currency === 'CNY' ? '¥' : currency === 'USD' ? '$' : `${currency} `
          return `${symbol}${value.toFixed(digits)}`
        }
      }
    }

    function formatPercent(ratio) {
      if (typeof ratio !== 'number' || !Number.isFinite(ratio) || ratio <= 0) return '0%'
      const percent = ratio * 100
      if (percent < 0.1) return '<0.1%'
      if (percent > 99.9 && percent < 100) return '>99.9%'
      return `${percent.toFixed(1)}%`
    }

    function formatTime(timestamp, locale) {
      if (typeof timestamp !== 'number' || !Number.isFinite(timestamp)) return ''
      const date = new Date(timestamp)
      try {
        return new Intl.DateTimeFormat(safeLocale(locale), { hour: '2-digit', minute: '2-digit' }).format(date)
      } catch (formatError) {
        return date.toTimeString().slice(0, 5)
      }
    }

    function renderErrorCard(t, refreshing, onRefresh, refreshingLabel, errorLabel) {
      return h('div', { className: 'dsh-bw-root' },
        h('section', { className: 'dsh-bw-card', role: 'status', 'aria-live': 'polite' },
          h('div', { className: 'dsh-bw-header' },
            h('span', { className: 'dsh-bw-heading' },
              h('span', { className: 'dsh-bw-mark', 'data-error': 'true' }, h(WarningIcon, { size: 13 })),
              h('span', { className: 'dsh-bw-label' }, t('balanceUnavailable'))),
            h('button', {
              type: 'button',
              className: 'dsh-bw-refresh',
              'data-tone': 'error',
              'aria-disabled': refreshing ? 'true' : undefined,
              'aria-busy': refreshing ? 'true' : undefined,
              'aria-label': refreshing ? refreshingLabel : errorLabel,
              title: refreshing ? refreshingLabel : errorLabel,
              onClick: onRefresh,
            }, h(RefreshIcon, { spinning: refreshing }))),
          h('div', { className: 'dsh-bw-error-hint' }, t('balanceUnavailableHint'))))
    }

    function renderSkeleton(t) {
      return h('div', { className: 'dsh-bw-root' },
        h('div', { className: 'dsh-bw-card dsh-bw-skeleton', role: 'status', 'aria-busy': 'true', 'aria-label': t('loading') },
          h('span', { className: 'dsh-bw-sr' }, t('loading')),
          h('div', { className: 'dsh-bw-sk-row' },
            h('span', { className: 'dsh-bw-sk dsh-bw-sk-mark' }),
            h('span', { className: 'dsh-bw-sk dsh-bw-sk-label' }),
            h('span', { className: 'dsh-bw-sk dsh-bw-sk-val' })),
          h('span', { className: 'dsh-bw-sk dsh-bw-sk-amount' }),
          h('div', { className: 'dsh-bw-sk-row' },
            h('span', { className: 'dsh-bw-sk dsh-bw-sk-small' }),
            h('span', { className: 'dsh-bw-sk dsh-bw-sk-percent' })),
          h('span', { className: 'dsh-bw-sk dsh-bw-sk-bar' }),
          h('span', { className: 'dsh-bw-sk dsh-bw-sk-foot' })))
    }

    function renderRail(props) {
      const { data, loadingFirst, error, refreshing, usageReady, t, balanceText, spendText, percentText, ratio, tone, onRefresh } = props
      if (loadingFirst) {
        return h('div', { className: 'dsh-bw-rail-wrap' },
          h('div', { className: 'dsh-bw-rail', role: 'status', 'aria-busy': 'true', 'aria-label': t('railLoading') },
            h('svg', { className: 'dsh-bw-ring', viewBox: '0 0 36 36', width: 36, height: 36, 'aria-hidden': 'true' },
              h('circle', { cx: 18, cy: 18, r: 16, fill: 'none', stroke: 'var(--dsw-alias-border-l2)', strokeWidth: 2.2, opacity: 0.65 })),
            h('span', { className: 'dsh-bw-rail-glyph dsh-bw-pulse' }, h(WalletGlyph, { size: 15 }))))
      }
      if (!data) {
        return h('div', { className: 'dsh-bw-rail-wrap' },
          h('div', { className: 'dsh-bw-rail', 'data-tone': 'error', role: 'img', 'aria-label': t('railError'), title: t('railError') },
            h('svg', { className: 'dsh-bw-ring', viewBox: '0 0 36 36', width: 36, height: 36, 'aria-hidden': 'true' },
              h('circle', { cx: 18, cy: 18, r: 16, fill: 'none', stroke: 'var(--dsw-alias-border-l2)', strokeWidth: 2.2, opacity: 0.65 })),
            h('span', { className: 'dsh-bw-rail-glyph' }, h(WarningIcon, { size: 15 }))))
      }
      const circumference = 2 * Math.PI * 16
      const title = usageReady
        ? t('railTitle', { balance: balanceText, used: spendText, percent: percentText })
        : t('railTitleUnavailable', { balance: balanceText })
      return h('div', { className: 'dsh-bw-rail-wrap' },
        h('button', {
          type: 'button',
          className: 'dsh-bw-rail',
          'data-tone': tone,
          'aria-disabled': refreshing ? 'true' : undefined,
          'aria-busy': refreshing ? 'true' : undefined,
          'aria-label': title + (error ? ' · ' + t('refreshFailed') : ''),
          title: title + (error ? ' · ' + t('refreshFailed') : ''),
          onClick: onRefresh,
        },
        h('svg', { className: 'dsh-bw-ring', viewBox: '0 0 36 36', width: 36, height: 36, 'aria-hidden': 'true' },
          h('circle', { cx: 18, cy: 18, r: 16, fill: 'none', stroke: 'var(--dsw-alias-border-l2)', strokeWidth: 2.2, opacity: 0.65 }),
          usageReady && ratio > 0
            ? h('circle', {
              cx: 18, cy: 18, r: 16, fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round',
              strokeDasharray: `${circumference} ${circumference}`,
              strokeDashoffset: String(circumference * (1 - Math.max(0, Math.min(1, ratio)))),
              transform: 'rotate(-90 18 18)',
            })
            : null),
        h('span', { className: 'dsh-bw-rail-glyph' }, h(WalletGlyph, { size: 15 }))))
    }

    function BalanceWidget(props) {
      const { wide, t, subscribeAccountChange, buildRequestUrl, getActiveLocale } = props
      const [data, setData] = useState(null)
      const [loading, setLoading] = useState(true)
      const [refreshing, setRefreshing] = useState(false)
      const [error, setError] = useState(false)
      const [manualAnnounce, setManualAnnounce] = useState(null)
      const [signedOut, setSignedOut] = useState(false)
      const mountedRef = useRef(false)
      const inFlightRef = useRef(false)
      const abortRef = useRef(null)

      const load = useCallback(async (manual) => {
        if (inFlightRef.current) return
        inFlightRef.current = true
        setRefreshing(true)
        const controller = new AbortController()
        abortRef.current = controller
        const timeoutId = window.setTimeout(() => {
          if (abortRef.current === controller) controller.abort()
        }, 39000)
        try {
          const response = await fetch(buildRequestUrl(), {
            method: 'GET',
            headers: { Accept: 'application/json' },
            credentials: 'same-origin',
            cache: 'no-store',
            signal: controller.signal,
          })
          if (abortRef.current !== controller || !mountedRef.current) return
          if (!response.ok) throw new Error(`HTTP ${response.status}`)
          let payload
          try {
            payload = await response.json()
          } catch (parseError) {
            throw new Error('Invalid response')
          }
          if (abortRef.current !== controller || !mountedRef.current) return
          if (payload && payload.ok === true && payload.signedIn === false) {
            setData(null)
            setSignedOut(true)
            setError(false)
            setManualAnnounce(null)
            setLoading(false)
            setRefreshing(false)
            return
          }
          if (!payload || payload.ok !== true || typeof payload.currency !== 'string' || typeof payload.balance !== 'number' || !Number.isFinite(payload.balance)) {
            throw new Error(payload && typeof payload.error === 'string' ? payload.error : 'Unavailable')
          }
          setData(payload)
          setSignedOut(false)
          setError(false)
          setManualAnnounce(manual === true ? {
            usageReady: payload.usageStatus === 'ready'
              && typeof payload.todaySpend === 'number' && Number.isFinite(payload.todaySpend)
              && typeof payload.usedRatio === 'number' && Number.isFinite(payload.usedRatio),
          } : null)
          setLoading(false)
          setRefreshing(false)
        } catch (loadError) {
          if (abortRef.current !== controller || !mountedRef.current) return
          setError(true)
          setManualAnnounce(null)
          setLoading(false)
          setRefreshing(false)
        } finally {
          window.clearTimeout(timeoutId)
          if (abortRef.current === controller) {
            abortRef.current = null
            inFlightRef.current = false
          }
        }
      }, [buildRequestUrl])

      useEffect(() => {
        mountedRef.current = true
        void load(false)
        const timer = window.setInterval(() => {
          if (document.visibilityState !== 'hidden') void load(false)
        }, 60000)
        const refreshWhenVisible = () => {
          if (document.visibilityState !== 'hidden') void load(false)
        }
        window.addEventListener('focus', refreshWhenVisible)
        document.addEventListener('visibilitychange', refreshWhenVisible)
        let unsubscribe = null
        if (typeof subscribeAccountChange === 'function') unsubscribe = subscribeAccountChange(refreshWhenVisible)
        return () => {
          mountedRef.current = false
          window.clearInterval(timer)
          window.removeEventListener('focus', refreshWhenVisible)
          document.removeEventListener('visibilitychange', refreshWhenVisible)
          if (typeof unsubscribe === 'function') unsubscribe()
          const controller = abortRef.current
          abortRef.current = null
          inFlightRef.current = false
          if (controller !== null) controller.abort()
        }
      }, [load, subscribeAccountChange])

      if (signedOut) return null

      const locale = typeof getActiveLocale === 'function' ? getActiveLocale() : 'en'
      const loadingFirst = loading && data === null
      const onRefresh = () => { void load(true) }
      const usageReady = data !== null
        && data.usageStatus === 'ready'
        && typeof data.todaySpend === 'number' && Number.isFinite(data.todaySpend)
        && typeof data.usedRatio === 'number' && Number.isFinite(data.usedRatio)
        && typeof data.openingBalance === 'number' && Number.isFinite(data.openingBalance)
      const currency = data && typeof data.currency === 'string' ? data.currency : 'CNY'
      const floorCents = (value) => {
        if (!Number.isFinite(value)) return 0
        return value >= 0 ? Math.floor((value + 1e-9) * 100) / 100 : Math.ceil((value - 1e-9) * 100) / 100
      }
      const shownToppedUp = data && typeof data.toppedUp === 'number' ? floorCents(data.toppedUp) : 0
      const shownBonus = data && typeof data.bonus === 'number' ? floorCents(data.bonus) : 0
      const shownBalance = data ? shownToppedUp + shownBonus : 0
      const balanceText = data ? formatMoney(shownBalance, currency, locale, { roundDown: true }) : ''
      const ratio = usageReady ? Math.max(0, Math.min(1, data.usedRatio)) : 0
      const spendValue = usageReady ? data.todaySpend : 0
      const spendDigits = spendValue > 0 && spendValue < 0.01 ? 4 : 2
      const shownSpend = usageReady
        ? Math.round((spendValue + Number.EPSILON) * (10 ** spendDigits)) / (10 ** spendDigits)
        : 0
      const shownOpening = shownBalance + shownSpend
      const openingDigits = shownOpening > 0 && shownOpening < 0.01 ? 4 : 2
      const spendText = usageReady ? formatMoney(shownSpend, currency, locale, { digits: spendDigits }) : ''
      const openingText = usageReady ? formatMoney(shownOpening, currency, locale, { digits: openingDigits }) : ''
      const percentText = usageReady ? formatPercent(ratio) : ''
      const tone = !usageReady ? 'warn' : ratio >= 1 ? 'error' : ratio >= 0.85 ? 'warn' : 'normal'
      const updatedTime = data ? formatTime(data.updatedAt, locale) : ''

      if (!wide) {
        return h(React.Fragment, null,
          h('style', null, CSS),
          renderRail({ data, loadingFirst, error, refreshing, usageReady, t, balanceText, spendText, percentText, ratio, tone: error ? 'warn' : tone, onRefresh }))
      }

      const refreshLabel = refreshing ? t('refreshing') : error ? t('refreshFailed') : t('refresh')

      if (loadingFirst) {
        return h(React.Fragment, null, h('style', null, CSS), renderSkeleton(t))
      }

      if (data === null) {
        return h(React.Fragment, null, h('style', null, CSS),
          renderErrorCard(t, refreshing, onRefresh, t('refreshing'), t('refresh')))
      }

      const bonusValue = shownBonus
      const toppedUpText = formatMoney(shownToppedUp, currency, locale, { roundDown: true })
      const bonusText = formatMoney(shownBonus, currency, locale, { roundDown: true })
      const balanceBreakdown = t('balanceBreakdown', { total: balanceText, toppedUp: toppedUpText, bonus: bonusText })
      const ratioHint = usageReady
        ? t('ratioHint', { used: spendText, opening: openingText, percent: percentText })
        : t('usageUnavailableHint')
      const fillWidth = ratio > 0 ? `${Math.max(2, ratio * 100)}%` : '0%'
      const ariaNow = Math.round(ratio * 1000) / 10
      const progressAria = usageReady
        ? spendValue <= 0 ? t('progressAriaZero') : t('progressAria', { used: spendText, percent: percentText })
        : t('usageUnavailable')
      const header = h('div', { className: 'dsh-bw-header' },
        h('span', { className: 'dsh-bw-heading' },
          h('span', { className: 'dsh-bw-mark', 'aria-hidden': 'true' }, h(WalletGlyph, { size: 13 })),
          h('span', { className: 'dsh-bw-label' }, t('balanceLabel'))),
        h('button', {
          type: 'button',
          className: 'dsh-bw-refresh',
          'data-tone': error ? 'warn' : undefined,
          'aria-disabled': refreshing ? 'true' : undefined,
          'aria-busy': refreshing ? 'true' : undefined,
          'aria-label': refreshLabel,
          title: error && !refreshing ? t('refreshFailed') : refreshLabel,
          onClick: onRefresh,
        }, h(RefreshIcon, { spinning: refreshing })))
      const amount = h('div', { className: 'dsh-bw-amount', title: balanceBreakdown }, balanceText)
      const staleNotice = error
        ? h('div', { className: 'dsh-bw-stale', role: 'status', title: t('refreshFailed') },
          h(WarningIcon, { size: 12 }),
          h('span', null, t('staleNotice', { time: updatedTime || '--:--' })))
        : null

      let usage = null
      if (usageReady) {
        usage = h(React.Fragment, null,
          h('div', { className: 'dsh-bw-usage', title: ratioHint },
            h('span', { className: 'dsh-bw-usage-label' }, t('todayUsed')),
            h('span', { className: 'dsh-bw-usage-value' }, spendText)),
          h('div', {
            className: 'dsh-bw-bar',
            role: 'progressbar',
            'aria-label': t('todayUsed'),
            'aria-valuemin': 0,
            'aria-valuemax': 100,
            'aria-valuenow': ariaNow,
            'aria-valuetext': progressAria,
            title: ratioHint,
          }, h('span', { className: 'dsh-bw-fill', style: { width: fillWidth } })),
          h('div', { className: 'dsh-bw-foot', title: ratioHint },
            h('span', { className: 'dsh-bw-foot-main' }, t('usageShare', { percent: percentText })),
            h('span', { className: 'dsh-bw-foot-side' }, t('openingBalanceShort', { amount: openingText })),
            bonusValue > 0 ? h('span', { className: 'dsh-bw-foot-side' }, t('bonusIncluded', { amount: bonusText })) : null))
      } else {
        usage = h(React.Fragment, null,
          h('div', { className: 'dsh-bw-usage-unavailable', role: 'status', title: t('usageUnavailableHint') },
            h(WarningIcon, { size: 12 }),
            h('span', null, t('usageUnavailable'))),
          error ? null : h('div', { className: 'dsh-bw-usage-hint' }, t('usageUnavailableHint')))
      }

      const refreshedStatus = !error && manualAnnounce !== null && updatedTime
        ? h('span', { className: 'dsh-bw-sr', role: 'status', 'aria-live': 'polite' },
          manualAnnounce.usageReady
            ? t('refreshedAnnouncement', { time: updatedTime })
            : t('balanceRefreshedAnnouncement', { time: updatedTime }))
        : null

      return h(React.Fragment, null,
        h('style', null, CSS),
        h('div', { className: 'dsh-bw-root' },
          h('section', {
            className: 'dsh-bw-card',
            'aria-label': `${t('balanceLabel')} ${balanceText}`,
            'data-tone': tone,
            'data-stale': error ? 'true' : undefined,
          }, refreshedStatus, header, amount, staleNotice, usage)))
    }

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'balance widget: dictionaries')
      const accountListeners = new Set()
      ctx.on('account-ui/change', () => {
        for (const listener of Array.from(accountListeners)) {
          try {
            listener()
          } catch (listenerError) {
            // A stale listener must not break the account event fan-out.
          }
        }
      })

      const buildRequestUrl = () => {
        const locale = ctx.locale.getSnapshot().active || 'en'
        let metadata = null
        const accountUi = ctx.get('accountUi')
        if (accountUi && typeof accountUi.clientMetadata === 'function') {
          try {
            metadata = accountUi.clientMetadata(locale)
          } catch (metadataError) {
            metadata = null
          }
        }
        const version = metadata && typeof metadata.version === 'string' && metadata.version ? metadata.version : '0.4.0-rc.1'
        const clientLocale = metadata && typeof metadata.locale === 'string' && metadata.locale ? metadata.locale : locale
        const rawOffset = metadata && Number.isFinite(metadata.timezoneOffsetSeconds)
          ? metadata.timezoneOffsetSeconds
          : -new Date().getTimezoneOffset() * 60
        const offset = Math.max(-50400, Math.min(50400, Math.trunc(rawOffset)))
        const params = new URLSearchParams({
          locale: String(clientLocale),
          tz: String(offset),
          version: String(version),
        })
        // Same-origin on both Web (http/https) and Desktop (dsh-app://app/):
        // the Desktop carrier proxies same-origin /api requests to its Host.
        return `/api/dsh-balance-widget/overview?${params.toString()}`
      }

      const getActiveLocale = () => ctx.locale.getSnapshot().active || 'en'

      ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
        name: 'sidebar.footer.action',
        id: 'dsh-balance-widget',
        order: 80,
        locale: NS,
        inject: () => ({
          subscribeAccountChange(listener) {
            accountListeners.add(listener)
            return () => { accountListeners.delete(listener) }
          },
          buildRequestUrl,
          getActiveLocale,
        }),
      }, BalanceWidget))
    }

    return {
      inject: ['slots', 'locale'],
      apply,
    }
  },
})
