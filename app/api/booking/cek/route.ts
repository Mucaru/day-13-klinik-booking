import { NextRequest, NextResponse } from "next/server";
import { getBookingByKode } from "@/features/booking/queries";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const kode = req.nextUrl.searchParams.get("kode");

  if (!kode) {
    return NextResponse.json({ found: false }, { status: 400 });
  }

  const booking = await getBookingByKode(kode);

  return NextResponse.json({ found: !!booking });
}