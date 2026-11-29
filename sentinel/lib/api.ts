import type { PredictionInput, PredictionResponse } from './types'

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? '')
  .trim()
  .replace(/\/+$/, '')

export const PREDICT_ENDPOINT = API_URL
  ? `${API_URL}/predict`
  : ''

export type ApiErrorKind =
  | 'config'
  | 'network'
  | 'timeout'
  | 'http'
  | 'invalid'

export class ApiError extends Error {
  kind: ApiErrorKind
  status?: number

  constructor(message: string, kind: ApiErrorKind, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.kind = kind
    this.status = status
  }
}

function extractDetail(body: unknown): string | null {
  if (!body || typeof body !== 'object') return null

  const detail = (body as { detail?: unknown }).detail

  if (typeof detail === 'string') return detail

  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        if (item && typeof item === 'object') {
          const { msg, loc } = item as {
            msg?: string
            loc?: unknown[]
          }

          const field = Array.isArray(loc)
            ? loc.filter((part) => part !== 'body').join('.')
            : ''

          return field ? `${field}: ${msg}` : msg
        }

        return String(item)
      })
      .filter(Boolean)
      .join('; ')
  }

  return null
}

function parsePredictionResponse(body: unknown): PredictionResponse {
  if (!body || typeof body !== 'object') {
    throw new ApiError(
      'Backend returned an empty or invalid response.',
      'invalid'
    )
  }

  const raw = body as Record<string, unknown>

  const probability = Number(raw.Fraud_Probability)
  const percentage = Number(raw.Fraud_Percentage)

  if (
    !Number.isFinite(probability) ||
    probability < 0 ||
    probability > 1
  ) {
    throw new ApiError(
      'Backend returned an invalid fraud probability.',
      'invalid'
    )
  }

  if (
    !Number.isFinite(percentage) ||
    percentage < 0 ||
    percentage > 100
  ) {
    throw new ApiError(
      'Backend returned an invalid fraud percentage.',
      'invalid'
    )
  }

  if (
    typeof raw.TransactionID !== 'string' ||
    typeof raw.Risk_Level !== 'string' ||
    typeof raw.Result !== 'string'
  ) {
    throw new ApiError(
      'Backend response is missing required fields.',
      'invalid'
    )
  }

  return {
    TransactionID: raw.TransactionID,
    Fraud_Probability: probability,
    Fraud_Percentage: percentage,
    Risk_Level: raw.Risk_Level,
    Result: raw.Result,
    Message: String(raw.Message ?? ''),
    Input_Type: String(raw.Input_Type ?? ''),
  }
}

export async function predictTransaction(
  input: PredictionInput,
  { timeoutMs = 20000 }: { timeoutMs?: number } = {},
): Promise<{ data: PredictionResponse; latencyMs: number }> {

  if (!API_URL) {
    throw new ApiError(
      'NEXT_PUBLIC_API_URL is not configured.',
      'config'
    )
  }

  const controller = new AbortController()

  const timer = setTimeout(
    () => controller.abort(),
    timeoutMs
  )

  const startedAt = performance.now()

  let response: Response

  try {
    response = await fetch(PREDICT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(input),
      signal: controller.signal,
      cache: 'no-store',
    })
  } catch (error) {
    if (
      error instanceof DOMException &&
      error.name === 'AbortError'
    ) {
      throw new ApiError(
        `Backend did not respond within ${timeoutMs / 1000} seconds.`,
        'timeout'
      )
    }

    throw new ApiError(
      'Could not reach FastAPI. Check that the backend is running and CORS allows this frontend.',
      'network'
    )
  } finally {
    clearTimeout(timer)
  }

  const latencyMs = Math.round(
    performance.now() - startedAt
  )

  let body: unknown = null

  try {
    body = await response.json()
  } catch {
    body = null
  }

  if (!response.ok) {
    const detail = extractDetail(body)

    throw new ApiError(
      `Backend returned HTTP ${response.status}${detail ? ` — ${detail}` : ''}`,
      'http',
      response.status
    )
  }

  return {
    data: parsePredictionResponse(body),
    latencyMs,
  }
}

export type BackendStatus =
  | 'unconfigured'
  | 'online'
  | 'offline'

export interface BackendHealth {
  status: BackendStatus
  latencyMs?: number
  checkedAt: number
}

export async function checkBackendHealth(): Promise<BackendHealth> {
  const checkedAt = Date.now()

  if (!API_URL) {
    return {
      status: 'unconfigured',
      checkedAt,
    }
  }

  const startedAt = performance.now()

  try {
    const response = await fetch(`${API_URL}/`, {
      method: 'GET',
      cache: 'no-store',
      signal: AbortSignal.timeout(6000),
    })

    if (!response.ok) {
      return {
        status: 'offline',
        checkedAt,
      }
    }

    return {
      status: 'online',
      latencyMs: Math.round(
        performance.now() - startedAt
      ),
      checkedAt,
    }
  } catch {
    return {
      status: 'offline',
      checkedAt,
    }
  }
}