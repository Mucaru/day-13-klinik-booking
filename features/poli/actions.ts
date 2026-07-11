"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { poliSchema, type PoliInput } from "./schema";

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

async function requireAdmin() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Anda harus login sebagai admin.");
  }
}

export async function createPoli(
  input: PoliInput
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();

    const parsed = poliSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: "Data tidak valid." };
    }

    const existing = await prisma.poli.findUnique({
      where: { nama: parsed.data.nama },
    });
    if (existing) {
      return { success: false, error: "Nama poli sudah digunakan." };
    }

    const poli = await prisma.poli.create({ data: parsed.data });
    revalidatePath("/poli");
    return { success: true, data: { id: poli.id } };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal membuat poli.";
    return { success: false, error: message };
  }
}

export async function updatePoli(
  id: string,
  input: PoliInput
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();

    const parsed = poliSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: "Data tidak valid." };
    }

    const existing = await prisma.poli.findFirst({
      where: { nama: parsed.data.nama, NOT: { id } },
    });
    if (existing) {
      return { success: false, error: "Nama poli sudah digunakan." };
    }

    const poli = await prisma.poli.update({
      where: { id },
      data: parsed.data,
    });
    revalidatePath("/poli");
    return { success: true, data: { id: poli.id } };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal update poli.";
    return { success: false, error: message };
  }
}

/**
 * Poli tidak dihapus permanen (hard delete) karena kemungkinan sudah
 * direferensikan oleh booking/dokter yang ada — cukup dinonaktifkan
 * supaya tidak muncul lagi di halaman booking publik.
 */
export async function togglePoliActive(
  id: string,
  isActive: boolean
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();
    const poli = await prisma.poli.update({
      where: { id },
      data: { isActive },
    });
    revalidatePath("/poli");
    return { success: true, data: { id: poli.id } };
  } catch {
    return { success: false, error: "Gagal update status poli." };
  }
}