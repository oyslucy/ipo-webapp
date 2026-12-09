// The source has no SPAC flag; every listed SPAC carries one of these in its legal name.
const SPAC_MARKERS = ['스팩', '기업인수목적'] as const

export function isSpac(name: string): boolean {
  return SPAC_MARKERS.some((marker) => name.includes(marker))
}
