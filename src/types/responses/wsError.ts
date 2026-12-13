import type { WSBaseResponse } from "."

export interface WSError extends WSBaseResponse {
    type: 'error'
    success: false
    error: string
}

export function WSErrorFromMessage(message: string): WSError { return { type: 'error', success: false, error: message } }