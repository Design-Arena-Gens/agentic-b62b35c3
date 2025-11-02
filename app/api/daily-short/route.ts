import { NextResponse } from "next/server";
import { getDailyShortFor } from "@/lib/getDailyShort";

export const dynamic = "force-dynamic";

export function GET() {
  const { short, scheduleKey } = getDailyShortFor();

  return NextResponse.json({
    releaseDate: scheduleKey,
    short
  });
}
