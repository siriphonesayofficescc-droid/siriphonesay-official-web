import { clients } from '../content/clients'
import { useLang } from '../lib/i18n'
import { Reveal } from '../components/ui'

/** Logo wall of clients and partners (home page, after Projects). */
export default function Clients() {
  const lo = useLang() === 'lo'
  return (
    <section id="clients" className="relative bg-mist py-20 md:py-28">
      <div className="container-site">
        <Reveal className="mx-auto max-w-3xl text-center">
          <div className="flex items-center justify-center gap-4">
            <span className="h-px w-10 bg-gold-dark/60" />
            <span className="eyebrow !text-gold-dark">{lo ? 'ລູກຄ້າ ແລະ ຄູ່ຮ່ວມງານ' : 'Clients & partners'}</span>
            <span className="h-px w-10 bg-gold-dark/60" />
          </div>
          <h2 className="h-display mt-6 text-[clamp(1.9rem,4vw,3.4rem)] text-ink">
            {lo ? (
              <>
                ໄດ້ຮັບຄວາມໄວ້ວາງໃຈຈາກ <span className="text-gold-dark">ອົງກອນຊັ້ນນຳ</span>
              </>
            ) : (
              <>
                Trusted by <span className="text-gold-dark">leading organisations</span>
              </>
            )}
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-steel-dark">
            {lo
              ? 'ອົງການພັດທະນາສາກົນ, ບໍລິສັດພະລັງງານ ແລະ ພາກເອກະຊົນ ທີ່ພວກເຮົາໄດ້ຮ່ວມງານນຳ.'
              : 'Development agencies, power utilities and private companies we have delivered work for.'}
          </p>
        </Reveal>

        <ul className="mt-14 flex flex-wrap items-center justify-center gap-x-6 gap-y-8 md:gap-x-10">
          {clients.map((c, i) => {
            const name = lo ? c.nameLo : c.name
            return (
              <li key={c.id} className="w-[calc(50%-0.75rem)] sm:w-[calc(33.333%-1rem)] md:w-[calc(33.333%-1.667rem)] lg:w-[calc(20%-2rem)]">
                <Reveal delay={0.04 * i}>
                  <div
                    title={name}
                    className="group flex aspect-[2/1] items-center justify-center transition-transform duration-500 hover:-translate-y-1"
                  >
                    <img
                      src={c.logo}
                      alt={name}
                      loading="lazy"
                      width={480}
                      height={240}
                      className="h-full w-full object-contain opacity-90 transition-opacity duration-500 group-hover:opacity-100"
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
