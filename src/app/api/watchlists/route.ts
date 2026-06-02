import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const watchlists = await prisma.watchlist.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ data: watchlists });
  } catch (error) {
    console.error("Failed to fetch watchlists:", error);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Failed to fetch watchlists" } },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, isDefault = false } = body;

    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "Name is required" } },
        { status: 422 }
      );
    }

    const watchlist = await prisma.watchlist.create({
      data: { name: name.trim(), isDefault },
      include: { items: true },
    });

    return NextResponse.json({ data: watchlist }, { status: 201 });
  } catch (error) {
    console.error("Failed to create watchlist:", error);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Failed to create watchlist" } },
      { status: 500 }
    );
  }
}
