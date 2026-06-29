import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const sendMessageSchema = z.object({
  receiverId: z.string(),
  content: z.string().min(1, "Message content cannot be empty"),
});

// GET: fetch chat messages between current user and contactId
export async function GET(request: Request) {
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

    const { searchParams } = new URL(request.url);
    const contactId = searchParams.get("contactId");

    if (!contactId) {
      // If no contactId, return list of recent chat contacts for the current user
      const sentMessages = await prisma.message.findMany({
        where: { senderId: decoded.id },
        select: { receiverId: true },
      });
      const rcvdMessages = await prisma.message.findMany({
        where: { receiverId: decoded.id },
        select: { senderId: true },
      });

      const contactIds = Array.from(
        new Set([
          ...sentMessages.map((m) => m.receiverId),
          ...rcvdMessages.map((m) => m.senderId),
        ])
      );

      const contacts = await prisma.user.findMany({
        where: { id: { in: contactIds } },
        select: {
          id: true,
          name: true,
          email: true,
          profileImage: true,
          role: true,
        },
      });

      return NextResponse.json({ contacts });
    }

    // Fetch conversation between current user and contactId
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: decoded.id, receiverId: contactId },
          { senderId: contactId, receiverId: decoded.id },
        ],
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    // Mark received messages as read
    await prisma.message.updateMany({
      where: {
        senderId: contactId,
        receiverId: decoded.id,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    return NextResponse.json({ messages });
  } catch (error: any) {
    console.error("Chat fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch chat" }, { status: 500 });
  }
}

// POST: send a message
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
    const result = sendMessageSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation error", details: result.error.format() },
        { status: 400 }
      );
    }

    const { receiverId, content } = result.data;

    const message = await prisma.message.create({
      data: {
        senderId: decoded.id,
        receiverId,
        content,
      },
    });

    return NextResponse.json({ message }, { status: 201 });
  } catch (error: any) {
    console.error("Send message error:", error);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}
