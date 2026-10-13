export const random = (min: number, max: number) => Math.random() * (max - min) + min;

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
