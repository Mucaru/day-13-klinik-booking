import { format } from "date-fns";
import { id } from "date-fns/locale";

interface BookingDiterimaTemplateProps {
  namaPasien: string;
  kode: string;
  tanggalPeriksa: Date;
  jamSlot: string;
  namaPoli: string;
  namaDokter: string;
}

export function bookingDiterimaTemplate({
  namaPasien,
  kode,
  tanggalPeriksa,
  jamSlot,
  namaPoli,
  namaDokter,
}: BookingDiterimaTemplateProps): string {
  const tanggalFormatted = format(tanggalPeriksa, "EEEE, d MMMM yyyy", {
    locale: id,
  });

  return `
  <div style="font-family: -apple-system, 'Segoe UI', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; background-color: #f7faf9;">
    <div style="background-color: #ffffff; border-radius: 16px; padding: 32px 28px; border: 1px solid #e2e8e6;">
      <div style="text-align: center; margin-bottom: 24px;">
        <div style="display: inline-block; background-color: #d1fae5; color: #047857; font-size: 13px; font-weight: 600; padding: 6px 14px; border-radius: 999px;">
          Booking Diterima
        </div>
      </div>

      <h1 style="font-size: 20px; color: #0f172a; margin: 0 0 8px; text-align: center;">
        Halo, ${namaPasien}
      </h1>
      <p style="font-size: 14px; color: #64748b; margin: 0 0 24px; text-align: center;">
        Booking jadwal periksa kamu sudah kami terima dan sedang menunggu konfirmasi dari petugas.
      </p>

      <div style="background-color: #f0fdf9; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
        <p style="font-size: 12px; color: #64748b; margin: 0 0 4px; text-transform: uppercase; letter-spacing: 0.05em;">
          Kode Booking
        </p>
        <p style="font-size: 24px; font-weight: 700; color: #047857; margin: 0 0 16px; letter-spacing: 0.05em;">
          ${kode}
        </p>

        <table style="width: 100%; font-size: 14px; color: #334155;">
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Poli</td>
            <td style="padding: 6px 0; text-align: right; font-weight: 600;">${namaPoli}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Dokter</td>
            <td style="padding: 6px 0; text-align: right; font-weight: 600;">${namaDokter}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Tanggal</td>
            <td style="padding: 6px 0; text-align: right; font-weight: 600;">${tanggalFormatted}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #64748b;">Jam</td>
            <td style="padding: 6px 0; text-align: right; font-weight: 600;">${jamSlot} WIB</td>
          </tr>
        </table>
      </div>

      <p style="font-size: 13px; color: #64748b; text-align: center; margin: 0;">
        Simpan kode booking ini untuk cek status kapan saja.<br />
        Kami akan mengirim email lagi setelah booking dikonfirmasi petugas.
      </p>
    </div>

    <p style="text-align: center; font-size: 12px; color: #94a3b8; margin-top: 20px;">
      Email ini dikirim otomatis, mohon tidak membalas ke alamat ini.
    </p>
  </div>
  `;
}