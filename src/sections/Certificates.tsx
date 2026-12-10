import { useEffect, useState } from 'react'
import { certificates, type Certificate } from '../content/certificates'
import { useLang } from '../lib/i18n'
import { Reveal } from '../components/ui'

/** Official licences and registration (home page, after Clients). Click a card to view the document. */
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
              ? 'ເອກະສານທາງການຂອງບໍລິສັດ ທີ່ອອກໂດຍໜ່ວຍງານລັດ. ກົດເພື່ອເບິ່ງເອກະສານ. ສຳເນົາຕົ້ນສະບັບ ສາມາດຂໍໄດ້ສຳລັບການປະມູນ ແລະ ການກວດສອບ.'
              : 'Official company documents issued by the Lao government. Click to view. Certified copies are available on request for tenders and due diligence.'}
          </p>
        </Reveal>

        <ul className="mx-auto mt-14 grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {certificates.map((c, i) => (
            <li key={c.id}>
              <Reveal delay={0.06 * i} className="h-full">
                <button
                  type="button"
                  onClick={() => setOpen(c)}
                  className="group flex h-full w-full flex-col overflow-hidden rounded-sm border border-black/[0.08] bg-white text-left shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-500 hover:-translate-y-1 hover:border-gold-dark/50 hover:shadow-[0_18px_40px_-20px_rgba(120,90,30,0.45)]"
                  aria-label={(lo ? 'ເບິ່ງ ' : 'View ') + (lo ? c.titleLo : c.title)}
                >
                  <div className="relative overflow-hidden bg-[#f3f1ec] px-8 pt-8">
                    <img
                      src={`/images/certificates/${c.id}-thumb.webp`}
                      alt={lo ? c.titleLo : c.title}
                      loading="lazy"
                      width={367}
                      height={520}
                      className="mx-auto h-64 w-auto shadow-[0_10px_30px_-12px_rgba(0,0,0,0.35)] transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute right-3 top-3 rounded-full bg-emerald-700/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
                      {lo ? 'ໃຊ້ໄດ້' : 'Valid'}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display text-lg font-semibold leading-snug text-ink">{lo ? c.titleLo : c.title}</h3>
                    <p className="mt-1 text-[13px] leading-snug text-steel-dark">{lo ? c.issuerLo : c.issuer}</p>
                    <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-[12.5px]">
                      <dt className="text-steel">{lo ? 'ເລກທີ' : 'No.'}</dt>
                      <dd className="font-mono text-ink">{c.number}</dd>
                      <dt className="text-steel">{lo ? 'ອອກວັນທີ' : 'Issued'}</dt>
                      <dd className="text-ink">{lo ? c.issuedLo : c.issued}</dd>
                      <dt className="text-steel">{lo ? 'ສະຖານະ' : 'Status'}</dt>
                      <dd className="text-ink">{lo ? c.validLo : c.valid}</dd>
                    </dl>
                    <span className="mt-auto pt-4 text-[12px] font-semibold uppercase tracking-wider text-gold-dark">
                      {lo ? 'ເບິ່ງເອກະສານ →' : 'View document →'}
                    </span>
                  </div>
                </button>
              </Reveal>
            </li>
          ))}
        </ul>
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
            <img
              src={`/images/certificates/${open.id}.webp`}
              alt={lo ? open.titleLo : open.title}
              className="max-h-[86vh] w-auto rounded-sm bg-white shadow-2xl"
              draggable={false}
              onContextMenu={(e) => e.preventDefault()}
            />
            <figcaption className="mt-3 text-center text-sm text-white/80">
              {lo ? open.titleLo : open.title} · {lo ? 'ເລກທີ' : 'No.'} {open.number}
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
