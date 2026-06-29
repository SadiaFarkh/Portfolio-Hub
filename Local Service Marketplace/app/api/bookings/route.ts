import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const bookingSchema = z.object({
  providerId: z.string(),
  serviceDate: z.string().or(z.date()),
  hours: z.number().min(1, "Hours must be at least 1"),
  totalAmount: z.number().min(0),
  notes: z.string().optional(),
});

// GET: fetch bookings for the logged in user
export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("servicehub-token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    let bookings;

    if (decoded.role === "PROVIDER") {
      // Find provider profile
      const provider = await prisma.provider.findUnique({
        where: { userId: decoded.id },
      });

      if (!provider) {
        return NextResponse.json({ error: "Provider profile not found" }, { status: 404 });
      }

      bookings = await prisma.booking.findMany({
        where: { providerId: provider.id },
        include: {
          customer: {
            select: {
              name: true,
              email: true,
              phoneNumber: true,
              profileImage: true,
            },
          },
          payment: true,
        },
        orderBy: {
          serviceDate: "asc",
        },
      });
    } else {
      // CUSTOMER or ADMIN
      bookings = await prisma.booking.findMany({
        where: { customerId: decoded.id },
        include: {
          provider: {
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
          },
          payment: true,
        },
        orderBy: {
          serviceDate: "desc",
        },
      });
    }

    return NextResponse.json({ bookings });
  } catch (error: any) {
    console.error("Fetch bookings error:", error);
    return NextResponse.json(
      { error: "Failed to fetch bookings" },
      { status: 500 }
    );
  }
}

// POST: create a new booking
export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("servicehub-token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const body = await request.json();
    const result = bookingSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation error", details: result.error.format() },
        { status: 400 }
      );
    }

    const { providerId, serviceDate, hours, totalAmount, notes } = result.data;

    // Verify provider exists
    const provider = await prisma.provider.findUnique({
      where: { id: providerId },
      include: { user: true },
    });

    if (!provider) {
      return NextResponse.json({ error: "Provider not found" }, { status: 404 });
    }

    const booking = await prisma.booking.create({
      data: {
        customerId: decoded.id,
        providerId,
        serviceDate: new Date(serviceDate),
        hours,
        totalAmount,
        notes,
        status: "PENDING",
      },
    });

    // Create a notification for the provider
    await prisma.notification.create({
      data: {
        userId: provider.userId,
        title: "New Booking Request",
        message: `You have received a booking request from ${decoded.email} for ${new Date(serviceDate).toLocaleDateString()}.`,
        isRead: false,
      },
    });

    return NextResponse.json({ booking }, { status: 201 });
  } catch (error: any) {
    console.error("Create booking error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create booking" },
      { status: 500 }
    );
  }
}
