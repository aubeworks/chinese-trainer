// ライブラリの追加教材(パックごとに末尾へ追記される)
// IDは「パックID-キー-連番」で採番されるため、各パートは互いに独立している。
// 今後追加するときは既存パートを並べ替えず、新しいキー(x2 など)のファイルを足すこと。
import type { Entry } from '../libraryTypes'
import { entries as libNkEpoxy } from './lib-nk-epoxy'
import { entries as libNkProps } from './lib-nk-props'
import { entries as libNkApps } from './lib-nk-apps'
import { entries as libNkTech } from './lib-nk-tech'
import { entries as libNkSales } from './lib-nk-sales'
import { entries as libNkNumbers } from './lib-nk-numbers'
import { entries as libNkInterp } from './lib-nk-interp'
import { entries as libNkArticlesA } from './lib-nk-articles-a'
import { entries as libNkArticlesB } from './lib-nk-articles-b'
import { entries as libNkTechX2 } from './lib-nk-tech-x2'
import { entries as libNkDialoguesA } from './lib-nk-dialogues-a'
import { entries as libNkDialoguesB } from './lib-nk-dialogues-b'
import { entries as libNkConsult } from './lib-nk-consult'
import { entries as libNkPresent } from './lib-nk-present'
import { entries as libNkQc } from './lib-nk-qc'
import { entries as libNkSafety } from './lib-nk-safety'
import { entries as libNkCompanies } from './lib-nk-companies'
import { entries as libNkNewsA } from './lib-nk-news-a'
import { entries as libNkNewsB } from './lib-nk-news-b'
import { entries as libNkNewsC } from './lib-nk-news-c'
import { entries as libNkNewsD } from './lib-nk-news-d'
import { entries as libNkRawA } from './lib-nk-raw-a'
import { entries as libNkRawB } from './lib-nk-raw-b'
import { entries as libNkRawtalkA } from './lib-nk-rawtalk-a'
import { entries as libNkRawtalkB } from './lib-nk-rawtalk-b'
import { entries as libNkRawtalkC } from './lib-nk-rawtalk-c'
import { entries as libNkRawtalkD } from './lib-nk-rawtalk-d'
import { entries as libNkGistA } from './lib-nk-gist-a'
import { entries as libNkGistB } from './lib-nk-gist-b'
import { entries as libNkSpeechA } from './lib-nk-speech-a'
import { entries as libNkSpeechB } from './lib-nk-speech-b'
import { entries as libNkWechat } from './lib-nk-wechat'
import { entries as libNkTravel } from './lib-nk-travel'
import { entries as libNkSjz } from './lib-nk-sjz'
import { entries as libNkPlant } from './lib-nk-plant'
import { entries as libColloquial } from './lib-colloquial'
import { entries as libNews } from './lib-news'
import { entries as libChem } from './lib-chem'
import { entries as libTrade } from './lib-trade'
import { entries as libSales } from './lib-sales'
import { entries as libNego } from './lib-nego'
import { entries as libBiz } from './lib-biz'
import { entries as libDaily } from './lib-daily'
import { entries as libConnectors } from './lib-connectors'
import { entries as libArticlesA } from './lib-articles-a'
import { entries as libArticlesB } from './lib-articles-b'
import { entries as libSynthesis } from './lib-synthesis'
import { entries as libOrganic } from './lib-organic'
import { entries as libCnHistory } from './lib-cn-history'
import { entries as libCnFigures } from './lib-cn-figures'
import { entries as libCnGeo } from './lib-cn-geo'
import { entries as libCnSociety } from './lib-cn-society'
import { entries as libTwHistory } from './lib-tw-history'
import { entries as libTwSociety } from './lib-tw-society'
import { entries as libTwGeo } from './lib-tw-geo'
import { entries as libPhone } from './lib-phone'
import { entries as libWebmeeting } from './lib-webmeeting'
import { entries as libAudit } from './lib-audit'
import { entries as libHotel } from './lib-hotel'
import { entries as libDining } from './lib-dining'
import { entries as libBanquet } from './lib-banquet'
import { entries as libAirport } from './lib-airport'
import { entries as libReport } from './lib-report'
import { entries as libWorldGeo } from './lib-world-geo'
import { entries as packArticlesA } from './pack-articles-a'
import { entries as packArticlesB } from './pack-articles-b'
import { entries as packChemistry } from './pack-chemistry'
import { entries as packDaily } from './pack-daily'
import { entries as packSales } from './pack-sales'

export interface ExtraPart {
  key: string
  entries: Entry[]
}

export const EXTRA_PARTS: Record<string, ExtraPart[]> = {
  'lib-colloquial': [{ key: 'x1', entries: libColloquial }],
  'lib-news': [{ key: 'x1', entries: libNews }],
  'lib-chem': [{ key: 'x1', entries: libChem }],
  'lib-trade': [{ key: 'x1', entries: libTrade }],
  'lib-sales': [{ key: 'x1', entries: libSales }],
  'lib-nego': [{ key: 'x1', entries: libNego }],
  'lib-biz': [{ key: 'x1', entries: libBiz }],
  'lib-daily': [{ key: 'x1', entries: libDaily }],
  'lib-connectors': [{ key: 'x1', entries: libConnectors }],
  'lib-articles': [{ key: 'x1a', entries: libArticlesA }, { key: 'x1b', entries: libArticlesB }],
  'lib-synthesis': [{ key: 'x1', entries: libSynthesis }],
  'lib-organic': [{ key: 'x1', entries: libOrganic }],
  'lib-cn-history': [{ key: 'x1', entries: libCnHistory }],
  'lib-cn-figures': [{ key: 'x1', entries: libCnFigures }],
  'lib-cn-geo': [{ key: 'x1', entries: libCnGeo }],
  'lib-cn-society': [{ key: 'x1', entries: libCnSociety }],
  'lib-tw-history': [{ key: 'x1', entries: libTwHistory }],
  'lib-tw-society': [{ key: 'x1', entries: libTwSociety }],
  'lib-tw-geo': [{ key: 'x1', entries: libTwGeo }],
  'lib-phone': [{ key: 'x1', entries: libPhone }],
  'lib-webmeeting': [{ key: 'x1', entries: libWebmeeting }],
  'lib-audit': [{ key: 'x1', entries: libAudit }],
  'lib-hotel': [{ key: 'x1', entries: libHotel }],
  'lib-dining': [{ key: 'x1', entries: libDining }],
  'lib-banquet': [{ key: 'x1', entries: libBanquet }],
  'lib-airport': [{ key: 'x1', entries: libAirport }],
  'lib-report': [{ key: 'x1', entries: libReport }],
  'lib-world-geo': [{ key: 'x1', entries: libWorldGeo }],
  'pack-articles': [{ key: 'x1a', entries: packArticlesA }, { key: 'x1b', entries: packArticlesB }],
  'pack-chemistry': [{ key: 'x1', entries: packChemistry }],
  'pack-daily': [{ key: 'x1', entries: packDaily }],
  'pack-sales': [{ key: 'x1', entries: packSales }],
  'lib-nk-epoxy': [{ key: 'x1', entries: libNkEpoxy }],
  'lib-nk-props': [{ key: 'x1', entries: libNkProps }],
  'lib-nk-apps': [{ key: 'x1', entries: libNkApps }],
  'lib-nk-tech': [{ key: 'x1', entries: libNkTech }, { key: 'x2', entries: libNkTechX2 }],
  'lib-nk-sales': [{ key: 'x1', entries: libNkSales }],
  'lib-nk-numbers': [{ key: 'x1', entries: libNkNumbers }],
  'lib-nk-interp': [{ key: 'x1', entries: libNkInterp }],
  'lib-nk-articles': [{ key: 'x1a', entries: libNkArticlesA }, { key: 'x1b', entries: libNkArticlesB }],
  'lib-nk-dialogues': [{ key: 'x1a', entries: libNkDialoguesA }, { key: 'x1b', entries: libNkDialoguesB }],
  'lib-nk-consult': [{ key: 'x1', entries: libNkConsult }],
  'lib-nk-present': [{ key: 'x1', entries: libNkPresent }],
  'lib-nk-qc': [{ key: 'x1', entries: libNkQc }],
  'lib-nk-safety': [{ key: 'x1', entries: libNkSafety }],
  'lib-nk-companies': [{ key: 'x1', entries: libNkCompanies }],
  'lib-nk-raw': [
    { key: 'x1a', entries: libNkRawA },
    { key: 'x1b', entries: libNkRawB },
  ],
  'lib-nk-rawtalk': [
    { key: 'x1a', entries: libNkRawtalkA },
    { key: 'x1b', entries: libNkRawtalkB },
    { key: 'x1c', entries: libNkRawtalkC },
    { key: 'x1d', entries: libNkRawtalkD },
  ],
  'lib-nk-gist': [
    { key: 'x1a', entries: libNkGistA },
    { key: 'x1b', entries: libNkGistB },
  ],
  'lib-nk-speech': [
    { key: 'x1a', entries: libNkSpeechA },
    { key: 'x1b', entries: libNkSpeechB },
  ],
  'lib-nk-wechat': [
    { key: 'x1', entries: libNkWechat },
  ],
  'lib-nk-sjz': [
    { key: 'x1', entries: libNkSjz },
  ],
  'lib-nk-travel': [
    { key: 'x1', entries: libNkTravel },
  ],
  'lib-nk-plant': [
    { key: 'x1', entries: libNkPlant },
  ],
  'lib-nk-news': [
    { key: 'x1a', entries: libNkNewsA },
    { key: 'x1b', entries: libNkNewsB },
    { key: 'x1c', entries: libNkNewsC },
    { key: 'x1d', entries: libNkNewsD },
  ],
}
