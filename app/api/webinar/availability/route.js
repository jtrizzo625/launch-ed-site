import { NextResponse } from "next/server";
import { CalendlyConfigError, getAvailability } from "@/lib/calendly-api";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const availability = await getAvailability();
    return NextResponse.json(
      { status: "ok", ...availability },
      { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } }
    );
  } catch (error) {
    if (error instanceof CalendlyConfigError) {
      return NextResponse.json({ status: "unconfigured" });
    }
    console.error("[webinar/availability]", error?.message || error);
    return NextResponse.json({ status: "unavailable" }, { status: 503 });
  }
}
