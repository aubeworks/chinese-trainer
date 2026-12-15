// ピンイン生成サービス(pinyin-proを使用)
// 第一優先: 声調記号付き / 第二優先: 数字四声
import { convert, pinyin } from 'pinyin-pro'
import { findPinyinFixes } from './pinyinFixes'

const isHan = (c: string) => /\p{Script=Han}/u.test(c)
const isTone4 = (p: string) => /[àèìòùǜ]/.test(p)

/** 1文字ごとの読み(声調記号付き)。多音字は文脈で補正する。漢字以外は文字をそのまま返す */
export function toPinyinChars(zh: string): string[] {
  const chars = [...zh]
  const readings = pinyin(zh, { toneType: 'symbol', type: 'array' })
  if (readings.length !== chars.length) return readings

  const fixes = findPinyinFixes(zh)
  let offset = 0
  chars.forEach((c, i) => {
    const fixed = fixes.get(offset)
    offset += c.length
    if (fixed === undefined || fixed === readings[i]) return
    readings[i] = fixed
    // 直前の「不」「一」は、後ろの声調が変わると変調も変わる
    const prev = readings[i - 1]
    if (chars[i - 1] === '不' && (prev === 'bù' || prev === 'bú')) readings[i - 1] = isTone4(fixed) ? 'bú' : 'bù'
    if (chars[i - 1] === '一' && (prev === 'yì' || prev === 'yí')) readings[i - 1] = isTone4(fixed) ? 'yí' : 'yì'
  })
  return readings
}

/** 1文字ごとの読み(数字四声、軽声は0) */
export function toPinyinCharsNumeric(zh: string): string[] {
  return toPinyinChars(zh).map((p) => convert(p, { format: 'symbolToNum' }))
}

/** 中国語テキストから声調記号付きピンインを生成する */
export function toPinyin(zh: string): string {
  try {
    const chars = [...zh]
    const readings = toPinyinChars(zh)
    if (readings.length !== chars.length) return pinyin(zh, { toneType: 'symbol', nonZh: 'consecutive' })
    // 漢字は1音節ずつ空白で区切り、数字・英字・記号の連続はまとめる
    let out = ''
    chars.forEach((c, i) => {
      if (i > 0 && (isHan(c) || isHan(chars[i - 1]))) out += ' '
      out += readings[i]
    })
    return out
  } catch {
    // 生成失敗時は数字四声を試す
    return toPinyinNumeric(zh)
  }
}

/** 数字四声付きピンインを生成する */
export function toPinyinNumeric(zh: string): string {
  try {
    return pinyin(zh, { toneType: 'num', nonZh: 'consecutive' })
  } catch {
    return ''
  }
}

/** ピンインが未設定なら自動生成して返す(既存値優先) */
export function ensurePinyin(zh: string, existing?: string): string {
  if (existing && existing.trim().length > 0) return existing
  return toPinyin(zh)
}
