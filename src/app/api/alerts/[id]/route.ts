import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { isActive, targetPrice, direction } = body;

    const alert = await prisma.priceAlert.update({
      where: { id: parseInt(id) },
      data: {
        ...(isActive !== undefined && { isActive }),
        ...(targetPrice !== undefined && { targetPrice: parseFloat(targetPrice) }),
        ...(direction !== undefined && { direction }),
      },
    });

    return NextResponse.json({ data: alert });
  } catch (error) {
    console.error("Failed to update alert:", error);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Failed to update alert" } },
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
    await prisma.priceAlert.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({ data: { success: true } });
  } catch (error) {
    console.error("Failed to delete alert:", error);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Failed to delete alert" } },
      { status: 500 }
    );
  }
}
