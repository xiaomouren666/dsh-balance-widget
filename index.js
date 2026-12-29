/**
 * Host half of the sidebar balance widget.
 *
 * One authenticated GET route returns the signed-in account's wallet total and
 * the account's official DeepSeek Platform spend for the caller's local day.
 * Platform credentials stay in this process; the browser receives only totals.
 */

const ROUTE_PATH = '/api/dsh-balance-widget/overview'
const DEFAULT_VERSION = '0.4.0-rc.1'
const MAX_TIMEZONE_OFFSET_SECONDS = 14 * 60 * 60
const DAY_SECONDS = 24 * 60 * 60
const DAY_MILLISECONDS = DAY_SECONDS * 1000
const USAGE_TIMEOUT_MS = 15000

export const inject = ['webServer', 'deepseekAccount']

class UsageReadError extends Error {
  constructor(code) {
    super(code)
    this.name = 'UsageReadError'
    this.code = code
  }
}

function toFinite(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

function roundAmount(value) {
  if (!Number.isFinite(value)) return 0
  return Math.round((value + Number.EPSILON) * 1e8) / 1e8
}

function roundRatio(value) {
  if (!Number.isFinite(value)) return 0
  return Math.round(value * 1e8) / 1e8
}

function clampTimezoneOffset(value) {
  return Math.max(-MAX_TIMEZONE_OFFSET_SECONDS, Math.min(MAX_TIMEZONE_OFFSET_SECONDS, Math.trunc(value)))
}

function platformWireLocale(locale) {
  return typeof locale === 'string' && locale.toLowerCase().split(/[-_]/)[0] === 'zh' ? 'zh_CN' : 'en_US'
}

/** Read and sanitize the browser-supplied client metadata. */
function requestMetadata(url, now) {
  let params
  try {
    params = new URL(url ?? '/', 'http://127.0.0.1').searchParams
  } catch {
    params = new URLSearchParams()
  }
  const rawLocale = params.get('locale')
  const rawVersion = params.get('version')
  const rawOffset = params.get('tz')
  const locale = rawLocale !== null && /^[A-Za-z0-9_-]{1,35}$/.test(rawLocale) ? rawLocale : 'en'
  const version = rawVersion !== null && /^[A-Za-z0-9][A-Za-z0-9._+-]{0,63}$/.test(rawVersion) ? rawVersion : DEFAULT_VERSION
  const parsedOffset = rawOffset !== null && /^-?\d{1,6}$/.test(rawOffset) ? Number(rawOffset) : -now.getTimezoneOffset() * 60
  return {
    client: {
      version,
      locale,
      timezoneOffsetSeconds: clampTimezoneOffset(parsedOffset),
    },
  }
}

/** Combine topped-up and granted wallets by currency. */
function aggregateWallets(balance) {
  const totals = new Map()
  const add = (wallet, kind) => {
    if (!wallet || typeof wallet !== 'object' || typeof wallet.currency !== 'string') return
    const amount = toFinite(wallet.balance)
    if (amount === null) return
    let entry = totals.get(wallet.currency)
    if (entry === undefined) {
      entry = { toppedUp: 0, bonus: 0 }
      totals.set(wallet.currency, entry)
    }
    entry[kind] += amount
  }
  for (const wallet of Array.isArray(balance.value) ? balance.value : []) add(wallet, 'toppedUp')
  for (const wallet of Array.isArray(balance.bonusWallets) ? balance.bonusWallets : []) add(wallet, 'bonus')
  return totals
}

/** Pick one currency for the compact card, preferring a funded CNY wallet. */
function pickCurrency(wallets, usageTotals) {
  const positive = [...wallets.entries()].filter(([, wallet]) => wallet.toppedUp + wallet.bonus > 0)
  if (positive.length > 0) {
    const cny = positive.find(([currency]) => currency === 'CNY')
    if (cny !== undefined) return cny[0]
    positive.sort((left, right) => (right[1].toppedUp + right[1].bonus) - (left[1].toppedUp + left[1].bonus))
    return positive[0][0]
  }
  if (wallets.has('CNY')) return 'CNY'
  if ((usageTotals.CNY ?? 0) > 0) return 'CNY'
  if (wallets.has('USD')) return 'USD'
  const usedCurrencies = Object.keys(usageTotals)
  if (usedCurrencies.length > 0) {
    usedCurrencies.sort((left, right) => (usageTotals[right] ?? 0) - (usageTotals[left] ?? 0))
    return usedCurrencies[0]
  }
  return 'CNY'
}

/** Sum only cost buckets inside the supplied local-day window. */
function sumUsageCosts(bizData, start, end) {
  const totals = {}
  const containers = Array.isArray(bizData) ? bizData : [bizData]
  for (const container of containers) {
    if (!container || typeof container !== 'object') continue
    const groups = Array.isArray(container.data) ? container.data : []
    for (const group of groups) {
      if (!group || typeof group !== 'object' || typeof group.currency !== 'string') continue
      let sum = 0
      for (const listName of ['series', 'function_series']) {
        const seriesList = group[listName]
        if (!Array.isArray(seriesList)) continue
        for (const series of seriesList) {
          if (!series || !Array.isArray(series.buckets)) continue
          for (const bucket of series.buckets) {
            if (!bucket || typeof bucket !== 'object') continue
            const time = toFinite(bucket.time)
            if (time === null || time < start || time >= end) continue
            const cost = toFinite(bucket.cost)
            if (cost !== null) sum += cost
          }
        }
      }
      totals[group.currency] = (totals[group.currency] ?? 0) + sum
    }
  }
  return totals
}

/**
 * Read the official platform cost buckets for the caller's local calendar day.
 * The DSH account grant is accepted in the x-dsh-auth-token header.
 */
async function fetchTodayCost(session, client, now) {
  const offset = client.timezoneOffsetSeconds
  const localNowMs = now.getTime() + offset * 1000
  const localDayStartMs = Math.floor(localNowMs / DAY_MILLISECONDS) * DAY_MILLISECONDS
  const start = Math.floor((localDayStartMs - offset * 1000) / 1000)
  const end = start + DAY_SECONDS

  const endpoint = new URL('/api/v0/usage/by_api_key/cost', session.origin)
  endpoint.searchParams.set('start', String(start))
  endpoint.searchParams.set('end', String(end))
  endpoint.searchParams.set('tz', String(offset))

  const headers = {
    Accept: 'application/json',
    ...(session.requestHeaders ?? {}),
    'x-client-platform': 'web',
    'x-client-version': client.version,
    'x-client-locale': platformWireLocale(client.locale),
    'x-client-timezone-offset': String(offset),
    'x-dsh-auth-token': session.token,
  }

  let response
  try {
    response = await fetch(endpoint, {
      method: 'GET',
      headers,
      signal: AbortSignal.timeout(USAGE_TIMEOUT_MS),
    })
  } catch (error) {
    throw new UsageReadError(error instanceof Error && error.name === 'TimeoutError' ? 'timeout' : 'network')
  }
  if (!response.ok) throw new UsageReadError('http')

  let body
  try {
    body = await response.json()
  } catch {
    throw new UsageReadError('protocol')
  }
  const topCode = toFinite(body?.code)
  const data = body?.data
  const bizCode = toFinite(data?.biz_code)
  if (topCode === 40002 || topCode === 40003 || bizCode === 40002 || bizCode === 40003) {
    throw new UsageReadError('unauthorized')
  }
  if (topCode !== 0 || bizCode !== 0) throw new UsageReadError('api')
  return { totals: sumUsageCosts(data.biz_data, start, end), start, end }
}

function logWarning(ctx, message, error) {
  const detail = error instanceof Error ? `${error.name}: ${error.message}` : 'unknown'
  try {
    if (ctx.logger !== undefined && typeof ctx.logger.warn === 'function') ctx.logger.warn(`[dsh-balance-widget] ${message}: ${detail}`)
    else console.warn(`[dsh-balance-widget] ${message}: ${detail}`)
  } catch {
    // Diagnostics must never break the card.
  }
}

function sendJson(res, body) {
  if (res.writableEnded) return
  res.writeHead(200, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  })
  res.end(JSON.stringify(body))
}

async function handleOverview(ctx, req, res) {
  if (req.method !== 'GET') {
    res.writeHead(405, { allow: 'GET', 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
    res.end(JSON.stringify({ ok: false, error: 'method-not-allowed' }))
    return
  }

  const now = new Date()
  const { client } = requestMetadata(req.url, now)
  const session = await ctx.deepseekAccount.getPlatformSession()
  if (session === null) {
    sendJson(res, { ok: true, signedIn: false })
    return
  }
  const topUpUrl = new URL('/top_up', session.origin).href

  const [balanceResult, usageOutcome] = await Promise.all([
    Promise.resolve(ctx.deepseekAccount.getBalance(client)).catch((error) => {
      logWarning(ctx, 'balance read failed', error)
      return { status: 'failed' }
    }),
    fetchTodayCost(session, client, now).then(
      (value) => ({ ok: true, totals: value.totals }),
      (error) => {
        logWarning(ctx, 'today usage read failed', error)
        return { ok: false, error: error instanceof UsageReadError ? error.code : 'network' }
      },
    ),
  ])

  if (balanceResult === null) {
    sendJson(res, { ok: true, signedIn: false })
    return
  }
  if (balanceResult === undefined || balanceResult.status !== 'ready') {
    sendJson(res, { ok: false, signedIn: true, error: 'balance-unavailable', topUpUrl })
    return
  }

  const wallets = aggregateWallets(balanceResult)
  const usageTotals = usageOutcome.ok ? usageOutcome.totals : {}
  const currency = pickCurrency(wallets, usageTotals)
  const wallet = wallets.get(currency) ?? { toppedUp: 0, bonus: 0 }
  const balance = wallet.toppedUp + wallet.bonus
  const usageReady = usageOutcome.ok === true
  const todaySpend = usageReady ? (usageTotals[currency] ?? 0) : null
  const openingBalance = usageReady ? balance + todaySpend : null
  let usedRatio = null
  if (usageReady) {
    if (todaySpend <= 0) usedRatio = 0
    else if (openingBalance > 0) usedRatio = Math.min(1, Math.max(0, todaySpend / openingBalance))
    else usedRatio = 1
  }

  const payload = {
    ok: true,
    signedIn: true,
    currency,
    balance: roundAmount(balance),
    toppedUp: roundAmount(wallet.toppedUp),
    bonus: roundAmount(wallet.bonus),
    usageStatus: usageReady ? 'ready' : 'failed',
    todaySpend: usageReady ? roundAmount(todaySpend) : null,
    openingBalance: usageReady ? roundAmount(openingBalance) : null,
    usedRatio: usageReady ? roundRatio(usedRatio) : null,
    updatedAt: now.getTime(),
    topUpUrl,
  }
  if (!usageReady) payload.usageError = usageOutcome.error
  sendJson(res, payload)
}

export function apply(ctx) {
  ctx.effect(
    () => ctx.webServer.register({
      kind: 'exact',
      path: ROUTE_PATH,
      handler: async (req, res) => {
        try {
          await handleOverview(ctx, req, res)
        } catch (error) {
          logWarning(ctx, 'overview request failed', error)
          try {
            sendJson(res, { ok: false, signedIn: true, error: 'internal' })
          } catch {
            // The response may already be closed.
          }
        }
      },
    }),
    'balance widget: overview route',
  )
}
