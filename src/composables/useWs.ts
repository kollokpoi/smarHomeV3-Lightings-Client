// composables/useWs.ts
import { ref, onMounted, onUnmounted } from 'vue'
import type { WSRequest } from '@/types/requests'
import type { WSEventResponse } from '@/types/responses/wsEventResponse'

let initPromise: Promise<string> | null = null

function ensureInit(): Promise<string> {
    if (initPromise) return initPromise
    initPromise = new Promise<string>((resolve) => {
        const tryInit = () => {
            if (!window.DeviceSDK) {
                setTimeout(tryInit, 50)
                return
            }
            window.DeviceSDK.init(() => {
                window.DeviceSDK.onConfig((cfg: any) => {
                    resolve(cfg.deviceId)
                })
            })
        }
        tryInit()
    })
    return initPromise
}

export function useWs() {
    const connected = ref(false)
    const deviceId = ref<string | null>(null)
    let mounted = false

    async function connect() {
        if (!mounted) return
        const id = await ensureInit()
        if (!mounted) return
        deviceId.value = id
        connected.value = true
        await subscribe(id)
    }

    function sendRequest<T = any>(request: WSRequest): Promise<T> {
        const plain = JSON.parse(JSON.stringify({ ...request, deviceId: deviceId.value }))
        return window.DeviceSDK.callMethod('ws.sendRequest', plain)
    }
    function subscribe(deviceId: string) {
        return window.DeviceSDK.callMethod('ws.subscribe', { deviceId })
    }
    function unsubscribe(deviceId: string) {
        return window.DeviceSDK.callMethod('ws.unsubscribe', { deviceId })
    }
    function isSubscribed(deviceId: string) {
        return window.DeviceSDK.callMethod('ws.isSubscribed', { deviceId })
    }
    function onEvent(cb: (event: WSEventResponse) => void) {
        return window.DeviceSDK.on('ws-event', cb)
    }

    onMounted(() => { mounted = true; connect() })
    onUnmounted(() => { mounted = false })

    return {
        connected,
        deviceId,
        init: ensureInit,
        sendRequest,
        subscribe,
        unsubscribe,
        isSubscribed,
        onEvent,
    }
}