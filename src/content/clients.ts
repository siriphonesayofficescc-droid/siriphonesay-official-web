/**
 * Clients and partners shown in the "Our clients" logo wall on the home page.
 * Logos live in public/images/clients/ as 480 × 240 white-background WebP tiles.
 * To add one: drop the tile in that folder and add a line here.
 */
export type Client = { id: string; name: string; nameLo: string; logo: string }

export const clients: Client[] = [
  { id: 'adb', name: 'Asian Development Bank (ADB)', nameLo: 'ທະນາຄານພັດທະນາອາຊີ (ADB)', logo: '/images/clients/adb.webp' },
  { id: 'undp', name: 'United Nations Development Programme (UNDP)', nameLo: 'ອົງການພັດທະນາແຫ່ງສະຫະປະຊາຊາດ (UNDP)', logo: '/images/clients/undp.webp' },
  { id: 'luxdev', name: 'Luxembourg Development Agency (LuxDev)', nameLo: 'ອົງການພັດທະນາລຸກຊໍາບວກ (LuxDev)', logo: '/images/clients/luxdev.webp' },
  { id: 'edl', name: 'Électricité du Laos (EDL)', nameLo: 'ລັດວິສາຫະກິດໄຟຟ້າລາວ (ຟຟລ)', logo: '/images/clients/edl.webp' },
  { id: 'nam-ngiep-1', name: 'Nam Ngiep 1 Power Company', nameLo: 'ບໍລິສັດ ໄຟຟ້ານໍ້າງຽບ 1', logo: '/images/clients/nam-ngiep-1.webp' },
  { id: 'thpc', name: 'Theun-Hinboun Power Company (THPC)', nameLo: 'ບໍລິສັດ ໄຟຟ້າເທີນ-ຫີນບູນ (THPC)', logo: '/images/clients/thpc.webp' },
  { id: 'ciat', name: 'CIAT — International Center for Tropical Agriculture', nameLo: 'ສູນກະສິກຳເຂດຮ້ອນສາກົນ (CIAT)', logo: '/images/clients/ciat.webp' },
  { id: 'betagro', name: 'Betagro', nameLo: 'ເບທາໂກຣ (Betagro)', logo: '/images/clients/betagro.webp' },
  { id: 'armi', name: 'ARMI (ສພປ)', nameLo: 'ສພປ / ARMI', logo: '/images/clients/armi.webp' },
]
