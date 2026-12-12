import { useState } from 'react';
import { AlertTriangle, Check, Copy } from 'lucide-react';
import {
  COMMERCIAL_DETAILS_TO_CONFIRM,
  DELIVERY_SEQUENCE,
  INCLUDED_PAGES,
  NEVER_PROMISE_OUTCOMES,
  OFFER_PILLARS,
  OFFER_SUMMARY,
  SIMPLE_CLOSE_SCRIPT,
  SOURCE_AND_COMPLIANCE_NOTES,
} from '../data/playbookReference';
import { calculateValuationTotals, formatINR } from '../utils/playbookLogic';

interface OfferReferenceViewProps {
  confirmedCommercialIds: string[];
  onToggleCommercialConfirm: (id: string) => void;
  onSelectQuestion: (questionNumber: number) => void;
  onNavigateOverview: () => void;
}

const OFFER_TOC = [
  { id: 'offer-pillars', label: 'Four-pillar valuation' },
  { id: 'included-pages', label: 'Five included pages' },
  { id: 'delivery-plan', label: '14-day delivery sequence' },
  { id: 'commercial-checklist', label: 'Commercial details (11)' },
  { id: 'never-promise', label: 'Never promise outcomes' },
  { id: 'simple-close', label: 'Simple close script' },
  { id: 'source-compliance', label: 'Source & ethics notes' },
];

export function OfferReferenceView({
  confirmedCommercialIds,
  onToggleCommercialConfirm,
  onSelectQuestion,
  onNavigateOverview,
}: OfferReferenceViewProps) {
  const [copiedClose, setCopiedClose] = useState(false);

  const totals = calculateValuationTotals(OFFER_PILLARS, OFFER_SUMMARY.campaignPrice);
  const confirmedSet = new Set(confirmedCommercialIds);

  const handleCopyClose = async () => {
    try {
      await navigator.clipboard.writeText(SIMPLE_CLOSE_SCRIPT.quote);
      setCopiedClose(true);
      setTimeout(() => setCopiedClose(false), 1800);
    } catch {
      setCopiedClose(false);
    }
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-8 py-8 flex items-start gap-10">
      <article className="min-w-0 flex-1 max-w-[780px] space-y-12">
        {/* Breadcrumb & Header */}
        <header className="space-y-4 pb-6 border-b border-[#DADCE0]">
          <nav aria-label="Breadcrumb" className="text-sm text-[#5F6368] flex items-center gap-1.5">
            <button
              type="button"
              onClick={onNavigateOverview}
              className="hover:text-[#1A73E8] hover:underline"
            >
              Sales Central
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-[#202124] font-medium">Offer & Rules</span>
          </nav>

          <h1 className="text-[30px] sm:text-[36px] font-semibold tracking-tight text-[#202124]">
            The ₹10,000 Dental Clinic Website Package & Sales Guardrails
          </h1>
          <p className="text-[17px] leading-relaxed text-[#5F6368]">
            {OFFER_SUMMARY.purpose}
          </p>
        </header>

        {/* 1. Four-Pillar Valuation Table */}
        <section id="offer-pillars" className="scroll-mt-24 space-y-4">
          <div>
            <h2 className="text-[24px] font-semibold text-[#202124]">
              The product: what you are actually selling
            </h2>
            <p className="mt-1 text-base text-[#5F6368]">
              Itemised across four pillars and {totals.itemCount} stated deliverables from the
              proposal’s own valuation.
            </p>
          </div>

          <div className="border border-[#DADCE0] rounded-lg overflow-x-auto bg-white">
            <table className="w-full text-left border-collapse min-w-[560px]">
              <thead>
                <tr className="bg-[#F8F9FA] border-b border-[#DADCE0] text-sm font-semibold text-[#5F6368]">
                  <th className="py-3.5 px-4">Pillar</th>
                  <th className="py-3.5 px-4">Included items</th>
                  <th className="py-3.5 px-4 text-right">Stated value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EAED] text-[15.5px]">
                {OFFER_PILLARS.map((pillar) => (
                  <tr key={pillar.id} className="align-top hover:bg-[#F8F9FA]/70">
                    <td className="py-4 px-4 font-semibold text-[#202124] whitespace-nowrap">
                      {pillar.name}
                    </td>
                    <td className="py-4 px-4 text-[#3C4043]">
                      <ul className="space-y-1.5">
                        {pillar.items.map((item) => (
                          <li key={item.label} className="flex items-baseline justify-between gap-4">
                            <span>{item.label}</span>
                            <span className="font-mono text-sm text-[#5F6368] tabular-nums shrink-0">
                              {formatINR(item.value)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="py-4 px-4 text-right font-mono text-base font-semibold text-[#202124] tabular-nums whitespace-nowrap">
                      {formatINR(pillar.statedValue)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-[#F8F9FA] border-t border-[#DADCE0] text-base">
                <tr>
                  <td colSpan={2} className="py-3.5 px-4 font-medium text-[#3C4043]">
                    Total stated package valuation
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-semibold text-[#202124] tabular-nums">
                    {formatINR(totals.totalStatedValue)}
                  </td>
                </tr>
                <tr className="border-t border-[#E8EAED]">
                  <td colSpan={2} className="py-3.5 px-4 font-semibold text-[#1A73E8]">
                    {OFFER_SUMMARY.campaignName} price
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-semibold text-[#1A73E8] tabular-nums">
                    {formatINR(OFFER_SUMMARY.campaignPrice)}
                  </td>
                </tr>
                <tr className="border-t border-[#E8EAED]">
                  <td colSpan={2} className="py-3.5 px-4 text-[#5F6368]">
                    Stated saving ({totals.discountPercent}% below stated valuation)
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-medium text-[#137333] tabular-nums">
                    {formatINR(totals.statedSaving)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        {/* 2. Five Included Pages */}
        <section id="included-pages" className="scroll-mt-24 space-y-4">
          <h2 className="text-[24px] font-semibold text-[#202124]">The five included pages</h2>
          <div className="divide-y divide-[#E8EAED] border border-[#DADCE0] rounded-lg bg-white">
            {INCLUDED_PAGES.map((page) => (
              <div key={page.number} className="p-4.5 flex items-start gap-4">
                <span className="font-mono text-sm font-semibold text-[#1A73E8] tabular-nums pt-0.5 shrink-0">
                  {page.number}
                </span>
                <div>
                  <h3 className="text-base font-semibold text-[#202124]">{page.title}</h3>
                  <p className="mt-1 text-[15.5px] text-[#5F6368] leading-relaxed">{page.focus}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. 14-Day Delivery Sequence */}
        <section id="delivery-plan" className="scroll-mt-24 space-y-4">
          <h2 className="text-[24px] font-semibold text-[#202124]">
            14-day delivery sequence
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {DELIVERY_SEQUENCE.map((phase) => (
              <div
                key={phase.days}
                className="p-5 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] space-y-2"
              >
                <p className="font-mono text-sm font-semibold text-[#1A73E8] tabular-nums">
                  {phase.days}
                </p>
                <h3 className="text-base font-semibold text-[#202124]">{phase.title}</h3>
                <p className="text-[15px] leading-relaxed text-[#5F6368]">{phase.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Commercial Details to Confirm (Interactive Checklist) */}
        <section id="commercial-checklist" className="scroll-mt-24 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-[24px] font-semibold text-[#202124]">
                Commercial details to confirm before the team sells
              </h2>
              <p className="mt-1 text-base text-[#5F6368]">
                Check off each item once Finance or Tech publishes an approved written answer so
                every salesperson quotes consistently.
              </p>
            </div>
            <span className="font-mono text-sm font-semibold text-[#1A73E8] tabular-nums">
              {confirmedCommercialIds.length} / {COMMERCIAL_DETAILS_TO_CONFIRM.length} confirmed
            </span>
          </div>

          <ul className="divide-y divide-[#E8EAED] border border-[#DADCE0] rounded-lg bg-white">
            {COMMERCIAL_DETAILS_TO_CONFIRM.map((item) => {
              const checked = confirmedSet.has(item.id);
              return (
                <li key={item.id} className="p-4.5 flex items-start gap-3.5">
                  <input
                    id={`commercial-${item.id}`}
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleCommercialConfirm(item.id)}
                    className="mt-1.5 w-4 h-4 rounded border-[#DADCE0] accent-[#1A73E8] shrink-0 cursor-pointer"
                  />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <label
                      htmlFor={`commercial-${item.id}`}
                      className={`block text-base font-semibold cursor-pointer ${
                        checked ? 'line-through text-[#5F6368]' : 'text-[#202124]'
                      }`}
                    >
                      {item.title}
                    </label>
                    <p className="text-[15.5px] text-[#5F6368] leading-relaxed">{item.detail}</p>
                    <div className="flex flex-wrap items-center gap-2.5 pt-1 text-sm">
                      <span className="text-[#5F6368]">Related scripts:</span>
                      {item.relatedQuestionNumbers.map((qNum) => (
                        <button
                          key={qNum}
                          type="button"
                          onClick={() => onSelectQuestion(qNum)}
                          className="font-mono font-medium text-[#1A73E8] hover:underline tabular-nums"
                        >
                          Q{String(qNum).padStart(2, '0')}
                        </button>
                      ))}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* 5. Never Promise These Outcomes */}
        <section
          id="never-promise"
          className="scroll-mt-24 p-6 sm:p-7 rounded-lg bg-[#FCE8E6]/60 border border-[#F6AEA9] space-y-4"
        >
          <div className="flex items-center gap-2 text-[#C5221F]">
            <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <h2 className="text-[22px] font-semibold">Never promise these outcomes</h2>
          </div>
          <ul className="space-y-3 text-base leading-relaxed text-[#202124]">
            {NEVER_PROMISE_OUTCOMES.map((rule, idx) => (
              <li key={rule} className="flex items-start gap-3">
                <span className="font-mono text-sm font-semibold text-[#C5221F] tabular-nums pt-0.5 shrink-0">
                  0{idx + 1}.
                </span>
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 6. Simple Close */}
        <section
          id="simple-close"
          className="scroll-mt-24 p-6 sm:p-7 rounded-lg border border-[#DADCE0] bg-[#F8FAFD] space-y-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[22px] font-semibold text-[#202124]">
              A simple close after the objections are answered
            </h2>
            <button
              type="button"
              onClick={handleCopyClose}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-white border border-[#DADCE0] hover:bg-[#F1F3F4] text-sm font-medium text-[#202124]"
            >
              {copiedClose ? (
                <>
                  <Check className="w-4 h-4 text-[#137333]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#5F6368]" aria-hidden="true" />
                  <span>Copy script</span>
                </>
              )}
            </button>
          </div>
          <blockquote className="text-[17.5px] leading-[1.75] text-[#202124]">
            {SIMPLE_CLOSE_SCRIPT.quote}
          </blockquote>
          <p className="text-[15.5px] text-[#5F6368] leading-relaxed">
            <strong className="font-semibold text-[#202124]">Sales discipline:</strong>{' '}
            {SIMPLE_CLOSE_SCRIPT.discipline}
          </p>
        </section>

        {/* 7. Source & Compliance Notes */}
        <section id="source-compliance" className="scroll-mt-24 pt-6 border-t border-[#DADCE0] space-y-3">
          <h2 className="text-xl font-semibold text-[#202124]">
            Source notes & compliance reference
          </h2>
          <p className="text-[15.5px] leading-relaxed text-[#5F6368]">
            {SOURCE_AND_COMPLIANCE_NOTES.primarySource}
          </p>
          <p className="text-[15.5px] leading-relaxed text-[#5F6368]">
            {SOURCE_AND_COMPLIANCE_NOTES.ethicsReference}
          </p>
        </section>
      </article>

      {/* Right Rail TOC */}
      <aside aria-label="On this page" className="hidden xl:block w-[230px] shrink-0 sticky top-24">
        <p className="text-sm font-semibold text-[#202124] mb-3">On this page</p>
        <ul className="space-y-2 border-l border-[#DADCE0] pl-3.5">
          {OFFER_TOC.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="block text-sm text-[#5F6368] hover:text-[#1A73E8] py-0.5 transition-colors"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
