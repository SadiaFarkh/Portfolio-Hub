import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const verifyProviderSchema = z.object({
  providerId: z.string(),
  isVerified: z.boolean(),
});

// GET: list all providers for verification review
export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("servicehub-token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 });
    }

    const providers = await prisma.provider.findMany({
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
        createdAt: "desc",
      },
    });

    return NextResponse.json({ providers });
  } catch (error) {
    console.error("Admin list providers error:", error);
    return NextResponse.json({ error: "Failed to fetch providers" }, { status: 500 });
  }
}

// POST: update verification status
export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("servicehub-token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 });
    }

    const body = await request.json();
    const result = verifyProviderSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation error", details: result.error.format() },
        { status: 400 }
      );
    }

    const { providerId, isVerified } = result.data;

    // Update provider verification status
    const provider = await prisma.provider.update({
      where: { id: providerId },
      data: { isVerified },
      include: { user: true },
    });

    // Create Audit Log
    await prisma.auditLog.create({
      data: {
        userId: decoded.id,
        action: "PROVIDER_VERIFICATION",
        details: `Admin verified provider profile ${provider.businessName} (User ID: ${provider.userId}) to ${isVerified}.`,
      },
    });

    // Notify provider
    await prisma.notification.create({
      data: {
        userId: provider.userId,
        title: isVerified ? "Account Verified!" : "Account Verification Updated",
        message: isVerified
          ? "Congratulations! Your professional provider profile has been verified by our admin team. You can now accept booking requests."
          : "Your provider profile verification status has been updated by administration.",
      },
    });

    return NextResponse.json({
      message: `Provider verification status set to ${isVerified}`,
      provider,
    });
  } catch (error: any) {
    console.error("Verification error:", error);
    return NextResponse.json(
      { error: "Failed to update provider status" },
      { status: 500 }
    );
  }
}
