(function () {
    'use strict';

    let requestId = 0;
    const pending = new Map();
    const listeners = new Map();
    const readyCallbacks = [];
    let ready = false;

    let config = null;
    const configCallbacks = [];

    function send(msg) {
        window.parent.postMessage({ source: 'device-sdk', ...msg }, '*');
    }

    function handleMessage(event) {
        const data = event.data;

        // Конфиг от родителя
        if (data?.source === 'device-sdk-config') {
            config = data;
            configCallbacks.forEach(cb => cb(data));
            configCallbacks.length = 0;
            return;
        }

        if (!data || data.source !== 'device-sdk-response') return;

        if (data.type === 'ready') {
            ready = true;
            readyCallbacks.forEach(cb => cb());
            readyCallbacks.length = 0;
            return;
        }

        if (data.id && pending.has(data.id)) {
            const { resolve, reject, timer } = pending.get(data.id);
            pending.delete(data.id);
            clearTimeout(timer);
            if (data.success) resolve(data.data);
            else reject(new Error(data.error));
            return;
        }

        if (data.type === 'event' && data.event) {
            const cbs = listeners.get(data.event) || [];
            cbs.forEach(cb => {
                try { cb(data.payload); } catch (e) { console.error(e); }
            });
        }
    }

    window.addEventListener('message', handleMessage);

    window.DeviceSDK = {
        init(cb) {
            if (ready) { cb(); return; }
            readyCallbacks.push(cb);
            send({ type: 'hello' });
        },

        rest(method, url, data, callback) {
            return this.callMethod('rest', { method, url, data }, callback);
        },
        get(url, params, callback) { return this.rest('GET', url, params, callback); },
        post(url, data, callback) { return this.rest('POST', url, data, callback); },
        put(url, data, callback) { return this.rest('PUT', url, data, callback); },
        delete(url, data, callback) { return this.rest('DELETE', url, data, callback); },

        proxy(action, payload, callback) {
            return this.callMethod('proxy', config, callback);
        },

        callMethod(action, params, callback) {
            const id = `sdk_${++requestId}_${Date.now()}`;
            const promise = new Promise((resolve, reject) => {
                const timer = setTimeout(() => {
                    if (pending.has(id)) {
                        pending.delete(id);
                        reject(new Error('SDK timeout'));
                    }
                }, 90000);
                pending.set(id, { resolve, reject, timer, action });
            });

            send({ type: 'request', id, action, params: params || {} });

            if (typeof callback === 'function') {
                promise.then(d => callback(d, null), e => callback(null, e));
            }
            return promise;
        },

        on(event, callback) {
            if (!listeners.has(event)) listeners.set(event, []);
            listeners.get(event).push(callback);
            return () => {
                const arr = listeners.get(event) || [];
                const i = arr.indexOf(callback);
                if (i > -1) arr.splice(i, 1);
            };
        },


        onConfig(cb) {
            if (config) cb(config);
            else configCallbacks.push(cb);
        },

        getConfig() {
            return config;
        },
    };
})();