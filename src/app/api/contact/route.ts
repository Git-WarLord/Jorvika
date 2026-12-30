import { NextResponse } from "next/server";

interface ContactPayload {
  name?: string;
  email?: string;
  company?: string;
  services?: string[];
  timeline?: string;
  message?: string;
  simulateError?: boolean;
}

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: ContactPayload;

  try {
    body = (await request.json()) as ContactPayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  // Optional test hook for verifying the UI error state in staging/QA
  if (body.simulateError) {
    await new Promise((r) => setTimeout(r, 450));
    return NextResponse.json(
      {
        ok: false,
        error:
          "Simulated delivery failure. Please try again or email [PLACEHOLDER_EMAIL].",
      },
      { status: 500 }
    );
  }

  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim();
  const message = (body.message ?? "").trim();

  const fieldErrors: Record<string, string> = {};

  if (name.length < 2) {
    fieldErrors.name = "Please enter your name.";
  }

  if (!emailRegex.test(email)) {
    fieldErrors.email = "Please enter a valid email address.";
  }

  if (message.length < 15) {
    fieldErrors.message =
      "Please share a short summary of at least 15 characters.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return NextResponse.json(
      {
        ok: false,
        error: "Please check the highlighted fields.",
        fieldErrors,
      },
      { status: 400 }
    );
  }

  // Simulated async send latency while email provider credentials are pending.
  // Replace this block with Resend / SMTP delivery when env vars are supplied.
  await new Promise((r) => setTimeout(r, 650));

  return NextResponse.json({
    ok: true,
    message:
      "Your inquiry has been recorded locally for preview. Connect your email provider inside src/app/api/contact/route.ts before going live.",
  });
}
