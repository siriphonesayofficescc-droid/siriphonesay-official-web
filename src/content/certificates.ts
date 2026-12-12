/**
 * Official licences, registrations and records shown in "Licences & registration" (home page).
 * Images: page 1 of each document in public/images/certificates/ (<id>.webp full, <id>-thumb.webp card).
 * Every image is watermarked "siriphonesay.com · for verification only" and each stamp/seal is
 * covered with fine hatching + "siriphonesay.com copy" so it cannot be lifted cleanly
 * (made with the certimg2 script: page-wide watermark + stamp detection).
 *
 * Only current documents are shown (owner's decision, 12 Dec 2026). status: valid = in force ·
 * expired = past its validity date · superseded = replaced by a newer
 * document · record = a past-year record. Keep statuses honest; update them when documents renew.
 */
export type CertStatus = 'valid' | 'expired' | 'superseded' | 'record'
export type CertGroup = 'current' | 'previous' | 'related'

export type Certificate = {
  id: string
  group: CertGroup
  status: CertStatus
  title: string
  titleLo: string
  issuer: string
  issuerLo: string
  number: string
  issued: string
  issuedLo: string
  /** Status line: validity, or what replaced it */
  note: string
  noteLo: string
}

const MOIC = 'Department of Enterprise Management, Ministry of Industry and Commerce'
const MOIC_LO = 'ກົມຄຸ້ມຄອງວິສາຫະກິດ, ກະຊວງອຸດສາຫະກຳ ແລະ ການຄ້າ'
const TAX = 'Vientiane Capital Tax Office, Tax Department'
const TAX_LO = 'ສ່ວນສາອາກອນປະຈຳນະຄອນຫຼວງວຽງຈັນ, ກົມສ່ວຍສາອາກອນ'
const FIN = 'Department of Finance, Vientiane Capital'
const FIN_LO = 'ພະແນກການເງິນ ນະຄອນຫຼວງວຽງຈັນ'

export const certificates: Certificate[] = [
  // ─── current ─────────────────────────────────────────────────────────────
  {
    id: 'enterprise-registration', group: 'current', status: 'valid',
    title: 'Enterprise Registration Certificate', titleLo: 'ໃບທະບຽນວິສາຫະກິດ',
    issuer: MOIC, issuerLo: MOIC_LO, number: '072793/ຈທວ',
    issued: '23 Nov 2026 (first registered 06 Dec 2022)', issuedLo: '23/11/2026 (ຈົດທະບຽນຄັ້ງທຳອິດ 06/12/2022)',
    note: 'In force', noteLo: 'ມີຜົນບັງຄັບໃຊ້',
  },
  {
    id: 'ict-licence', group: 'current', status: 'valid',
    title: 'ICT Business Licence', titleLo: 'ໃບອະນຸຍາດດຳເນີນທຸລະກິດເຕັກໂນໂລຊີ ແລະ ການສື່ສານ',
    issuer: 'Department of Technology and Communications, Vientiane Capital', issuerLo: 'ພະແນກເຕັກໂນໂລຊີ ແລະ ການສື່ສານ ນະຄອນຫຼວງວຽງຈັນ',
    number: '0146-2025/ພຕສ', issued: '13 Jul 2026', issuedLo: '13/07/2026',
    note: 'Valid until 29 Jun 2027', noteLo: 'ໃຊ້ໄດ້ເຖິງ 29/06/2027',
  },
  {
    id: 'sales-device-licence-2026', group: 'current', status: 'valid',
    title: 'Sales Recording Device Licence', titleLo: 'ໃບອະນຸຍາດນຳໃຊ້ເຄື່ອງບັນທຶກການຂາຍສິນຄ້າ ແລະ ບໍລິການ',
    issuer: TAX, issuerLo: TAX_LO, number: '4141/ສອ.ນວ', issued: '22 May 2026', issuedLo: '22/05/2026',
    note: 'In force', noteLo: 'ມີຜົນບັງຄັບໃຊ້',
  },
  {
    id: 'accounting-certificate-2025', group: 'current', status: 'valid',
    title: 'Accounting Compliance Certificate — FY2025', titleLo: 'ໃບຕິດຕາມການຖືບັນຊີ ປະຈຳປີ 2025',
    issuer: FIN, issuerLo: FIN_LO, number: '01-08868/ກງ.ນວ', issued: '16 Sep 2026', issuedLo: '16/09/2026',
    note: 'Valid until 31 Mar 2027', noteLo: 'ໃຊ້ໄດ້ເຖິງ 31/03/2027',
  },
  {
    id: 'seal-licence', group: 'current', status: 'valid',
    title: 'Company Seal Licence', titleLo: 'ໃບອະນຸຍາດນຳໃຊ້ຕາປະທັບ',
    issuer: 'Vientiane Capital Public Security Command', issuerLo: 'ກອງບັນຊາການ ປກສ ນະຄອນຫຼວງວຽງຈັນ',
    number: '629', issued: '08 Dec 2022', issuedLo: '08/12/2022',
    note: 'In force', noteLo: 'ມີຜົນບັງຄັບໃຊ້',
  },
  {
    id: 'import-export-registration-2025', group: 'current', status: 'expired',
    title: 'Importer & Exporter Registration Certificate', titleLo: 'ໃບຢັ້ງຢືນການລົງທະບຽນຜູ້ນຳເຂົ້າ ແລະ ສົ່ງອອກສິນຄ້າ ແລະ ການບໍລິການ',
    issuer: 'Department of Foreign Trade, Ministry of Industry and Commerce', issuerLo: 'ກົມການຄ້າຕ່າງປະເທດ, ກະຊວງອຸດສາຫະກຳ ແລະ ການຄ້າ',
    number: '6994/ກຄຕ.ຄຂອ', issued: '18 Jun 2025', issuedLo: '18/06/2025',
    note: '1-year validity, to 18 Jun 2026', noteLo: 'ອາຍຸ 1 ປີ, ເຖິງ 18/06/2026',
  },
]
