import type { RangeSettingsDto } from "./api";

export type SyncPayload =
    | { value: number }
    | { id: number }
    | { name: string; overrides?: Record<string, any> }
    | RangeSettingsDto;