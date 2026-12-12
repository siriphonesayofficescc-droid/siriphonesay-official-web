/**
 * Official licences, registrations and records shown in "Licences & registration" (home page).
 * Images: page 1 of each document in public/images/certificates/ (<id>.webp full, <id>-thumb.webp card).
 * Every image is watermarked "siriphonesay.com · for verification only" and each stamp/seal is
 * covered with fine hatching + "siriphonesay.com copy" so it cannot be lifted cleanly
 * (made with the certimg2 script: page-wide watermark + stamp detection).
 *
 * status: valid = in force · expired = past its validity date · superseded = replaced by a newer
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
  // ─── previous licences & records ─────────────────────────────────────────
  {
    id: 'construction-licence-2023', group: 'previous', status: 'expired',
    title: 'Construction Business Operating Licence (Grade I)', titleLo: 'ໃບອະນຸຍາດດຳເນີນທຸລະກິດກໍ່ສ້າງ (ຊັ້ນ I)',
    issuer: 'Department of Public Works and Transport, Vientiane Capital', issuerLo: 'ພະແນກໂຍທາທິການ ແລະ ຂົນສົ່ງ ນະຄອນຫຼວງວຽງຈັນ',
    number: '9893/ຍທຂ.ນວ', issued: '13 Dec 2022', issuedLo: '13/12/2022',
    note: 'Valid 01 Jan – 31 Dec 2023', noteLo: 'ໃຊ້ໄດ້ 01/01 – 31/12/2023',
  },
  {
    id: 'import-export-registration-2025', group: 'previous', status: 'expired',
    title: 'Importer & Exporter Registration Certificate', titleLo: 'ໃບຢັ້ງຢືນການລົງທະບຽນຜູ້ນຳເຂົ້າ ແລະ ສົ່ງອອກສິນຄ້າ ແລະ ການບໍລິການ',
    issuer: 'Department of Foreign Trade, Ministry of Industry and Commerce', issuerLo: 'ກົມການຄ້າຕ່າງປະເທດ, ກະຊວງອຸດສາຫະກຳ ແລະ ການຄ້າ',
    number: '6994/ກຄຕ.ຄຂອ', issued: '18 Jun 2025', issuedLo: '18/06/2025',
    note: '1-year validity, to 18 Jun 2026', noteLo: 'ອາຍຸ 1 ປີ, ເຖິງ 18/06/2026',
  },
  {
    id: 'accounting-certificate-2024', group: 'previous', status: 'expired',
    title: 'Accounting Compliance Certificate — FY2024', titleLo: 'ໃບຕິດຕາມການຖືບັນຊີ ປະຈຳປີ 2024',
    issuer: FIN, issuerLo: FIN_LO, number: '01-05906/ກງ.ນວ', issued: '24 Sep 2025', issuedLo: '24/09/2025',
    note: 'Valid until 31 Mar 2026', noteLo: 'ໃຊ້ໄດ້ເຖິງ 31/03/2026',
  },
  {
    id: 'tax-certificate-2023', group: 'previous', status: 'record',
    title: 'Tax Payment Certificate — 2023', titleLo: 'ໃບຢັ້ງຢືນການມອບອາກອນ ປະຈຳປີ 2023',
    issuer: TAX, issuerLo: TAX_LO, number: '3699/ສອ.ນວ', issued: '02 Jul 2024', issuedLo: '02/07/2024',
    note: 'Tax year 2023', noteLo: 'ສົກປີອາກອນ 2023',
  },
  {
    id: 'enterprise-registration-2022', group: 'previous', status: 'superseded',
    title: 'Enterprise Registration Certificate (original)', titleLo: 'ໃບທະບຽນວິສາຫະກິດ (ສະບັບເດີມ)',
    issuer: MOIC, issuerLo: MOIC_LO, number: '2783/ຈທວ', issued: '06 Dec 2022', issuedLo: '06/12/2022',
    note: 'Replaced by No. 072793 (23 Nov 2026, name change)', noteLo: 'ປ່ຽນເປັນ ເລກທີ 072793 (23/11/2026, ປ່ຽນຊື່)',
  },
  {
    id: 'sales-device-licence-2023', group: 'previous', status: 'superseded',
    title: 'Sales Recording Device Licence (2023)', titleLo: 'ໃບອະນຸຍາດນຳໃຊ້ເຄື່ອງບັນທຶກການຂາຍ (2023)',
    issuer: TAX, issuerLo: TAX_LO, number: '0323/ສອ.ນວ', issued: '14 Feb 2023', issuedLo: '14/02/2023',
    note: 'Replaced by No. 4141 (22 May 2026)', noteLo: 'ປ່ຽນເປັນ ເລກທີ 4141 (22/05/2026)',
  },
  // ─── related company ─────────────────────────────────────────────────────
  {
    id: 'rdc-enterprise-registration', group: 'related', status: 'valid',
    title: 'Enterprise Registration — Siriphonesay Research Development Consultant Sole Co., Ltd',
    titleLo: 'ໃບທະບຽນວິສາຫະກິດ — ບໍລິສັດ ສິຣິພອນໄຊ ທີ່ປຶກສາດ້ານການຄົ້ນຄວ້າເພື່ອການພັດທະນາ ຈຳກັດຜູ້ດຽວ',
    issuer: MOIC, issuerLo: MOIC_LO, number: '064586/ຈທວ', issued: '02 Sep 2026', issuedLo: '02/09/2026',
    note: 'In force', noteLo: 'ມີຜົນບັງຄັບໃຊ້',
  },
  {
    id: 'rdc-enterprise-registration-2025', group: 'related', status: 'superseded',
    title: 'Enterprise Registration (original) — Siriphonesay Research Development Consultant',
    titleLo: 'ໃບທະບຽນວິສາຫະກິດ (ສະບັບເດີມ) — ສິຣິພອນໄຊ ທີ່ປຶກສາດ້ານການຄົ້ນຄວ້າເພື່ອການພັດທະນາ',
    issuer: MOIC, issuerLo: MOIC_LO, number: '029930/ຈທວ', issued: '24 Sep 2025', issuedLo: '24/09/2025',
    note: 'Replaced by No. 064586 (02 Sep 2026)', noteLo: 'ປ່ຽນເປັນ ເລກທີ 064586 (02/09/2026)',
  },
]
