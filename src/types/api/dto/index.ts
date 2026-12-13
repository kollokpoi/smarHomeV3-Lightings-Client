import type { RangeSettingsDto } from './rangeSettingsDto';
export type { RangeSettingsDto } from './rangeSettingsDto';
export * from './effectSettingsDto';

export interface LedSettingsDto extends AllLedDto {
    ledCount: number;
}

export interface PresetDto extends AllLedDto {
    name: string;
}

export interface StatusDto {
    id: number;
    status: string;
}

interface AllLedDto {
    power: boolean;
    brightness: number;
    ranges: RangeSettingsDto[];
}