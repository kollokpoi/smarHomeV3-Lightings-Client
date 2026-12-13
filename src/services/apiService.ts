/* eslint-disable @typescript-eslint/no-explicit-any */
import type { ApiErrorResponse, ApiResponse, LedSettingsDto, PresetDto, RangeSettingsDto, StatusDto } from "@/types/api";
interface ProxyRequest {
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
    path: string
    headers?: Record<string, string>
    query?: Record<string, any>
    body?: any
    timeout?: number
}

export class ApiService {
    // ========== STATE ==========
    async getState(): Promise<ApiResponse<LedSettingsDto>> {
        return this.get<LedSettingsDto>('/api/state');
    }

    // ========== RANGES ==========

    async getRanges(): Promise<ApiResponse<{ ranges: any[] }>> {
        return this.get('/ranges');
    }

    async addRange(data: RangeSettingsDto): Promise<ApiResponse<StatusDto>> {
        return this.post<StatusDto>('/api/ranges/add', data);
    }

    async updateRange(data: RangeSettingsDto): Promise<ApiResponse<StatusDto>> {
        return this.post<StatusDto>('/api/ranges/update', data);
    }

    async deleteRange(id: number): Promise<ApiResponse<StatusDto>> {
        return this.post<StatusDto>('/api/ranges/delete', { id });
    }

    // ========== BRIGHTNESS ==========
    async setBrightness(value: number): Promise<ApiResponse<StatusDto>> {
        return this.post<StatusDto>('/api/brightness', { value });
    }

    // ========== POWER ==========
    async setPower(power: boolean): Promise<ApiResponse<StatusDto>> {
        return this.post<StatusDto>('/api/power', { power });
    }

    // ========== PRESETS ==========
    async getPresets(): Promise<ApiResponse<PresetDto[]>> {
        return this.get<PresetDto[]>('/api/presets');
    }

    async addPreset(preset: PresetDto): Promise<ApiResponse<StatusDto>> {
        return this.post<StatusDto>('/api/presets/add', preset);
    }

    async updatePreset(preset: PresetDto): Promise<ApiResponse<StatusDto>> {
        return this.post<StatusDto>('/api/presets/update', preset);
    }

    async deletePreset(name: string): Promise<ApiResponse<StatusDto>> {
        return this.post<StatusDto>('/api/presets/delete', { name });
    }

    async applyPreset(data: {
        name: string;
        overrides?: any;
    }): Promise<ApiResponse<StatusDto>> {
        return this.post<StatusDto>('/api/presets/apply', data);
    }

    // ========== БАЗОВЫЕ МЕТОДЫ ==========

    private async proxy<T = any>(config: ProxyRequest): Promise<ApiResponse<T>> {
        try {
            const cleanConfig = JSON.parse(JSON.stringify(config))
            const response = await window.DeviceSDK.callMethod<ApiResponse<T>>('proxy', cleanConfig)

            if (!response.success) {
                return response
            }

            return response
        } catch (error: any) {
            if (error?.success === false) {
                return error as ApiErrorResponse
            }
            return {
                success: false,
                message: error?.message || 'Неизвестная ошибка',
                timestamp: new Date().toISOString(),
            }
        }
    }

    private get<T = any>(path: string, query?: any, headers?: any) {
        return this.proxy<T>({ method: 'GET', path, query, headers })
    }
    private post<T = any>(path: string, body?: any, headers?: any) {
        return this.proxy<T>({ method: 'POST', path, body, headers })
    }
}

export const apiService = new ApiService();