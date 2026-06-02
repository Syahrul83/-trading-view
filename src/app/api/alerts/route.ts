import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const alerts = await prisma.priceAlert.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ data: alerts });
  } catch (error) {
    console.error("Failed to fetch alerts:", error);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Failed to fetch alerts" } },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { assetSlug, assetSymbol, targetPrice, direction } = body;

    if (!assetSlug || !assetSymbol || !targetPrice || !direction) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "All fields are required" } },
        { status: 422 }
      );
    }

    if (!["above", "below"].includes(direction)) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "direction must be 'above' or 'below'" } },
        { status: 422 }
      );
    }

    const alert = await prisma.priceAlert.create({
      data: {
        assetSlug,
        assetSymbol,
        targetPrice: parseFloat(targetPrice),
        direction,
      },
    });

    return NextResponse.json({ data: alert }, { status: 201 });
  } catch (error) {
    console.error("Failed to create alert:", error);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Failed to create alert" } },
      { status: 500 }
    );
  }
}
