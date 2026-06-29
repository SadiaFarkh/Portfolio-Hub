import Navbar from "@/components/Navbar";
import LandingPageClient from "@/components/LandingPageClient";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Home() {
  let providers = [];

  try {
    // Fetch verified providers directly from the database
    providers = await prisma.provider.findMany({
      where: {
        isVerified: true,
      },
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
      take: 6,
    });
  } catch (error) {
    console.warn("Database not seeded yet. Falling back to mock providers.");
    // Fallback mock providers for resilient initial load
    providers = [
      {
        id: "mock-1",
        businessName: "Ali's Express Electricals",
        category: "Electrician",
        bio: "Specializing in DB box installations, solar panel wiring, and household short-circuit troubleshooting. Fast and reliable.",
        pricePerHour: 2200,
        experienceYears: 8,
        skills: ["Wiring", "Solar Setup", "Short Circuit Repair"],
        portfolioImages: [],
        isVerified: true,
        rating: 4.9,
        user: {
          name: "Ali Raza",
          email: "ali@servicehub.com",
          profileImage: "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=256&h=256&q=80",
        },
      },
      {
        id: "mock-2",
        businessName: "Hamza AC Repair & Service",
        category: "AC Technician",
        bio: "Expert AC inverter servicing, gas refilling, and compressor swaps. Complete indoor/outdoor unit installation with warranty.",
        pricePerHour: 3500,
        experienceYears: 6,
        skills: ["AC Service", "Gas Refill", "Inverter Repair"],
        portfolioImages: [],
        isVerified: true,
        rating: 4.8,
        user: {
          name: "Hamza Khan",
          email: "hamza@servicehub.com",
          profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&h=256&q=80",
        },
      },
      {
        id: "mock-3",
        businessName: "Fatima Academics & Web Tutor",
        category: "Tutor",
        bio: "Maths, physics, and computer science tuition. Personalized training for O/A Level exams and college entry tests.",
        pricePerHour: 2000,
        experienceYears: 4,
        skills: ["Maths", "Physics", "Web Development"],
        portfolioImages: [],
        isVerified: true,
        rating: 5.0,
        user: {
          name: "Fatima Siddiqui",
          email: "fatima@servicehub.com",
          profileImage: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=256&h=256&q=80",
        },
      },
    ];
  }

  // Ensure plain JSON objects are passed to Client Components (avoid date serialization issues)
  const serializedProviders = JSON.parse(JSON.stringify(providers));

  return (
    <main className="min-h-screen flex flex-col bg-background text-foreground overflow-x-hidden">
      <Navbar />
      <LandingPageClient initialProviders={serializedProviders} />
    </main>
  );
}
