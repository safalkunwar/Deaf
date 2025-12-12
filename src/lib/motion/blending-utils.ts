export const lerp = (start: number, end: number, t: number) => {
  return start * (1 - t) + end * t;
};

export const blendMotion = (current: any, target: any, alpha: number) => {
  // Placeholder for complex bone/blendshape interpolation
  return target; 
};
