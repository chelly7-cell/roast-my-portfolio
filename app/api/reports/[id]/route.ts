
import { NextRequest, NextResponse } from "next/server";
import { supabase } from "../../../lib/supabase/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!UUID_REGEX.test(id)) {
      return NextResponse.json(
        { error: "Invalid report ID." },
        {
          status: 400,
          headers: { "Cache-Control": "no-store" },
        }
      );
    }

    const { data, error } = await supabase
      .from("reports")
      .select("id, website_url, score, result, created_at, schema_version")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      console.error("Failed to fetch report:", error);

      return NextResponse.json(
        { error: "Unable to retrieve this report." },
        {
          status: 500,
          headers: { "Cache-Control": "no-store" },
        }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Report not found." },
        {
          status: 404,
          headers: { "Cache-Control": "no-store" },
        }
      );
    }

    return NextResponse.json(
      { report: data },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (error) {
    console.error("Report API error:", error);

    return NextResponse.json(
      { error: "An unexpected error occurred." },
      {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }
}
