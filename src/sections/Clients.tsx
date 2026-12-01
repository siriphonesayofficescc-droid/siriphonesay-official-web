import { clients } from '../content/clients'
import { useLang } from '../lib/i18n'
import { Reveal } from '../components/ui'

/** Logo wall of clients and partners (home page, after Projects). */
export default function Clients() {
  const lo = useLang() === 'lo'
  return (
    <section id="clients" className="relative border-t border-white/[0.06] bg-coal py-20 md:py-28">
      <div className="container-site">
        <Reveal className="mx-auto max-w-3xl text-center">
          <div className="flex items-center justify-center gap-4">
            <span className="h-px w-10 bg-gold/60" />
            <span className="eyebrow">{lo ? 'ລູກຄ້າ ແລະ ຄູ່ຮ່ວມງານ' : 'Clients & partners'}</span>
            <span className="h-px w-10 bg-gold/60" />
          </div>
          <h2 className="h-display mt-6 text-[clamp(1.9rem,4vw,3.4rem)] text-mist">
            {lo ? (
              <>
                ໄດ້ຮັບຄວາມໄວ້ວາງໃຈຈາກ <span className="text-gold-gradient">ອົງກອນຊັ້ນນຳ</span>
              </>
            ) : (
              <>
                Trusted by <span className="text-gold-gradient">leading organisations</span>
              </>
            )}
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-steel-light">
            {lo
              ? 'ອົງການພັດທະນາສາກົນ, ບໍລິສັດພະລັງງານ ແລະ ພາກເອກະຊົນ ທີ່ພວກເຮົາໄດ້ຮ່ວມງານນຳ.'
              : 'Development agencies, power utilities and private companies we have delivered work for.'}
          </p>
        </Reveal>

        <ul className="mt-14 flex flex-wrap justify-center gap-3 md:gap-4">
          {clients.map((c, i) => {
            const name = lo ? c.nameLo : c.name
            return (
              <li key={c.id} className="w-[calc(50%-0.375rem)] sm:w-[calc(33.333%-0.5rem)] md:w-[calc(33.333%-0.667rem)] lg:w-[calc(20%-0.8rem)]">
                <Reveal delay={0.04 * i}>
                  <div
                    title={name}
                    className="group flex aspect-[2/1] items-center justify-center overflow-hidden rounded-sm border border-white/[0.08] bg-white p-3 shadow-[0_0_0_0_rgba(201,169,110,0)] transition-all duration-500 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-[0_10px_30px_-12px_rgba(201,169,110,0.45)]"
                  >
                    <img
                      src={c.logo}
                      alt={name}
                      loading="lazy"
                      width={480}
                      height={240}
                      className="h-full w-full object-contain grayscale-[35%] transition-[filter] duration-500 group-hover:grayscale-0"
                    />
                  </div>
                </Reveal>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
