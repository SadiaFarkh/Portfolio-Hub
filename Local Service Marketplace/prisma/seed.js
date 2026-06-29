const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const CATEGORIES = [
  "Electrician",
  "Plumber",
  "AC Technician",
  "Carpenter",
  "Painter",
  "CCTV Installer",
  "Home Cleaning",
  "Tutor",
];

const SKILLS_MAP = {
  "Electrician": ["Wiring", "Short Circuit Repair", "Generator Repair", "DB Box Setup", "Solar Setup"],
  "Plumber": ["Leak Repair", "Drainage", "Sewer Unblocking", "Water Pump Repair", "Sanitary Fitting"],
  "AC Technician": ["AC Service", "Gas Refill", "Inverter Repair", "Installation", "Compressor Swap"],
  "Carpenter": ["Furniture Repair", "Door Fixing", "Wardrobe Design", "Lock Changing", "Kitchen Cabinets"],
  "Painter": ["Wall Painting", "Wall Putty", "Wallpaper Install", "Weather Sheet", "Texture Paint"],
  "CCTV Installer": ["IP Camera Setup", "DVR Configuration", "NVR Configuration", "Cabling", "Mobile Remote View"],
  "Home Cleaning": ["Deep Cleaning", "Sofa Cleaning", "Carpet Wash", "Kitchen Disinfection", "Bathroom Cleaning"],
  "Tutor": ["Maths (O/A Level)", "Physics (FSc)", "English Speaking", "Web Development", "Chemistry Tuition"],
};

const COMMENTS = [
  "Excellent service! Arrived right on time and resolved the issue quickly.",
  "Very professional and knowledgeable. Highly recommended.",
  "Decent work, but was a bit late. The quality of work was good though.",
  "Outstanding experience! Explained everything clearly and charged exactly as quoted.",
  "Very polite and did clean work. Left no mess behind.",
  "Work was completed perfectly. Will definitely hire again.",
  "Great attention to detail and good communication. Fast setup.",
  "Highly skilled and efficient. Fixed the issue in no time.",
  "Professional service at an affordable rate. Satisfied.",
  "Great job. Checked and re-checked to make sure everything was working.",
];

const FIRST_NAMES = ["Ahmed", "Muhammad", "Ali", "Fatima", "Ayesha", "Zainab", "Usman", "Bilal", "Hamza", "Omar", "Sara", "Sana", "Amna", "Hassan", "Hussein", "Zain", "Farhan", "Raza", "Yasir", "Noman"];
const LAST_NAMES = ["Khan", "Sheikh", "Siddiqui", "Malik", "Chaudhry", "Abbasi", "Qureshi", "Butt", "Raza", "Ahmed", "Hashmi", "Ghuman", "Zafar"];

const CUSTOMER_PORTRAITS = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1500048993953-d23a436266cf?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1548142813-c348350df52b?auto=format&fit=crop&w=256&h=256&q=80"
];

const PROVIDER_PORTRAITS = [
  "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1500048993953-d23a436266cf?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1548142813-c348350df52b?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1552058544-f2b08422138a?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1504257404782-b7789a94bd1d?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1554151228-14d9def656e4?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1500917293891-ef795e70e1f6?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1509783236416-c9ad59bbe472?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1513956589380-bad6acb9b9d4?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1530268729831-4b0b9e170218?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1573497019382-ee5355d4c836?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1580894732444-8feeed7e9710?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1598550874175-4d0ef436c7a5?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1607746882042-944635dfe10e?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1614608682850-7f39036c1295?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1628157582853-a796fa650a6a?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1633332755192-727a05c4013d?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1639744653376-14e2530f7a90?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1595152772835-219674b2a8a6?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1544725176-7c40e5a71c5e?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1545167622-470dd4c3eb4f?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1557862906-e763b652857e?auto=format&fit=crop&w=256&h=256&q=80",
  "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=256&h=256&q=80"
];

function getRandomElement(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function main() {
  console.log("Starting seeding process...");

  // Clear existing database records
  console.log("Clearing database tables...");
  await prisma.auditLog.deleteMany({});
  await prisma.payment.deleteMany({});
  await prisma.review.deleteMany({});
  await prisma.booking.deleteMany({});
  await prisma.message.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.subscription.deleteMany({});
  await prisma.favorite.deleteMany({});
  await prisma.provider.deleteMany({});
  await prisma.user.deleteMany({});

  // Hash standard password for all seeded users
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash("password123", salt);

  // 1. Create Admin
  console.log("Creating Admin account...");
  const adminUser = await prisma.user.create({
    data: {
      name: "Admin Hub",
      email: "admin@servicehub.com",
      passwordHash,
      role: "ADMIN",
      phoneNumber: "03001234567",
      profileImage: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=256&h=256&q=80",
    },
  });

  // Create audit log for admin initialization
  await prisma.auditLog.create({
    data: {
      userId: adminUser.id,
      action: "SYSTEM_INITIALIZATION",
      details: "Seed script initialized system and cleared database tables.",
    },
  });

  // 2. Create Customers
  console.log("Creating 15 Customer accounts...");
  const customers = [];
  for (let i = 1; i <= 15; i++) {
    const firstName = getRandomElement(FIRST_NAMES);
    const lastName = getRandomElement(LAST_NAMES);
    const name = `${firstName} ${lastName}`;
    const email = `customer${i}@servicehub.com`;
    const customer = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "CUSTOMER",
        phoneNumber: `03${getRandomNumber(10, 45)}${getRandomNumber(1000000, 9999999)}`,
        profileImage: CUSTOMER_PORTRAITS[i - 1],
      },
    });
    customers.push(customer);
  }

  // 3. Create 50 Providers
  console.log("Creating 50 Provider accounts...");
  const providers = [];
  for (let i = 1; i <= 50; i++) {
    const firstName = getRandomElement(FIRST_NAMES);
    const lastName = getRandomElement(LAST_NAMES);
    const name = `${firstName} ${lastName}`;
    const email = `provider${i}@servicehub.com`;
    const category = getRandomElement(CATEGORIES);
    const experienceYears = getRandomNumber(1, 15);
    const pricePerHour = getRandomNumber(15, 60) * 100; // between 1500 and 6000 PKR

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "PROVIDER",
        phoneNumber: `03${getRandomNumber(10, 45)}${getRandomNumber(1000000, 9999999)}`,
        profileImage: PROVIDER_PORTRAITS[i - 1],
      },
    });

    const skills = SKILLS_MAP[category] || ["Repairs", "Maintenance"];
    const businessName = `${name}'s Professional ${category} Services`;

    const provider = await prisma.provider.create({
      data: {
        userId: user.id,
        businessName,
        category,
        bio: `Professional ${category} with over ${experienceYears} years of experience in high-quality home repairs, technical troubleshooting, and domestic services. Available for emergency services as well as scheduled maintenance jobs.`,
        pricePerHour,
        experienceYears,
        skills,
        portfolioImages: [
          `https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500&q=80`,
          `https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=500&q=80`
        ],
        verificationDoc: `https://cloudinary.com/docs/mock_doc_${i}.pdf`,
        isVerified: i <= 40, // 40 verified, 10 pending verification
        rating: 0.0, // Will be computed from reviews
      },
    });

    // Create subscriptions for verified providers
    if (provider.isVerified) {
      await prisma.subscription.create({
        data: {
          providerId: provider.id,
          planName: getRandomElement(["Basic Plan", "Premium Pro"]),
          price: getRandomElement([1500, 5000]),
          startDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), // 15 days ago
          endDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
          isActive: true,
        },
      });
    }

    providers.push({ ...provider, user });
  }

  // 4. Create Bookings & Payments
  console.log("Creating 60 Bookings...");
  const bookings = [];
  const statuses = ["PENDING", "ACCEPTED", "COMPLETED", "CANCELLED"];
  const paymentMethods = ["STRIPE", "EASYPAISA", "JAZZCASH"];

  for (let i = 0; i < 60; i++) {
    const customer = getRandomElement(customers);
    const provider = getRandomElement(providers);
    const hours = getRandomNumber(2, 6);
    const totalAmount = provider.pricePerHour * hours;
    const status = i < 15 ? "COMPLETED" : i < 40 ? "ACCEPTED" : getRandomElement(statuses);
    const serviceDate = new Date();
    serviceDate.setDate(serviceDate.getDate() + getRandomNumber(-10, 10));

    const booking = await prisma.booking.create({
      data: {
        customerId: customer.id,
        providerId: provider.id,
        serviceDate,
        hours,
        totalAmount,
        status,
        notes: `Need standard service. Please call before coming. Details: Standard setup and inspection required.`,
      },
    });

    // Create payments for Completed and Accepted bookings
    if (status === "COMPLETED" || status === "ACCEPTED") {
      const method = getRandomElement(paymentMethods);
      await prisma.payment.create({
        data: {
          bookingId: booking.id,
          amount: totalAmount,
          status: status === "COMPLETED" ? "COMPLETED" : "PENDING",
          method,
          transactionId: `TXN-${method}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        },
      });
    }

    bookings.push({ ...booking, provider, customer });
  }

  // 5. Create 200 Reviews
  console.log("Creating 200 Reviews & recalculating provider average ratings...");
  const completedBookings = bookings.filter((b) => b.status === "COMPLETED");
  const reviewsCount = 200;

  for (let i = 0; i < reviewsCount; i++) {
    let booking;
    if (i < completedBookings.length) {
      booking = completedBookings[i];
    } else {
      booking = getRandomElement(completedBookings);
    }

    const rating = getRandomNumber(3, 5);
    const comment = getRandomElement(COMMENTS);

    await prisma.review.create({
      data: {
        bookingId: booking.id,
        customerId: booking.customerId,
        providerId: booking.providerId,
        rating,
        comment,
      },
    });
  }

  // Update ratings for all providers
  for (const prov of providers) {
    const providerReviews = await prisma.review.findMany({
      where: { providerId: prov.id },
      select: { rating: true },
    });

    if (providerReviews.length > 0) {
      const sum = providerReviews.reduce((acc, curr) => acc + curr.rating, 0);
      const avg = parseFloat((sum / providerReviews.length).toFixed(1));
      await prisma.provider.update({
        where: { id: prov.id },
        data: { rating: avg },
      });
    }
  }

  // 6. Create Chat History
  console.log("Creating Chat History (30 messages)...");
  for (let i = 0; i < 30; i++) {
    const customer = getRandomElement(customers);
    const provider = getRandomElement(providers);
    const isCustomerSender = Math.random() > 0.5;

    await prisma.message.create({
      data: {
        senderId: isCustomerSender ? customer.id : provider.userId,
        receiverId: isCustomerSender ? provider.userId : customer.id,
        content: isCustomerSender
          ? `Hello, I'm interested in booking your ${provider.category} services. Are you available this weekend?`
          : `Hello! Yes, I am available this weekend. Please create a booking on the portal and we can coordinate the details.`,
        isRead: i < 20,
      },
    });
  }

  // 7. Create Notifications
  console.log("Creating 20 Notifications...");
  for (let i = 0; i < 20; i++) {
    const customer = getRandomElement(customers);
    await prisma.notification.create({
      data: {
        userId: customer.id,
        title: "Welcome to ServiceHub!",
        message: "Your profile has been created successfully. Browse through 50+ local service professionals to book your first service today.",
        isRead: Math.random() > 0.5,
      },
    });
  }

  console.log("Seeding process completed successfully!");
}

main()
  .catch((e) => {
    console.error("Error in seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
