/**
 * Clients and partners shown in the "Our clients" logo wall on the home page.
 * Logos live in public/images/clients/ as 480 × 240 transparent PNGs.
 * To add one: drop the tile in that folder and add a line here.
 */
export type Client = { id: string; name: string; nameLo: string; logo: string }

export const clients: Client[] = [
  { id: 'adb', name: 'Asian Development Bank (ADB)', nameLo: 'ທະນາຄານພັດທະນາອາຊີ (ADB)', logo: '/images/clients/adb.png' },
  { id: 'undp', name: 'United Nations Development Programme (UNDP)', nameLo: 'ອົງການພັດທະນາແຫ່ງສະຫະປະຊາຊາດ (UNDP)', logo: '/images/clients/undp.png' },
  { id: 'mrc', name: 'Mekong River Commission (MRC)', nameLo: 'ຄະນະກຳມາທິການແມ່ນ້ຳຂອງ (MRC)', logo: '/images/clients/mrc.png' },
  { id: 'luxdev', name: 'Luxembourg Development Agency (LuxDev)', nameLo: 'ອົງການພັດທະນາລຸກຊໍາບວກ (LuxDev)', logo: '/images/clients/luxdev.png' },
  { id: 'edl', name: 'Électricité du Laos (EDL)', nameLo: 'ລັດວິສາຫະກິດໄຟຟ້າລາວ (ຟຟລ)', logo: '/images/clients/edl.png' },
  { id: 'nam-ngiep-1', name: 'Nam Ngiep 1 Power Company', nameLo: 'ບໍລິສັດ ໄຟຟ້ານໍ້າງຽບ 1', logo: '/images/clients/nam-ngiep-1.png' },
  { id: 'thpc', name: 'Theun-Hinboun Power Company (THPC)', nameLo: 'ບໍລິສັດ ໄຟຟ້າເທີນ-ຫີນບູນ (THPC)', logo: '/images/clients/thpc.png' },
  { id: 'ciat', name: 'CIAT — International Center for Tropical Agriculture', nameLo: 'ສູນກະສິກຳເຂດຮ້ອນສາກົນ (CIAT)', logo: '/images/clients/ciat.png' },
  { id: 'betagro', name: 'Betagro', nameLo: 'ເບທາໂກຣ (Betagro)', logo: '/images/clients/betagro.png' },
  { id: 'crowne-plaza', name: 'Crowne Plaza Vientiane', nameLo: 'ໂຮງແຮມ Crowne Plaza ວຽງຈັນ', logo: '/images/clients/crowne-plaza.png' },
  { id: 'holiday-inn', name: 'Holiday Inn & Suites Vientiane', nameLo: 'ໂຮງແຮມ Holiday Inn & Suites ວຽງຈັນ', logo: '/images/clients/holiday-inn.png' },
  { id: 'nazim', name: 'Nazim Restaurant', nameLo: 'ຮ້ານອາຫານ Nazim', logo: '/images/clients/nazim-logo.png' },
  { id: 'khamphouvong', name: 'Khamphouvong Gold Shop', nameLo: 'ຮ້ານຄຳພູວົງ', logo: '/images/clients/khamphouvong.png' },
  { id: 'armi', name: 'ARMI (ສພປ)', nameLo: 'ສພປ / ARMI', logo: '/images/clients/armi.png' },
]
