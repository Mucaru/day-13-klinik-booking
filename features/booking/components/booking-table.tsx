"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { toast } from "sonner";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldLabel } from "@/components/ui/field";
import { StatusBadge } from "./status-badge";
import { updateBookingStatus } from "../actions";

interface BookingRow {
  id: string;
  kode: string;
  namaPasien: string;
  noHp: string;
  email: string;
  tanggalPeriksa: Date;
  jamSlot: string;
  status: string;
  catatanAdmin: string | null;
  poli: { nama: string };
  dokter: { nama: string; gelar: string | null };
}

export function BookingTable({ bookings }: { bookings: BookingRow[] }) {
  const router = useRouter();
  const [selectedBooking, setSelectedBooking] = useState<BookingRow | null>(
    null
  );
  const [newStatus, setNewStatus] = useState<string>("");
  const [catatan, setCatatan] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function openDialog(booking: BookingRow) {
    setSelectedBooking(booking);
    setNewStatus(booking.status);
    setCatatan(booking.catatanAdmin ?? "");
  }

  async function handleUpdate() {
    if (!selectedBooking || !newStatus) return;
    if (newStatus === "PENDING") {
      toast.error("Status tidak bisa dikembalikan ke Pending.");
      return;
    }

    setIsSubmitting(true);
    const result = await updateBookingStatus(
      selectedBooking.id,
      newStatus as "DIKONFIRMASI" | "SELESAI" | "DIBATALKAN",
      catatan
    );
    setIsSubmitting(false);

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    toast.success("Status booking berhasil diupdate & email terkirim");
    setSelectedBooking(null);
    router.refresh();
  }

  if (bookings.length === 0) {
    return (
      <p className="text-center text-muted-foreground py-12">
        Belum ada booking masuk.
      </p>
    );
  }

  return (
    <>
      <div className="border rounded-lg overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Kode</TableHead>
              <TableHead>Pasien</TableHead>
              <TableHead>Poli / Dokter</TableHead>
              <TableHead>Jadwal</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bookings.map((booking) => (
              <TableRow key={booking.id}>
                <TableCell className="font-mono text-sm">
                  {booking.kode}
                </TableCell>
                <TableCell>
                  <p className="font-medium">{booking.namaPasien}</p>
                  <p className="text-xs text-muted-foreground">
                    {booking.noHp}
                  </p>
                </TableCell>
                <TableCell>
                  <p>{booking.poli.nama}</p>
                  <p className="text-xs text-muted-foreground">
                    {booking.dokter.gelar} {booking.dokter.nama}
                  </p>
                </TableCell>
                <TableCell>
                  <p>
                    {format(booking.tanggalPeriksa, "d MMM yyyy", {
                      locale: id,
                    })}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {booking.jamSlot} WIB
                  </p>
                </TableCell>
                <TableCell>
                  <StatusBadge status={booking.status} />
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openDialog(booking)}
                  >
                    Kelola
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog
        open={!!selectedBooking}
        onOpenChange={(open) => !open && setSelectedBooking(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Kelola Booking — {selectedBooking?.kode}
            </DialogTitle>
          </DialogHeader>

          {selectedBooking && (
            <div className="space-y-4">
              <div className="text-sm space-y-1 bg-muted/50 rounded-lg p-3">
                <p>
                  <span className="text-muted-foreground">Pasien:</span>{" "}
                  {selectedBooking.namaPasien}
                </p>
                <p>
                  <span className="text-muted-foreground">Email:</span>{" "}
                  {selectedBooking.email}
                </p>
                <p>
                  <span className="text-muted-foreground">Jadwal:</span>{" "}
                  {format(selectedBooking.tanggalPeriksa, "d MMM yyyy", {
                    locale: id,
                  })}{" "}
                  — {selectedBooking.jamSlot} WIB
                </p>
              </div>

              <Field>
                <FieldLabel>Update Status</FieldLabel>
                <Select
                  items={[
                    { value: "DIKONFIRMASI", label: "Dikonfirmasi" },
                    { value: "SELESAI", label: "Selesai" },
                    { value: "DIBATALKAN", label: "Dibatalkan" },
                  ]}
                  value={newStatus}
                  onValueChange={(value) => setNewStatus(value ?? "")}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DIKONFIRMASI">Dikonfirmasi</SelectItem>
                    <SelectItem value="SELESAI">Selesai</SelectItem>
                    <SelectItem value="DIBATALKAN">Dibatalkan</SelectItem>
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel>Catatan (opsional)</FieldLabel>
                <Textarea
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  placeholder="Contoh: alasan pembatalan, instruksi tambahan, dll"
                  rows={3}
                />
              </Field>

              <p className="text-xs text-muted-foreground">
                Pasien akan menerima email notifikasi otomatis setelah status
                diupdate.
              </p>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setSelectedBooking(null)}
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <Button onClick={handleUpdate} disabled={isSubmitting}>
              {isSubmitting ? "Menyimpan..." : "Simpan & Kirim Email"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}