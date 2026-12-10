/**
 * Official licences and registration shown on the home page ("Licences & registration").
 * Images are page 1 of each document, watermarked "siriphonesay.com · for verification only",
 * in public/images/certificates/ (<id>.webp = full view, <id>-thumb.webp = card).
 *
 * Only documents that are current go here. Not shown on purpose: the construction business
 * licence (expired 31 Dec 2023 — add the renewed one when available), the import/export
 * registration (June 2025, 1-year validity), accounting/tax certificates, and documents of
 * Siriphonesay Research Development Consultant (a separate company).
 */
export type Certificate = {
  id: string
  title: string
  titleLo: string
  issuer: string
  issuerLo: string
  number: string
  issued: string
  issuedLo: string
  valid: string
  validLo: string
}

export const certificates: Certificate[] = [
  {
    id: 'enterprise-registration',
    title: 'Enterprise Registration Certificate',
    titleLo: 'ໃບທະບຽນວິສາຫະກິດ',
    issuer: 'Department of Enterprise Management, Ministry of Industry and Commerce',
    issuerLo: 'ກົມຄຸ້ມຄອງວິສາຫະກິດ, ກະຊວງອຸດສາຫະກຳ ແລະ ການຄ້າ',
    number: '072793/ຈທວ',
    issued: '23 Nov 2026 (first registered 06 Dec 2022)',
    issuedLo: '23/11/2026 (ຈົດທະບຽນຄັ້ງທຳອິດ 06/12/2022)',
    valid: 'In force',
    validLo: 'ມີຜົນບັງຄັບໃຊ້',
  },
  {
    id: 'ict-licence',
    title: 'ICT Business Licence',
    titleLo: 'ໃບອະນຸຍາດດຳເນີນທຸລະກິດເຕັກໂນໂລຊີ ແລະ ການສື່ສານ',
    issuer: 'Department of Technology and Communications, Vientiane Capital',
    issuerLo: 'ພະແນກເຕັກໂນໂລຊີ ແລະ ການສື່ສານ ນະຄອນຫຼວງວຽງຈັນ',
    number: '0146-2025/ພຕສ',
    issued: '13 Jul 2026',
    issuedLo: '13/07/2026',
    valid: 'Until 29 Jun 2027',
    validLo: 'ເຖິງ 29/06/2027',
  },
  {
    id: 'seal-licence',
    title: 'Company Seal Licence',
    titleLo: 'ໃບອະນຸຍາດນຳໃຊ້ຕາປະທັບ',
    issuer: 'Vientiane Capital Public Security Command',
    issuerLo: 'ກອງບັນຊາການ ປກສ ນະຄອນຫຼວງວຽງຈັນ',
    number: '629',
    issued: '08 Dec 2022',
    issuedLo: '08/12/2022',
    valid: 'In force',
    validLo: 'ມີຜົນບັງຄັບໃຊ້',
  },
]
