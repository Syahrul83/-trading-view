import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const watchlist = await prisma.watchlist.findUnique({
      where: { id: parseInt(id) },
      include: { items: true },
    });

    if (!watchlist) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "Watchlist not found" } },
        { status: 404 }
      );
    }

    return NextResponse.json({ data: watchlist });
  } catch (error) {
    console.error("Failed to fetch watchlist:", error);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Failed to fetch watchlist" } },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.watchlist.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({ data: { success: true } });
  } catch (error) {
    console.error("Failed to delete watchlist:", error);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Failed to delete watchlist" } },
      { status: 500 }
    );
  }
}
