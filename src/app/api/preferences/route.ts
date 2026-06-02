import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    let preferences = await prisma.userPreference.findFirst();

    if (!preferences) {
      preferences = await prisma.userPreference.create({
        data: {
          theme: "dark",
          defaultCurrency: "USD",
          refreshInterval: 30,
        },
      });
    }

    return NextResponse.json({ data: preferences });
  } catch (error) {
    console.error("Failed to fetch preferences:", error);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Failed to fetch preferences" } },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { theme, defaultCurrency, refreshInterval } = body;

    let preferences = await prisma.userPreference.findFirst();

    if (!preferences) {
      preferences = await prisma.userPreference.create({
        data: {
          theme: theme || "dark",
          defaultCurrency: defaultCurrency || "USD",
          refreshInterval: refreshInterval || 30,
        },
      });
    } else {
      preferences = await prisma.userPreference.update({
        where: { id: preferences.id },
        data: {
          ...(theme && { theme }),
          ...(defaultCurrency && { defaultCurrency }),
          ...(refreshInterval && { refreshInterval }),
        },
      });
    }

    return NextResponse.json({ data: preferences });
  } catch (error) {
    console.error("Failed to update preferences:", error);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Failed to update preferences" } },
      { status: 500 }
    );
  }
}
