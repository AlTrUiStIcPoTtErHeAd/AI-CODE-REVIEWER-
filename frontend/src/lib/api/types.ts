export interface ApiEnvelope<T> {
  status: string
  data: T
  message?: string
}

export interface ApiErrorPayload {
  status?: string
  message?: string
  error?: string
  errors?: Array<{ message?: string }>
}

export class AppApiError extends Error {
  statusCode?: number
  payload?: ApiErrorPayload

  constructor(message: string, statusCode?: number, payload?: ApiErrorPayload) {
    super(message)
    this.name = 'AppApiError'
    this.statusCode = statusCode
    this.payload = payload
  }
}
