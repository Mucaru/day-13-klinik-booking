import { NextRequest, NextResponse } from "next/server";
import { resetDemoData } from "@/lib/reset-demo-data";

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");

  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await resetDemoData();
    return NextResponse.json({
      success: true,
      message: "Demo data berhasil direset",
      ...result,
      resetAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Gagal reset demo data:", error);
    return NextResponse.json(
      { success: false, error: "Gagal reset demo data" },
      { status: 500 }
    );
  }
}