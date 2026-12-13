export * from './dto';

export interface ApiSuccessResponse<T> {
    success: true;
    data: T;
    message?: string;
    timestamp?: string;
}

export interface ApiErrorResponse {
    success: false;
    message: string;
    code?: string;
    statusCode?: number;
    timestamp?: string;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;