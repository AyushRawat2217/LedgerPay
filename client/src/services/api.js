export function apiPath(path, query = {}) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== '' && value !== null && value !== undefined) params.set(key, value)
  }
  return params.size ? `${path}?${params}` : path
}

export async function requestRaw(path, { method = 'GET', body, key, signal } = {}) {
  const headers = { Accept: 'application/json' }
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) headers['X-LedgerPay-Request'] = '1'
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (key) headers['Idempotency-Key'] = key

  const startedAt = performance.now()
  let response
  let text
  try {
    response = await fetch(`/api/v1${path}`, {
      method,
      headers,
      credentials: 'same-origin',
      signal,
      body: body === undefined ? undefined : JSON.stringify(body)
    })
    text = await response.text()
  } catch (cause) {
    if (cause.name === 'AbortError') throw cause
    const error = new Error('Connection interrupted. Please try again.', { cause })
    error.code = 'NETWORK_ERROR'
    throw error
  }
  let result
  try {
    result = JSON.parse(text)
  } catch {
    result = text
  }
  if (response.status === 401 && result?.error?.code === 'AUTH_REQUIRED') {
    window.dispatchEvent(new Event('ledgerpay:session-expired'))
  }
  return {
    status: response.status,
    duration: Math.round(performance.now() - startedAt),
    replayed: response.headers.get('Idempotency-Replayed') === 'true',
    result
  }
}

export async function request(path, options) {
  const { result, status } = await requestRaw(path, options)
  if (!result?.success) {
    const error = new Error(result?.error?.message || 'The API is unavailable. Please try again.')
    error.status = status
    error.code = result?.error?.code
    error.details = result?.error?.details
    throw error
  }
  return result.data
}
