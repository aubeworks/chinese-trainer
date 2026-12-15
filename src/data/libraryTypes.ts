// 内蔵教材ライブラリのエントリ型(library.ts と extra/*.ts で共有)
//   [種類('w'=word/'s'=sentence/'a'=article), カテゴリ, サブカテゴリ, 中国語, 日本語, 難易度, タグ?, 出典?, メモ?]
export type Entry = [
  t: 'w' | 's' | 'a',
  category: string,
  subcategory: string,
  zh: string,
  ja: string,
  difficulty: number,
  tags?: string[],
  /** 出典(「媒体名「記事名」日付 URL」)。省略時・空文字は「ライブラリ」 */
  source?: string,
  /** 学習メモ(ニュアンスの解説・要点・通訳メモの例)。答え合わせのときに表示する */
  memo?: string,
]
