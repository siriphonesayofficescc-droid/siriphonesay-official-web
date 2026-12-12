import { useEffect, useState } from 'react'
import { certificates, type Certificate, type CertGroup, type CertStatus } from '../content/certificates'
import { useLang } from '../lib/i18n'
import { Reveal } from '../components/ui'

const BADGE: Record<CertStatus, { en: string; lo: string; cls: string }> = {
  valid: { en: 'Valid', lo: 'ໃຊ້ໄດ້', cls: 'bg-emerald-700/90 text-white' },
  expired: { en: 'Expired', lo: 'ໝົດອາຍຸ', cls: 'bg-stone-500/90 text-white' },
  superseded: { en: 'Superseded', lo: 'ມີສະບັບໃໝ່ແທນ', cls: 'bg-stone-400/90 text-white' },
  record: { en: 'Record', lo: 'ບັນທຶກ', cls: 'bg-sky-800/80 text-white' },
}

const GROUPS: { id: CertGroup; en: string; lo: string; noteEn?: string; noteLo?: string }[] = [
  { id: 'current', en: 'Current licences', lo: 'ໃບອະນຸຍາດປັດຈຸບັນ' },
  {
    id: 'previous', en: 'Previous licences & records', lo: 'ໃບອະນຸຍາດ ແລະ ເອກະສານທີ່ຜ່ານມາ',
    noteEn: 'Earlier documents, shown with their original dates for a complete record.',
    noteLo: 'ເອກະສານກ່ອນໜ້າ ສະແດງພ້ອມວັນທີເດີມ ເພື່ອໃຫ້ຂໍ້ມູນຄົບຖ້ວນ.',
  },
  {
    id: 'related', en: 'Related company', lo: 'ບໍລິສັດໃນເຄືອ',
    noteEn: 'Siriphonesay Research Development Consultant Sole Co., Ltd is a separate company under the same management.',
    noteLo: 'ບໍລິສັດ ສິຣິພອນໄຊ ທີ່ປຶກສາດ້ານການຄົ້ນຄວ້າເພື່ອການພັດທະນາ ຈຳກັດຜູ້ດຽວ ເປັນບໍລິສັດແຍກຕ່າງຫາກ ພາຍໃຕ້ການບໍລິຫານດຽວກັນ.',
  },
]

function Card({ c, lo, compact, onOpen }: { c: Certificate; lo: boolean; compact: boolean; onOpen: () => void }) {
  const b = BADGE[c.status]
  const title = lo ? c.titleLo : c.title
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex h-full w-full flex-col overflow-hidden rounded-sm border border-black/[0.08] bg-white text-left shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-500 hover:-translate-y-1 hover:border-gold-dark/50 hover:shadow-[0_18px_40px_-20px_rgba(120,90,30,0.45)]"
      aria-label={(lo ? 'ເບິ່ງ ' : 'View ') + title}
    >
      <div className={`relative overflow-hidden bg-[#f3f1ec] ${compact ? 'px-6 pt-6' : 'px-8 pt-8'}`}>
        <img
          src={`/images/certificates/${c.id}-thumb.webp`}
          alt={title}
          loading="lazy"
          width={367}
          height={520}
          className={`mx-auto w-auto shadow-[0_10px_30px_-12px_rgba(0,0,0,0.35)] transition-transform duration-500 group-hover:scale-[1.03] ${compact ? 'h-44' : 'h-64'} ${c.status === 'valid' ? '' : 'opacity-90 saturate-[0.85]'}`}
          draggable={false}
        />
        <span className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${b.cls}`}>
          {lo ? b.lo : b.en}
        </span>
      </div>
      <div className={`flex flex-1 flex-col ${compact ? 'p-4' : 'p-5'}`}>
        <h3 className={`font-display font-semibold leading-snug text-ink ${compact ? 'text-[15px]' : 'text-lg'}`}>{title}</h3>
        <p className="mt-1 text-[12.5px] leading-snug text-steel-dark">{lo ? c.issuerLo : c.issuer}</p>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[12px]">
          <dt className="text-steel">{lo ? 'ເລກທີ' : 'No.'}</dt>
          <dd className="font-mono text-ink">{c.number}</dd>
          <dt className="text-steel">{lo ? 'ອອກວັນທີ' : 'Issued'}</dt>
          <dd className="text-ink">{lo ? c.issuedLo : c.issued}</dd>
          <dt className="text-steel">{lo ? 'ສະຖານະ' : 'Status'}</dt>
          <dd className="text-ink">{lo ? c.noteLo : c.note}</dd>
        </dl>
        <span className="mt-auto pt-3 text-[11.5px] font-semibold uppercase tracking-wider text-gold-dark">
          {lo ? 'ເບິ່ງເອກະສານ →' : 'View document →'}
        </span>
      </div>
    </button>
  )
}

/** Official licences, registrations and records (home page, after Clients). Click a card to view the document. */
export default function Certificates() {
  const lo = useLang() === 'lo'
  const [open, setOpen] = useState<Certificate | null>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open])

  return (
    <section id="certificates" className="relative border-t border-black/[0.06] bg-mist py-20 md:py-28" translate="no">
      <div className="container-site">
        <Reveal className="mx-auto max-w-3xl text-center">
          <div className="flex items-center justify-center gap-4">
            <span className="h-px w-10 bg-gold-dark/60" />
            <span className="eyebrow !text-gold-dark">{lo ? 'ໃບອະນຸຍາດ ແລະ ການຈົດທະບຽນ' : 'Licences & registration'}</span>
            <span className="h-px w-10 bg-gold-dark/60" />
          </div>
          <h2 className="h-display mt-6 text-[clamp(1.9rem,4vw,3.4rem)] text-ink">
            {lo ? (
              <>
                ຈົດທະບຽນ ແລະ <span className="text-gold-dark">ໄດ້ຮັບອະນຸຍາດຖືກຕ້ອງ</span>
              </>
            ) : (
              <>
                Registered and <span className="text-gold-dark">licensed in Lao PDR</span>
              </>
            )}
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-steel-dark">
            {lo
              ? 'ເອກະສານທາງການຂອງບໍລິສັດ ທີ່ອອກໂດຍໜ່ວຍງານລັດ. ກົດເພື່ອເບິ່ງເອກະສານ.'
              : 'Official company documents issued by the Lao government. Click a card to view the document.'}
          </p>
        </Reveal>

        {GROUPS.map((g) => {
          const items = certificates.filter((c) => c.group === g.id)
          if (!items.length) return null
          const compact = g.id !== 'current'
          return (
            <div key={g.id} className={g.id === 'current' ? 'mt-14' : 'mt-16'}>
              <div className="mx-auto mb-6 flex max-w-6xl items-end justify-between gap-4 border-b border-black/[0.08] pb-3">
                <h3 className="font-display text-xl font-semibold text-ink">{lo ? g.lo : g.en}</h3>
                {(g.noteEn || g.noteLo) && <p className="max-w-xl text-right text-[12.5px] text-steel-dark">{lo ? g.noteLo : g.noteEn}</p>}
              </div>
              <ul className={`mx-auto grid max-w-6xl gap-6 ${compact ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
                {items.map((c, i) => (
                  <li key={c.id}>
                    <Reveal delay={0.05 * i} className="h-full">
                      <Card c={c} lo={lo} compact={compact} onOpen={() => setOpen(c)} />
                    </Reveal>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}

        <p className="mx-auto mt-10 max-w-3xl text-center text-[12px] text-steel">
          {lo
            ? 'ຮູບເອກະສານມີລາຍນ້ຳ ແລະ ຕາປະທັບຖືກປ້ອງກັນ ເພື່ອການກວດສອບເທົ່ານັ້ນ.'
            : 'Document images are watermarked and stamps are protected — for verification only.'}
        </p>
      </div>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lo ? open.titleLo : open.title}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setOpen(null)}
        >
          <figure className="relative max-h-full" onClick={(e) => e.stopPropagation()}>
            {/* the card thumbnail is already loaded: show it as the background until the sharp image arrives */}
            <img
              src={`/images/certificates/${open.id}.webp`}
              alt={lo ? open.titleLo : open.title}
              width={990}
              height={1400}
              style={{ backgroundImage: `url(/images/certificates/${open.id}-thumb.webp)`, backgroundSize: '100% 100%' }}
              className="h-[86vh] max-h-[86vh] w-auto max-w-[92vw] rounded-sm bg-white object-contain shadow-2xl"
              draggable={false}
              onContextMenu={(e) => e.preventDefault()}
            />
            <figcaption className="mt-3 text-center text-sm text-white/80">
              {lo ? open.titleLo : open.title} · {lo ? 'ເລກທີ' : 'No.'} {open.number} · {lo ? BADGE[open.status].lo : BADGE[open.status].en}
            </figcaption>
            <button
              type="button"
              onClick={() => setOpen(null)}
              className="absolute -right-2 -top-2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl text-ink shadow-lg"
              aria-label={lo ? 'ປິດ' : 'Close'}
            >
              ×
            </button>
          </figure>
        </div>
      )}
    </section>
  )
}
