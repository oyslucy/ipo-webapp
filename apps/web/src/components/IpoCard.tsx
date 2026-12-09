import type { Ipo } from '../domain/ipo'
import {
  formatDate,
  formatPriceBand,
  formatRange,
  formatRatio,
  formatWon,
} from '../domain/format'
import { formatPriceWithReturn, returnRate, toneOf, type Tone } from '../domain/performance'
import { isWithdrawn, type TabId } from '../domain/tabs'
import { isSpac } from '../domain/spac'
import { FavoriteButton } from './FavoriteButton'
import { SpacBadge } from './SpacBadge'
import { TONE_TEXT } from './toneStyle'

interface Props {
  ipo: Ipo
  tab: TabId
  favorite: boolean
  onSelect: (ipo: Ipo) => void
  onToggleFavorite: (code: string) => void
}

interface Fact {
  label: string
  value: string
  tone?: Tone
}

function priceFact(label: string, price: number | null, offer: number | null): Fact {
  return { label, value: formatPriceWithReturn(price, offer), tone: toneOf(returnRate(price, offer)) }
}

function performanceFacts(ipo: Ipo): Fact[] {
  const { performance } = ipo
  if (performance === null) return []
  return [
    priceFact('시초가', performance.open, ipo.fixed_price),
    priceFact('최근가', performance.latest_close, ipo.fixed_price),
  ]
}

function factsFor(ipo: Ipo, tab: TabId): Fact[] {
  const underwriter = { label: '주관사', value: ipo.underwriters.join(', ') || '-' }
  const institution = { label: '기관경쟁률', value: formatRatio(ipo.institution_ratio) }
  const price =
    ipo.fixed_price !== null
      ? { label: '공모가', value: formatWon(ipo.fixed_price) }
      : { label: '희망가', value: formatPriceBand(ipo.hope_price_low, ipo.hope_price_high) }
  switch (tab) {
    case 'subscription':
    case 'upcoming':
      return [
        { label: '청약', value: formatRange(ipo.subscription_start, ipo.subscription_end) },
        price,
        institution,
        underwriter,
      ]
    case 'forecast':
      return [
        { label: '수요예측', value: formatRange(ipo.forecast_start, ipo.forecast_end) },
        price,
        underwriter,
      ]
    case 'listing':
    case 'listed':
      return [
        { label: '상장일', value: formatDate(ipo.listing_on) },
        price,
        ...performanceFacts(ipo),
        institution,
        { label: '청약경쟁률', value: formatRatio(ipo.competition_ratio) },
        underwriter,
      ]
    case 'examination':
      return [
        { label: '청구일', value: formatDate(ipo.review_requested_on) },
        underwriter,
      ]
  }
}

export function IpoCard({ ipo, tab, favorite, onSelect, onToggleFavorite }: Props) {
  const withdrawn = isWithdrawn(ipo)
  // The star sits beside the card button rather than inside it; nested buttons are invalid.
  return (
    <div className={`relative ${withdrawn ? 'opacity-50' : ''}`}>
      <button
        onClick={() => onSelect(ipo)}
        className="w-full rounded-2xl border border-gray-100 bg-white p-4 text-left shadow-sm transition active:scale-[0.99] active:bg-gray-50"
      >
        <div className="flex items-center gap-2 pr-8">
          <h3 className="truncate text-base font-semibold">{ipo.name}</h3>
          {ipo.market && (
            <span className="shrink-0 rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500">
              {ipo.market}
            </span>
          )}
          {isSpac(ipo.name) && <SpacBadge />}
          {withdrawn && (
            <span className="shrink-0 rounded bg-red-50 px-1.5 py-0.5 text-xs text-red-500">
              철회
            </span>
          )}
        </div>
        {ipo.industry && <p className="mt-0.5 truncate pr-8 text-xs text-gray-400">{ipo.industry}</p>}
        <dl className="mt-3 space-y-1 text-sm">
          {factsFor(ipo, tab).map((fact) => (
            <div key={fact.label} className="flex justify-between gap-4">
              <dt className="shrink-0 text-gray-500">{fact.label}</dt>
              <dd className={`truncate font-medium tabular-nums ${TONE_TEXT[fact.tone ?? 'flat']}`}>
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </button>
      <FavoriteButton
        active={favorite}
        name={ipo.name}
        onToggle={() => onToggleFavorite(ipo.code)}
        className="absolute top-2 right-2"
      />
    </div>
  )
}
