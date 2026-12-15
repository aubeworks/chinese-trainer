// 長文画面: 長文教材の一覧と、段落・文単位での表示/再生、段落ごとの通訳練習
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import SpeedSelector from '../components/SpeedSelector'
import ParagraphInterpreter from '../components/ParagraphInterpreter'
import { useApp } from '../store/AppContext'
import { cancelSpeech, speakZh } from '../services/speech'
import { parseSpeakerLabel, sortPacksNkFirst, splitParagraphs, splitSentences, splitSourceLinks } from '../utils'
import { toPinyin } from '../services/pinyin'

export default function ArticlesPage() {
  const { items, packs, settings, updateSettings, updateItem, addToQueue, recordStudy } = useApp()
  const [params, setParams] = useSearchParams()
  const selectedId = params.get('id')
  const packFilter = params.get('pack') ?? ''

  const articles = useMemo(() => items.filter((i) => i.type === 'article'), [items])
  const article = articles.find((a) => a.id === selectedId) ?? null

  // 一覧の教材パック絞り込み(長文を含むパックだけを選択肢に出す)
  const articlePacks = useMemo(() => {
    const counts = new Map<string, number>()
    for (const a of articles) counts.set(a.packId, (counts.get(a.packId) ?? 0) + 1)
    return sortPacksNkFirst(packs.filter((p) => counts.has(p.id))).map((p) => ({
      id: p.id,
      label: `${p.icon} ${p.name}(${counts.get(p.id)})`,
    }))
  }, [articles, packs])
  const listed = packFilter ? articles.filter((a) => a.packId === packFilter) : articles

  /** 絞り込みを保ったまま、開く長文を切り替える(null=一覧へ) */
  const openArticle = (id: string | null) =>
    setParams({ ...(packFilter ? { pack: packFilter } : {}), ...(id ? { id } : {}) })

  const [playingKey, setPlayingKey] = useState<string | null>(null)
  const [interpOpen, setInterpOpen] = useState(false)
  const tokenRef = useRef(0)

  // 別の長文を開いたら通訳練習パネルは閉じる
  useEffect(() => setInterpOpen(false), [selectedId])

  // 段落ごとに 中国語/ピンイン/日本語 を対応付ける(会話スクリプトの話者ラベルは外して保持)
  const paragraphs = useMemo(() => {
    if (!article) return []
    const zhParas = splitParagraphs(article.zh)
    const jaParas = splitParagraphs(article.ja)
    return zhParas.map((rawZh, i) => {
      const { speaker, text: zh } = parseSpeakerLabel(rawZh)
      const { text: ja } = parseSpeakerLabel(jaParas[i] ?? '')
      return { zh, ja, speaker, sentences: splitSentences(zh), pinyin: toPinyin(zh) }
    })
  }, [article])

  useEffect(() => {
    // 画面離脱時に再生停止
    return () => {
      tokenRef.current++
      cancelSpeech()
    }
  }, [])

  const stop = () => {
    tokenRef.current++
    cancelSpeech()
    setPlayingKey(null)
  }

  /** 一連の文を順番に再生する */
  const playSequence = async (texts: string[], key: string) => {
    const token = ++tokenRef.current
    cancelSpeech()
    setPlayingKey(key)
    for (const t of texts) {
      if (token !== tokenRef.current) return
      await speakZh(t, settings.rate, settings.voiceURI)
    }
    if (token === tokenRef.current) setPlayingKey(null)
    if (article) recordStudy([article.id])
  }

  // ---- 記事リーダー表示 ----
  if (article) {
    return (
      <div className="page">
        <div className="btn-row" style={{ marginBottom: 12 }}>
          <button type="button" className="btn btn-sm" onClick={() => { stop(); openArticle(null) }}>
            ← 長文一覧へ
          </button>
        </div>
        <h1 className="page-title">
          {article.subcategory || parseSpeakerLabel(article.ja.split('\n')[0]).text.slice(0, 30) || '長文'}
        </h1>

        {/* 出典(URLがある教材のみ) */}
        {article.source.includes('http') && (
          <p className="page-sub">
            出典: {splitSourceLinks(article.source).map((s, i) =>
              s.url ? (
                <a key={i} href={s.url} target="_blank" rel="noopener noreferrer">
                  元記事を開く ↗{' '}
                </a>
              ) : (
                <span key={i}>{s.text} </span>
              )
            )}
            {article.packId === 'lib-nk-news' && (
              <><br />記事の事実をもとに学習用に書き下ろした文章です(原文の転載ではありません)。</>
            )}
          </p>
        )}

        <div className="btn-row" style={{ marginBottom: 16 }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() =>
              playingKey === 'all' ? stop() : void playSequence(paragraphs.flatMap((p) => p.sentences), 'all')
            }
          >
            {playingKey === 'all' ? '⏸ 停止' : '▶ 全文再生'}
          </button>
          <button
            type="button"
            className={`btn ${interpOpen ? 'active' : ''}`}
            onClick={() => {
              stop()
              setInterpOpen((v) => !v)
            }}
          >
            🗣 段落ごとに通訳練習
          </button>
          <SpeedSelector value={settings.rate} onChange={(rate) => updateSettings({ rate })} />
          <button
            type="button"
            className={`btn btn-sm ${article.favorite ? 'active' : ''}`}
            onClick={() => updateItem(article.id, { favorite: !article.favorite })}
          >
            ★ お気に入り
          </button>
          <button type="button" className="btn btn-sm" onClick={() => addToQueue([article.id])}>
            ➕ 学習キュー
          </button>
          <Link to={`/items/${article.id}`} className="btn btn-sm">
            ✏️ 編集
          </Link>
        </div>

        {/* 段落ごとの通訳練習(開いている間は答えが見えないよう本文を隠す) */}
        {interpOpen && (
          <ParagraphInterpreter
            paragraphs={paragraphs}
            rate={settings.rate}
            voiceURI={settings.voiceURI}
            pauseScale={settings.shadowPauseScale}
            hideSource={settings.shadowHideText}
            onPauseScaleChange={(shadowPauseScale) => updateSettings({ shadowPauseScale })}
            onHideSourceChange={(shadowHideText) => updateSettings({ shadowHideText })}
            onFinish={() => recordStudy([article.id])}
            onClose={() => setInterpOpen(false)}
          />
        )}

        {/* 学習メモ(要点・表現・通訳メモの例)。先に自分で考えられるよう、閉じた状態で出す */}
        {article.memo && (
          <details key={article.id} className="card" style={{ marginBottom: 16 }}>
            <summary style={{ cursor: 'pointer', fontWeight: 700 }}>📝 要点・メモを見る</summary>
            <div className="note-box">
              {splitSourceLinks(article.memo).map((s, i) =>
                s.url ? (
                  <a key={i} href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.text}
                  </a>
                ) : (
                  <span key={i}>{s.text}</span>
                )
              )}
            </div>
          </details>
        )}

        {/* 段落ごと: 中国語 → ピンイン → 日本語 */}
        {!interpOpen && paragraphs.map((p, pi) => (
          <div key={pi} className="paragraph-block">
            <div className="btn-row" style={{ marginBottom: 8 }}>
              {p.speaker && <span className="badge">{p.speaker === 'ja' ? '日本側' : '中国側'}</span>}
              <button
                type="button"
                className="btn btn-sm"
                onClick={() =>
                  playingKey === `p${pi}` ? stop() : void playSequence(p.sentences, `p${pi}`)
                }
              >
                {playingKey === `p${pi}` ? '⏸ 停止' : '▶ 段落を再生'}
              </button>
            </div>
            {/* 文ごとにクリックで再生 */}
            {p.sentences.map((s, si) => (
              <div
                key={si}
                className={`sentence-line ${playingKey === `p${pi}s${si}` ? 'playing-now' : ''}`}
                onClick={() =>
                  playingKey === `p${pi}s${si}` ? stop() : void playSequence([s], `p${pi}s${si}`)
                }
                title="クリックでこの文を再生"
              >
                <span className="zh-text" style={{ fontSize: '1.2rem' }}>
                  {s}
                </span>
              </div>
            ))}
            <div className="pinyin-text" style={{ marginTop: 8 }}>
              {p.pinyin}
            </div>
            <div className="ja-text" style={{ marginTop: 6 }}>
              {p.ja}
            </div>
          </div>
        ))}
      </div>
    )
  }

  // ---- 長文一覧 ----
  return (
    <div className="page">
      <h1 className="page-title">長文</h1>
      <p className="page-sub">ニュース・メール・資料などの長文で、自然な言い回しに慣れましょう。</p>

      <div className="btn-row" style={{ marginBottom: 14 }}>
        <Link to="/items/new" className="btn btn-sm">
          + 長文を追加(種類で「長文」を選択)
        </Link>
        <Link to="/paste" className="btn btn-sm">
          📝 貼り付けから追加
        </Link>
      </div>

      {articlePacks.length > 1 && (
        <select
          aria-label="教材パックで絞り込み"
          value={packFilter}
          onChange={(e) => setParams(e.target.value ? { pack: e.target.value } : {})}
          style={{ marginBottom: 14, maxWidth: '100%' }}
        >
          <option value="">すべての長文({articles.length})</option>
          {articlePacks.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
      )}

      {listed.length === 0 ? (
        <EmptyState
          icon="📰"
          message="長文教材がありません"
          hint="貼り付け読み上げやRSSから長文を保存できます"
        />
      ) : (
        listed.map((a) => (
          <div
            key={a.id}
            className="item-card"
            style={{ cursor: 'pointer' }}
            onClick={() => openArticle(a.id)}
          >
            {a.subcategory && <div style={{ fontWeight: 700, marginBottom: 2 }}>{a.subcategory}</div>}
            <div className="zh-text" style={{ fontSize: '1.1rem' }}>
              {a.zh.slice(0, 40)}…
            </div>
            <div className="ja-text" style={{ fontSize: '0.85rem' }}>
              {a.ja.slice(0, 60)}…
            </div>
            <div style={{ marginTop: 6 }}>
              <span className="badge">{a.category}</span>
              {a.favorite && <span className="badge fav">★</span>}
              {a.tags.map((t) => (
                <span key={t} className="tag">
                  #{t}
                </span>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  )
}
