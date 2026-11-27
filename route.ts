import { NextResponse } from "next/server";
import { db } from "@/db";
import { authCodes } from "@/db/schema";

export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  let body: { email?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const email = (body.email ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  }

  const code = String(Math.floor(100000 + Math.random() * 900000));
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
  await db.insert(authCodes).values({ email, code, expiresAt });

  // No email provider is configured in this environment, so the code is
  // returned to the client as a preview so the flow can be completed.
  const preview = !process.env.EMAIL_API_KEY;
  return NextResponse.json({ ok: true, email, ...(preview ? { previewCode: code } : {}) });
}
