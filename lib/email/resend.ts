import { Resend } from "resend";
import { bookingDiterimaTemplate } from "./templates/booking-diterima";
import { bookingStatusUpdateTemplate } from "./templates/booking-status-update";

const resend = new Resend(process.env.RESEND_API_KEY);
const EMAIL_FROM = process.env.EMAIL_FROM || "KlinikKu <onboarding@resend.dev>";

interface SendBookingDiterimaParams {
  to: string;
  namaPasien: string;
  kode: string;
  tanggalPeriksa: Date;
  jamSlot: string;
  namaPoli: string;
  namaDokter: string;
}

export async function sendBookingDiterimaEmail(
  params: SendBookingDiterimaParams
) {
  const html = bookingDiterimaTemplate(params);

  const result = await resend.emails.send({
    from: EMAIL_FROM,
    to: params.to,
    subject: `Booking Diterima — Kode ${params.kode}`,
    html,
  });

  if (result.error) {
    throw new Error(`Gagal mengirim email: ${result.error.message}`);
  }

  return result;
}

interface SendBookingStatusUpdateParams {
  to: string;
  namaPasien: string;
  kode: string;
  tanggalPeriksa: Date;
  jamSlot: string;
  namaPoli: string;
  namaDokter: string;
  status: "DIKONFIRMASI" | "DIBATALKAN" | "SELESAI";
  catatanAdmin?: string | null;
}

export async function sendBookingStatusUpdateEmail(
  params: SendBookingStatusUpdateParams
) {
  const html = bookingStatusUpdateTemplate(params);

  const statusLabel = {
    DIKONFIRMASI: "Dikonfirmasi",
    DIBATALKAN: "Dibatalkan",
    SELESAI: "Selesai",
  }[params.status];

  const result = await resend.emails.send({
    from: EMAIL_FROM,
    to: params.to,
    subject: `Booking ${statusLabel} — Kode ${params.kode}`,
    html,
  });

  if (result.error) {
    throw new Error(`Gagal mengirim email: ${result.error.message}`);
  }

  return result;
}