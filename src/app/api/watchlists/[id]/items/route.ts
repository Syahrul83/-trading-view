import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { assetSlug, assetSymbol } = body;

    if (!assetSlug || !assetSymbol) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "assetSlug and assetSymbol are required" } },
        { status: 422 }
      );
    }

    const item = await prisma.watchlistItem.create({
      data: {
        watchlistId: parseInt(id),
        assetSlug,
        assetSymbol,
      },
    });

    return NextResponse.json({ data: item }, { status: 201 });
  } catch (error) {
    console.error("Failed to add item:", error);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Failed to add item" } },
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
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");

    if (!slug) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "slug parameter is required" } },
        { status: 422 }
      );
    }

    await prisma.watchlistItem.deleteMany({
      where: {
        watchlistId: parseInt(id),
        assetSlug: slug,
      },
    });

    return NextResponse.json({ data: { success: true } });
  } catch (error) {
    console.error("Failed to remove item:", error);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Failed to remove item" } },
      { status: 500 }
    );
  }
}
