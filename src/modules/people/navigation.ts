export const services = [
  { href: "/people/profile", label: "Profil saya", description: "Informasi pekerjaan dan penempatan" },
  { href: "/people/contracts", label: "Kontrak saya", description: "Riwayat kontrak kerja" },
  { href: "/people/requests", label: "Pengajuan", description: "Perubahan data dan permintaan surat" },
  { href: "/people/leave", label: "Cuti dan izin", description: "Pengajuan dan saldo cuti" },
  { href: "/people/payslips", label: "Slip gaji", description: "Slip yang diterbitkan Finance" },
  { href: "/people/announcements", label: "Pengumuman", description: "Informasi perusahaan" },
  { href: "/people/notifications", label: "Notifikasi", description: "Keputusan atas pengajuan administrasi" },
] as const;
export const navigation = [{href:"/people",label:"Beranda"}, ...services];
export function isCurrentPage(pathname:string, href:string) {
  return pathname === href || (href !== "/people" && pathname.startsWith(href + "/"));
}
