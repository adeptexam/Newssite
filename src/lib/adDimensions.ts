/** Use intrinsic creative dimensions; placement recommendations are fallback only. */
export function adAspect(width?: number | null | undefined, height?: number | null | undefined, fallback = "728/90"): string {
  return width && height && width > 0 && height > 0 ? `${width}/${height}` : fallback;
}