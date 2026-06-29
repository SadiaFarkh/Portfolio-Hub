import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const paymentSchema = z.object({
  bookingId: z.string(),
  amount: z.number().min(1, "Amount must be at least 1"),
  method: z.enum(["STRIPE", "EASYPAISA", "JAZZCASH"]),
  phoneNumber: z.string().optional(),
});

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
    const result = paymentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation error", details: result.error.format() },
        { status: 400 }
      );
    }

    const { bookingId, amount, method, phoneNumber } = result.data;

    // Check if booking exists
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        provider: {
          include: { user: true },
        },
      },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    // Verify booking matches customer
    if (booking.customerId !== decoded.id) {
      return NextResponse.json({ error: "Forbidden booking payment" }, { status: 403 });
    }

    // Simulate transaction ID
    const transactionId = `TXN-${method}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // Inside transaction, create payment entry and update booking
    const payment = await prisma.$transaction(async (tx) => {
      const newPayment = await tx.payment.create({
        data: {
          bookingId,
          amount,
          status: "COMPLETED", // Simulated success
          method,
          transactionId,
        },
      });

      // Update booking status if needed or log it
      await tx.booking.update({
        where: { id: bookingId },
        data: {
          status: "ACCEPTED", // automatically accept after successful payment
        },
      });

      // Create provider notification
      await tx.notification.create({
        data: {
          userId: booking.provider.userId,
          title: "Payment Received",
          message: `Booking has been paid via ${method}. Amount: Rs. ${amount}. Transaction: ${transactionId}`,
        },
      });

      return newPayment;
    });

    return NextResponse.json({
      message: "Payment processed successfully",
      payment,
    });
  } catch (error: any) {
    console.error("Payment error:", error);
    return NextResponse.json(
      { error: error.message || "Payment processing failed" },
      { status: 500 }
    );
  }
}
