import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      error: "Ручные заявки отключены. Используйте оплату через Telegram Stars на /checkout."
    },
    { status: 410 }
  );
}
