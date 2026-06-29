import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const minRating = searchParams.get("minRating");
    const verifiedOnly = searchParams.get("verifiedOnly") === "true";

    const where: any = {};

    if (category && category !== "All") {
      where.category = category;
    }

    if (verifiedOnly) {
      where.isVerified = true;
    }

    if (minRating) {
      where.rating = {
        gte: parseFloat(minRating),
      };
    }

    if (search) {
      where.OR = [
        { businessName: { contains: search, mode: "insensitive" } },
        { bio: { contains: search, mode: "insensitive" } },
        {
          skills: {
            hasSome: [search],
          },
        },
      ];
    }

    const providers = await prisma.provider.findMany({
      where,
      include: {
        user: {
          select: {
            name: true,
            email: true,
            phoneNumber: true,
            profileImage: true,
          },
        },
      },
      orderBy: {
        rating: "desc",
      },
    });

    return NextResponse.json({ providers });
  } catch (error: any) {
    console.error("Fetch providers error:", error);
    return NextResponse.json(
      { error: "Failed to fetch providers" },
      { status: 500 }
    );
  }
}
