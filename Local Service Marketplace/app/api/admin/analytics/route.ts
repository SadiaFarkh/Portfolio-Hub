import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("servicehub-token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Run aggregations and metrics
    const [
      totalUsers,
      totalProviders,
      totalBookings,
      totalPayments,
      recentPayments,
      categoryCounts,
      auditLogs,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.provider.count(),
      prisma.booking.count(),
      prisma.payment.aggregate({
        _sum: { amount: true },
      }),
      prisma.payment.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        include: {
          booking: {
            include: {
              customer: { select: { name: true, email: true } },
            },
          },
        },
      }),
      prisma.provider.groupBy({
        by: ["category"],
        _count: { id: true },
      }),
      prisma.auditLog.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { name: true, email: true } },
        },
      }),
    ]);

    const revenue = totalPayments._sum.amount || 0;

    return NextResponse.json({
      metrics: {
        totalUsers,
        totalProviders,
        totalBookings,
        revenue,
      },
      recentPayments,
      categories: categoryCounts.map((c) => ({
        name: c.category,
        count: c._count.id,
      })),
      auditLogs,
    });
  } catch (error: any) {
    console.error("Admin analytics error:", error);
    return NextResponse.json(
      { error: "Failed to load dashboard metrics" },
      { status: 500 }
    );
  }
}
