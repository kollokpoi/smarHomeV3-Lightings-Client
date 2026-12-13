import type { WSBaseResponse } from "."

export interface WSEventResponse<T = any> extends WSBaseResponse {
    type: 'event'
    deviceId: string
    success: true
    event: string
    payload: T
}