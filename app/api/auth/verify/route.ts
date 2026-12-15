import { NextResponse } from "next/server";
import { createAdminSessionToken, verifyAdminAuth } from "@/lib/auth-guard";

export async function POST(request: Request) {
  try {
    const { password } = await request.json();

    if (verifyAdminAuth(password)) {
      const token = createAdminSessionToken();
      if (!token) {
        return NextResponse.json(
          { success: false, error: "Admin session is unavailable" },
          { status: 500 },
        );
      }
      return NextResponse.json({ success: true, token });
    }

    return NextResponse.json(
      { success: false, error: "Invalid passphrase" },
      { status: 401 },
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request payload" },
      { status: 400 },
    );
  }
}

