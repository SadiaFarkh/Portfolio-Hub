import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateBookingSchema = z.object({
  status: z.enum(["PENDING", "ACCEPTED", "COMPLETED", "CANCELLED"]),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;
    const body = await request.json();
    const result = updateBookingSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation error", details: result.error.format() },
        { status: 400 }
      );
    }

    const { status } = result.data;

    // Fetch existing booking
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        provider: {
          include: { user: true },
        },
        customer: true,
      },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    // Role-based validation
    if (decoded.role === "PROVIDER") {
      if (booking.provider.userId !== decoded.id) {
        return NextResponse.json({ error: "Unauthorized update" }, { status: 403 });
      }
    } else if (decoded.role === "CUSTOMER") {
      if (booking.customerId !== decoded.id) {
        return NextResponse.json({ error: "Unauthorized update" }, { status: 403 });
      }
      // Customer can only cancel
      if (status !== "CANCELLED") {
        return NextResponse.json({ error: "Customers can only cancel bookings" }, { status: 403 });
      }
    }

    // Update booking
    const updatedBooking = await prisma.booking.update({
      where: { id },
      data: { status },
    });

    // Create notification
    let notificationUserId = "";
    let notificationTitle = "";
    let notificationMsg = "";

    if (decoded.role === "PROVIDER") {
      notificationUserId = booking.customerId;
      notificationTitle = `Booking Update: ${status}`;
      notificationMsg = `Your booking with ${booking.provider.businessName} has been ${status.toLowerCase()}.`;
    } else {
      notificationUserId = booking.provider.userId;
      notificationTitle = "Booking Cancelled";
      notificationMsg = `Booking has been cancelled by customer ${booking.customer.name}.`;
    }

    await prisma.notification.create({
      data: {
        userId: notificationUserId,
        title: notificationTitle,
        message: notificationMsg,
      },
    });

    return NextResponse.json({ booking: updatedBooking });
  } catch (error: any) {
    console.error("Update booking status error:", error);
    return NextResponse.json(
      { error: "Failed to update booking status" },
      { status: 500 }
    );
  }
}
