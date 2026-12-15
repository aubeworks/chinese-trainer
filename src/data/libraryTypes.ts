// 内蔵教材ライブラリのエントリ型(library.ts と extra/*.ts で共有)
//   [種類('w'=word/'s'=sentence/'a'=article), カテゴリ, サブカテゴリ, 中国語, 日本語, 難易度, タグ?, 出典?]
export type Entry = [
  t: 'w' | 's' | 'a',
  category: string,
  subcategory: string,
  zh: string,
  ja: string,
  difficulty: number,
  tags?: string[],
  /** 出典(「媒体名「記事名」日付 URL」)。省略時は「ライブラリ」 */
  source?: string,
]
