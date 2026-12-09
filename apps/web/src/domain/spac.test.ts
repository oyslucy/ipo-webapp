import { describe, expect, it } from 'vitest'
import { isSpac } from './spac'

describe('isSpac', () => {
  it('detects both naming styles', () => {
    expect(isSpac('신영스팩12호')).toBe(true)
    expect(isSpac('비엔케이제4호기업인수목적')).toBe(true)
  })
  it('leaves operating companies alone', () => {
    expect(isSpac('에이엘로봇')).toBe(false)
  })
})
