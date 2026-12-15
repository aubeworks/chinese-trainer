// 長文の段落ごと通訳練習(逐次通訳の練習)
// 原文の段落を再生 → 訳出ポーズ(模範訳は伏せる) → 模範訳の段落を再生、を段落ごとに進める。
// 会話スクリプト(段落に話者ラベルがある長文)は「自動」で、日本側の発言は日→中、
// 中国側の発言は中→日として出題する。
import { useEffect, useMemo, useRef, useState } from 'react'
import { cancelSpeech, speakJa, speakZh } from '../services/speech'
import { splitSentences } from '../utils'

export interface InterpParagraph {
  zh: string
  ja: string
  /** 'ja' = 日本側の発言、'zh' = 中国側の発言、null = 話者なし(通常の長文) */
  speaker: 'ja' | 'zh' | null
}

type Direction = 'auto' | 'ja-zh' | 'zh-ja'
/** 一度に訳す長さ: 段落の数(0 = 全文まとめて) */
type Chunk = 1 | 2 | 0
type Phase = 'idle' | 'speak' | 'pause' | 'confirm' | 'done'

interface Props {
  paragraphs: InterpParagraph[]
  rate: number
  voiceURI: string | null
  pauseScale: number
  hideSource: boolean
  onPauseScaleChange: (scale: number) => void
  onHideSourceChange: (hide: boolean) => void
  onFinish: () => void
  onClose: () => void
}

/** 同じ話者の続いた段落を、size段落ずつまとめる(0 = 話者が変わるまで全部) */
function mergeParagraphs(paragraphs: InterpParagraph[], size: Chunk): InterpParagraph[] {
  if (size === 1) return paragraphs
  const out: InterpParagraph[] = []
  let n = 0
  for (const p of paragraphs) {
    const last = out[out.length - 1]
    if (last && last.speaker === p.speaker && (size === 0 || n < size)) {
      out[out.length - 1] = { ...last, zh: `${last.zh}\n${p.zh}`, ja: `${last.ja}\n${p.ja}` }
      n++
    } else {
      out.push(p)
      n = 1
    }
  }
  return out
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms))
}

export default function ParagraphInterpreter({
  paragraphs: allParagraphs,
  rate,
  voiceURI,
  pauseScale,
  hideSource,
  onPauseScaleChange,
  onHideSourceChange,
  onFinish,
  onClose,
}: Props) {
  const [chunk, setChunk] = useState<Chunk>(1)
  const paragraphs = useMemo(() => mergeParagraphs(allParagraphs, chunk), [allParagraphs, chunk])
  // 同じ話者の段落が続かない会話では、まとめる設定は意味がないので出さない
  const canMerge = useMemo(() => mergeParagraphs(allParagraphs, 0).length < allParagraphs.length, [allParagraphs])
  const hasSpeakers = paragraphs.some((p) => p.speaker)
  const [direction, setDirection] = useState<Direction>('auto')
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>('idle')
  const [pauseUntil, setPauseUntil] = useState<number | null>(null)
  const [pauseLeft, setPauseLeft] = useState(0)
  const tokenRef = useRef(0)

  // 画面を離れたら再生を止める
  useEffect(
    () => () => {
      tokenRef.current++
      cancelSpeech()
    },
    []
  )

  // 訳出ポーズの残り秒数
  useEffect(() => {
    if (pauseUntil === null) {
      setPauseLeft(0)
      return
    }
    const tick = () => setPauseLeft(Math.max(0, Math.ceil((pauseUntil - Date.now()) / 1000)))
    tick()
    const timer = window.setInterval(tick, 250)
    return () => window.clearInterval(timer)
  }, [pauseUntil])

  /** この段落の原文が日本語か(=日→中で出題するか) */
  const sourceIsJa = (p: InterpParagraph) =>
    direction === 'ja-zh' ? true : direction === 'zh-ja' ? false : p.speaker ? p.speaker === 'ja' : true

  /** 段落を文に分けて読み上げる(長い文章をまとめて渡すと途中で切れるブラウザがあるため) */
  const speakParagraph = async (text: string, ja: boolean, token: number) => {
    for (const s of splitSentences(text)) {
      if (token !== tokenRef.current) return
      if (ja) await speakJa(s, rate)
      else await speakZh(s, rate, voiceURI)
    }
  }

  const run = async (start: number) => {
    const token = ++tokenRef.current
    cancelSpeech()
    for (let i = start; i < paragraphs.length; i++) {
      if (token !== tokenRef.current) return
      setIndex(i)
      const p = paragraphs[i]
      const ja = sourceIsJa(p)
      const source = ja ? p.ja : p.zh
      const target = ja ? p.zh : p.ja
      setPhase('speak')
      const t0 = Date.now()
      await speakParagraph(source, ja, token)
      if (token !== tokenRef.current) return
      const measured = Date.now() - t0
      const estimated = ((ja ? source.length * 250 : source.length * 320) / (rate || 1))
      // 段落の通訳は文より時間がかかるため、聞いた長さの1.5倍+1.5秒を基準にする
      const pauseMs = Math.max(measured, estimated) * pauseScale * 1.5 + 1500
      setPhase('pause')
      setPauseUntil(Date.now() + pauseMs)
      await sleep(pauseMs)
      setPauseUntil(null)
      if (token !== tokenRef.current) return
      setPhase('confirm')
      await speakParagraph(target, !ja, token)
      if (token !== tokenRef.current) return
      await sleep(800)
    }
    if (token === tokenRef.current) {
      setPhase('done')
      onFinish()
    }
  }

  const stop = () => {
    tokenRef.current++
    cancelSpeech()
    setPauseUntil(null)
    setPhase('idle')
  }

  const running = phase === 'speak' || phase === 'pause' || phase === 'confirm'
  const current = paragraphs[Math.min(index, paragraphs.length - 1)]
  const ja = current ? sourceIsJa(current) : true
  const showTarget = phase === 'confirm' || phase === 'done'

  const goTo = (i: number) => {
    const n = Math.max(0, Math.min(i, paragraphs.length - 1))
    if (running) void run(n)
    else {
      setIndex(n)
      setPhase('idle')
    }
  }

  return (
    <div className="card" style={{ marginBottom: 16 }}>
      <div className="btn-row" style={{ marginBottom: 10 }}>
        <strong>🗣 段落ごとの通訳練習</strong>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          {Math.min(index + 1, paragraphs.length)} / {paragraphs.length}
        </span>
        <span style={{ flex: 1 }} />
        <button type="button" className="btn btn-sm" onClick={() => { stop(); onClose() }}>
          ✕ 閉じる
        </button>
      </div>

      <div className="btn-row" style={{ marginBottom: 12 }}>
        <select
          value={direction}
          onChange={(e) => {
            stop()
            setDirection(e.target.value as Direction)
          }}
          style={{ width: 'auto' }}
          aria-label="通訳の方向"
        >
          <option value="auto">{hasSpeakers ? '自動(話者に合わせる)' : '自動(日→中)'}</option>
          <option value="ja-zh">日→中</option>
          <option value="zh-ja">中→日</option>
        </select>
        {canMerge && (
          <select
            value={chunk}
            onChange={(e) => {
              stop()
              setIndex(0)
              setChunk(Number(e.target.value) as Chunk)
            }}
            style={{ width: 'auto' }}
            aria-label="一度に訳す長さ"
          >
            <option value={1}>1段落ずつ</option>
            <option value={2}>2段落ずつ</option>
            <option value={0}>全文まとめて</option>
          </select>
        )}
        <select
          value={pauseScale}
          onChange={(e) => onPauseScaleChange(Number(e.target.value))}
          style={{ width: 'auto' }}
          aria-label="ポーズの長さ"
        >
          <option value={0.8}>ポーズ短め</option>
          <option value={1.2}>ポーズ標準</option>
          <option value={1.6}>ポーズ長め</option>
        </select>
        <button
          type="button"
          className={`btn btn-sm ${hideSource ? 'active' : ''}`}
          onClick={() => onHideSourceChange(!hideSource)}
          title="原文を表示せず、耳だけで聞いて訳す"
        >
          🙈 原文を隠す
        </button>
      </div>

      {current && phase !== 'done' && (
        <div className="paragraph-block" style={{ marginBottom: 12 }}>
          <div className="btn-row" style={{ marginBottom: 8 }}>
            {current.speaker && (
              <span className="badge">{current.speaker === 'ja' ? '日本側の発言' : '中国側の発言'}</span>
            )}
            <span className="badge">{ja ? '日→中' : '中→日'}</span>
            {running && (
              <span className={`shadow-status ${phase}`} style={{ fontSize: '0.9rem', padding: '4px 12px' }}>
                {phase === 'speak' && '🎧 原文を聞いてください'}
                {phase === 'pause' && `🗣 ${ja ? '中国語' : '日本語'}に通訳(あと ${pauseLeft} 秒)`}
                {phase === 'confirm' && '✅ 模範訳'}
              </span>
            )}
          </div>
          {/* 原文 */}
          {hideSource && !showTarget ? (
            <div className="ja-text">🙈 原文は非表示です</div>
          ) : (
            <div className={ja ? 'ja-text' : 'zh-text'} style={{ whiteSpace: 'pre-line', ...(ja ? { fontSize: '1.05rem', color: 'var(--text)' } : { fontSize: '1.2rem' }) }}>
              {ja ? current.ja : current.zh}
            </div>
          )}
          {/* 模範訳(答え合わせまで伏せる) */}
          {showTarget && (
            <div
              className={ja ? 'zh-text' : 'ja-text'}
              style={{ marginTop: 10, whiteSpace: 'pre-line', ...(ja ? { fontSize: '1.2rem' } : {}) }}
            >
              {ja ? current.zh : current.ja}
            </div>
          )}
        </div>
      )}

      {phase === 'done' && <div className="info-box">✅ すべての段落を練習しました。</div>}

      <div className="btn-row">
        <button type="button" className="btn btn-sm" onClick={() => goTo(index - 1)} disabled={index === 0}>
          ⏮ 前の段落
        </button>
        {running ? (
          <button type="button" className="btn btn-primary" onClick={stop}>
            ⏸ 停止
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => void run(phase === 'done' ? 0 : index)}
          >
            {phase === 'done' ? '↻ 最初から' : '▶ 開始'}
          </button>
        )}
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => goTo(index + 1)}
          disabled={index >= paragraphs.length - 1}
        >
          ⏭ 次の段落
        </button>
      </div>
    </div>
  )
}
