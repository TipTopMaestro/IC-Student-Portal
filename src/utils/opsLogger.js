const INGEST_URL = (import.meta.env.VITE_OPS_INGEST_URL ?? '').trim()
const API_KEY = (import.meta.env.VITE_OPS_API_KEY ?? '').trim()

/**
 * Send a structured log entry to the IC Ops Console ingest endpoint.
 * No-ops when VITE_OPS_INGEST_URL or VITE_OPS_API_KEY is unset.
 */
export function reportOpsLog(entry) {
  if (!INGEST_URL || !API_KEY) return

  try {
    fetch(INGEST_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify([
        {
          environment: import.meta.env.MODE,
          path: window.location.pathname,
          ...entry,
        },
      ]),
      keepalive: true,
    }).catch(() => {
      // Never let logging failures break the app or trigger retry loops.
    })
  } catch {
    // Ignore synchronous serialization or transport errors.
  }
}

/**
 * Hook Vue's error handler plus unhandled browser errors and promise rejections.
 */
export function initOpsLogger(app) {
  if (!INGEST_URL || !API_KEY) return

  app.config.errorHandler = (err, _instance, info) => {
    const error = err instanceof Error ? err : new Error(String(err))
    console.error(error)
    reportOpsLog({
      level: 'ERROR',
      logger: `vue:${info}`,
      message: error.message,
      exception: error.stack,
    })
  }

  window.addEventListener('error', (event) => {
    reportOpsLog({
      level: 'ERROR',
      logger: 'window.error',
      message: event.message || 'Unhandled window error',
      exception: event.error instanceof Error ? event.error.stack : undefined,
    })
  })

  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason
    const error = reason instanceof Error ? reason : new Error(String(reason))
    reportOpsLog({
      level: 'ERROR',
      logger: 'window.unhandledrejection',
      message: error.message,
      exception: error.stack,
    })
  })
}
