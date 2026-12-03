export type Orientation = "horizontal" | "vertical";

export interface SliderTransform {
    scale: number;
    offsetX: number;
    offsetY: number;
}

export interface CompareSliderProps {
    before: string;
    after: string;
    position?: number;
    onPositionChange?: (position: number) => void;
    orientation?: Orientation;
    showLabels?: boolean;
    beforeLabel?: string;
    afterLabel?: string;
    className?: string;
    style?: React.CSSProperties;
    disabled?: boolean;
    altBefore?: string;
    altAfter?: string;
}

export interface CompareSliderRef {
    getPosition: () => number;
    setPosition: (position: number) => void;
    reset: () => void;
    zoomIn: () => void;
    zoomOut: () => void;
    getSnapshotBlob: (options?: SnapshotOptions) => Promise<Blob | null>;
}

export interface SnapshotOptions {
    showLabels?: boolean;
    backgroundColor?: string;
    dividerColor?: string;
    handleColor?: string;
    labelColor?: string;
    labelBackground?: string;
}
