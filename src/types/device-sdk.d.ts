interface DeviceSDKConfig {
    source: 'device-sdk-config'
    deviceId: string
}

interface DeviceSDKInterface {
    version: string
    init(callback: () => void): void
    callMethod<T=any>(
        action: string,
        params?: any,
        callback?: (data: any, error: Error | null) => void
    ): Promise<T>
    on(event: string, callback: (payload: any) => void): () => void
    emit(event: string, payload: any): void
    onConfig(callback: (config: DeviceSDKConfig) => void): void
    getConfig(): DeviceSDKConfig | null
}

interface Window {
    DeviceSDK: DeviceSDKInterface
}