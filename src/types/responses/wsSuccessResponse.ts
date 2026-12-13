import type { WSBaseResponse } from "."

export interface WSSuccessResponse<T = any> extends WSBaseResponse {
    id?: string
    type: 'response'
    success: true
    data: T
}