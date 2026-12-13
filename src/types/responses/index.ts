import type { WSError } from "./wsError"
import type { WSEventResponse } from "./wsEventResponse"
import type { WSSuccessResponse } from "./wsSuccessResponse"

export interface WSBaseResponse {
    id?: string
    type: 'response' | 'error' | 'event'
    success: boolean
}

export type WSResponse<T=any> = WSSuccessResponse<T> | WSEventResponse<T> | WSError