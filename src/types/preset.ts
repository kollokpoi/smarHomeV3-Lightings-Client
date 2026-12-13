import { Range } from "./range";
export type Preset = {
    isSelected: boolean;
    isUpdated: boolean;
    ranges: Range[];
    
    brightness: number;
    power: boolean;
    name: string;
}