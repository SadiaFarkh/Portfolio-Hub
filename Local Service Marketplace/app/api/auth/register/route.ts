import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { z } from "zod";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["CUSTOMER", "PROVIDER"]),
  phoneNumber: z.string().optional(),
  profileImage: z.string().optional(),
  // Provider specific fields
  businessName: z.string().optional(),
  category: z.string().optional(),
  bio: z.string().optional(),
  pricePerHour: z.number().optional(),
  experienceYears: z.number().optional(),
  skills: z.array(z.string()).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = registerSchema.safeParse(body);
    
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation error", details: result.error.format() },
        { status: 400 }
      );
    }

    const {
      name,
      email,
      password,
      role,
      phoneNumber,
      profileImage,
      businessName,
      category,
      bio,
      pricePerHour,
      experienceYears,
      skills,
    } = result.data;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "User already exists with this email" },
        { status: 400 }
      );
    }

    // Hash the password
    const hashedPassword = await hashPassword(password);

    // Create user and provider inside transaction
    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          name,
          email,
          passwordHash: hashedPassword,
          role,
          phoneNumber,
          profileImage: profileImage || `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=256&h=256&q=80`,
        },
      });

      if (role === "PROVIDER") {
        if (!businessName || !category || !bio || pricePerHour === undefined || experienceYears === undefined) {
          throw new Error("Missing required provider fields");
        }

        await tx.provider.create({
          data: {
            userId: newUser.id,
            businessName,
            category,
            bio,
            pricePerHour,
            experienceYears,
            skills: skills || [],
            isVerified: false, // requires admin verification
          },
        });
      }

      return newUser;
    });

    // Remove password hash from response
    const { passwordHash: _, ...userWithoutPassword } = user;

    return NextResponse.json(
      { message: "Registration successful", user: userWithoutPassword },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: error.message || "Something went wrong during registration" },
      { status: 500 }
    );
  }
}
