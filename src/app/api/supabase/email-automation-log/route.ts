import { NextResponse } from "next/server";

const SUPABASE_REST_PATH = "/rest/v1/email_automation_log";

export async function GET() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const apiKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !apiKey) {
    return NextResponse.json(
      {
        error:
          "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in server environment.",
      },
      { status: 500 },
    );
  }

  const url = new URL(`${supabaseUrl}${SUPABASE_REST_PATH}`);
  url.searchParams.set("select", "*");
  url.searchParams.set("order", "created_at.desc");
  url.searchParams.set("limit", "50");

  try {
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        apikey: apiKey,
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      cache: "no-store",
    });

    const data: unknown = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        {
          error: "Failed to fetch Supabase rows.",
          details: data,
        },
        { status: response.status },
      );
    }

    return NextResponse.json({ rows: data });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unexpected error calling Supabase.",
      },
      { status: 502 },
    );
  }
}
