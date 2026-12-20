import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";

export async function seedCampusDropDatabase(options?: { reset?: boolean }) {
  if (options?.reset) {
    await prisma.buddyPass.deleteMany();
    await prisma.orderItem.deleteMany();
    await prisma.studentOrder.deleteMany();
    await prisma.menuItem.deleteMany();
    await prisma.restaurant.deleteMany();
    await prisma.dropSlot.deleteMany();
    await prisma.monthlySavingsMetric.deleteMany();
  }

  const existingSlots = await prisma.dropSlot.count();
  if (existingSlots > 0 && !options?.reset) {
    return;
  }

  // 1. Drop Slots
  const eveningDrop = await prisma.dropSlot.create({
    data: {
      code: "DROP-1930",
      label: "7:30 PM Evening Drop",
      subtitle: "Canteen closes 7 PM • BIT Main Gate Drop",
      cutoffMinutesFromNow: 18,
      etaMinutesFromNow: 24,
      riderDelayMinutes: 0,
      regularDeliveryFee: 49,
      pooledDeliveryFee: 12,
      participantCount: 18,
      maxCapacity: 40,
      status: "OPEN",
      riderName: "Vikram Kumar",
      riderVehicle: "JH-15-E-4821",
      riderPhoneMasked: "+91 98••• ••412",
      isSimulated: true,
    },
  });

  await prisma.dropSlot.createMany({
    data: [
      {
        code: "DROP-2100",
        label: "9:00 PM Study Fuel",
        subtitle: "Library & Hostel cluster batch • Main Gate",
        cutoffMinutesFromNow: 54,
        etaMinutesFromNow: 78,
        riderDelayMinutes: 0,
        regularDeliveryFee: 49,
        pooledDeliveryFee: 19,
        participantCount: 11,
        maxCapacity: 40,
        status: "OPEN",
        riderName: "Rajan Verma",
        riderVehicle: "JH-15-B-2209",
        riderPhoneMasked: "+91 94••• ••819",
        isSimulated: true,
      },
      {
        code: "DROP-2230",
        label: "10:30 PM Late Cravings",
        subtitle: "Final hostel batch before gate quiet hours",
        cutoffMinutesFromNow: 98,
        etaMinutesFromNow: 122,
        riderDelayMinutes: 0,
        regularDeliveryFee: 49,
        pooledDeliveryFee: 28,
        participantCount: 7,
        maxCapacity: 35,
        status: "OPEN",
        riderName: "Amit Mandal",
        riderVehicle: "JH-15-D-9034",
        riderPhoneMasked: "+91 91••• ••207",
        isSimulated: true,
      },
    ],
  });

  // 2. Partner Restaurants (Deoghar City -> BIT Campus Gate)
  const spiceKitchen = await prisma.restaurant.create({
    data: {
      slug: "deoghar-spice-kitchen",
      name: "Deoghar Spice Kitchen",
      cuisine: "North Indian • Bowls",
      distanceKm: 5.4,
      prepTimeMins: 16,
      rating: 4.5,
      swiggyPartnerId: "SWG-DGH-1042",
      isSimulated: true,
    },
  });

  const baithakBiryani = await prisma.restaurant.create({
    data: {
      slug: "baithak-biryani-handi",
      name: "Baithak Biryani & Handi",
      cuisine: "Biryani • Mughlai",
      distanceKm: 6.1,
      prepTimeMins: 18,
      rating: 4.6,
      swiggyPartnerId: "SWG-DGH-1088",
      isSimulated: true,
    },
  });

  const kulhadSnacks = await prisma.restaurant.create({
    data: {
      slug: "kulhad-chai-snacks",
      name: "Kulhad Chai & Snacks Co.",
      cuisine: "Street Food • Chai",
      distanceKm: 4.8,
      prepTimeMins: 10,
      rating: 4.4,
      swiggyPartnerId: "SWG-DGH-1103",
      isSimulated: true,
    },
  });

  const dakshinTiffin = await prisma.restaurant.create({
    data: {
      slug: "dakshin-tiffin-house",
      name: "Dakshin Tiffin House",
      cuisine: "South Indian • Filter Coffee",
      distanceKm: 5.2,
      prepTimeMins: 12,
      rating: 4.7,
      swiggyPartnerId: "SWG-DGH-1129",
      isSimulated: true,
    },
  });

  const campusBrew = await prisma.restaurant.create({
    data: {
      slug: "brew-bake-deoghar",
      name: "Deoghar Brew & Bake",
      cuisine: "Cold Coffee • Bakery",
      distanceKm: 4.9,
      prepTimeMins: 9,
      rating: 4.6,
      swiggyPartnerId: "SWG-DGH-1195",
      isSimulated: true,
    },
  });

  // 3. Menu Items
  const samosaChai = await prisma.menuItem.create({
    data: {
      slug: "punjabi-samosa-kulhad-chai",
      restaurantId: kulhadSnacks.id,
      name: "2 Punjabi Samosas + Kulhad Chai",
      description:
        "Crisp golden potato-pea samosas with mint chutney and a steaming spiced kulhad chai.",
      category: "Snacks",
      isVeg: true,
      regularPrice: 99,
      dropPrice: 69,
      imageUrl: "/images/food/samosa-chai.jpg",
      prepTimeMins: 10,
      calories: 380,
      isPopular: true,
    },
  });

  const masalaDosa = await prisma.menuItem.create({
    data: {
      slug: "crispy-masala-dosa-combo",
      restaurantId: dakshinTiffin.id,
      name: "Crispy Ghee Masala Dosa",
      description:
        "Golden fermented rice crepe filled with tempered aloo masala, coconut chutney & hot sambar.",
      category: "Meals",
      isVeg: true,
      regularPrice: 129,
      dropPrice: 89,
      imageUrl: "/images/food/masala-dosa.jpg",
      prepTimeMins: 12,
      calories: 440,
      isPopular: true,
    },
  });

  await prisma.menuItem.create({
    data: {
      slug: "iced-hazelnut-coffee-brownie",
      restaurantId: campusBrew.id,
      name: "Hazelnut Cold Coffee + Walnut Brownie",
      description:
        "Chilled espresso blended with roasted hazelnut cream alongside a warm fudgy brownie.",
      category: "Beverages",
      isVeg: true,
      regularPrice: 145,
      dropPrice: 95,
      imageUrl: "/images/food/coffee-brownie.jpg",
      prepTimeMins: 9,
      calories: 410,
      isPopular: true,
    },
  });

  await prisma.menuItem.create({
    data: {
      slug: "rajma-chawal-comfort-bowl",
      restaurantId: spiceKitchen.id,
      name: "Homestyle Rajma Chawal Bowl",
      description:
        "Slow-simmered Jammu rajma over fragrant jeera basmati rice with pickled onions.",
      category: "Meals",
      isVeg: true,
      regularPrice: 159,
      dropPrice: 119,
      imageUrl: "/images/food/rajma-chawal.jpg",
      prepTimeMins: 14,
      calories: 520,
      isPopular: false,
    },
  });

  await prisma.menuItem.create({
    data: {
      slug: "charred-paneer-kathi-roll",
      restaurantId: kulhadSnacks.id,
      name: "Charred Paneer Tikka Kathi Roll",
      description:
        "Tandoor-smoked paneer cubes, crisp onions and mint mayo wrapped in a flaky lachha paratha.",
      category: "Snacks",
      isVeg: true,
      regularPrice: 169,
      dropPrice: 125,
      imageUrl: "/images/food/paneer-roll.jpg",
      prepTimeMins: 12,
      calories: 470,
      isPopular: true,
    },
  });

  const paneerBowl = await prisma.menuItem.create({
    data: {
      slug: "paneer-tikka-masala-bowl",
      restaurantId: spiceKitchen.id,
      name: "Paneer Tikka Masala Rice Bowl",
      description:
        "Char-grilled paneer tikka simmered in rich makhani tomato gravy over saffron basmati rice.",
      category: "Meals",
      isVeg: true,
      regularPrice: 195,
      dropPrice: 145,
      imageUrl: "/images/food/paneer-bowl.jpg",
      prepTimeMins: 16,
      calories: 590,
      isPopular: true,
    },
  });

  const chickenBiryani = await prisma.menuItem.create({
    data: {
      slug: "hyderabadi-chicken-dum-biryani",
      restaurantId: baithakBiryani.id,
      name: "Hyderabadi Chicken Dum Biryani",
      description:
        "Long-grain basmati slow-cooked on dum with spiced chicken, caramelized onions & mint raita.",
      category: "Meals",
      isVeg: false,
      regularPrice: 239,
      dropPrice: 179,
      imageUrl: "/images/food/chicken-biryani.jpg",
      prepTimeMins: 18,
      calories: 690,
      isPopular: true,
    },
  });

  await prisma.menuItem.create({
    data: {
      slug: "butter-chicken-garlic-naan-combo",
      restaurantId: baithakBiryani.id,
      name: "Butter Chicken + 2 Garlic Naan",
      description:
        "Velvety smoked murgh makhani paired with two blistered butter garlic naans & sirka pyaz.",
      category: "Combos",
      isVeg: false,
      regularPrice: 255,
      dropPrice: 189,
      imageUrl: "/images/food/butter-chicken.jpg",
      prepTimeMins: 18,
      calories: 760,
      isPopular: true,
    },
  });

  await prisma.menuItem.create({
    data: {
      slug: "student-study-brownie-duo",
      restaurantId: campusBrew.id,
      name: "Midnight Study Brownie Duo",
      description:
        "Two warm dark-chocolate walnut brownies baked fresh for late-evening hostel study sessions.",
      category: "Desserts",
      isVeg: true,
      regularPrice: 125,
      dropPrice: 85,
      imageUrl: "/images/food/coffee-brownie.jpg",
      prepTimeMins: 8,
      calories: 460,
      isPopular: false,
    },
  });

  await prisma.menuItem.create({
    data: {
      slug: "mini-chicken-biryani-chai-combo",
      restaurantId: baithakBiryani.id,
      name: "Solo Chicken Biryani + Raita Box",
      description:
        "Hostel-portioned dum chicken biryani box optimized for single-student evening dinner.",
      category: "Combos",
      isVeg: false,
      regularPrice: 199,
      dropPrice: 149,
      imageUrl: "/images/food/chicken-biryani.jpg",
      prepTimeMins: 15,
      calories: 560,
      isPopular: false,
    },
  });

  // 4. Deterministic Active Demo Order + Completed Historical Orders
  const activeOrder = await prisma.studentOrder.create({
    data: {
      orderCode: "CD-7420",
      studentName: "Aarav Sharma",
      studentRollNo: "BTECH/60042/23",
      hostelName: "Hostel 1 (Boys)",
      dropSlotId: eveningDrop.id,
      itemsTotal: 214,
      regularTotal: 294,
      regularDelivery: 49,
      pooledDelivery: 12,
      packagingFee: 5,
      finalPayable: 231,
      totalSavings: 117,
      pickupMode: "SELF",
      status: "CONSOLIDATED",
      walkingMins: 8,
      walkDistanceM: 650,
      paymentSimulated: true,
      isDemoOrder: true,
      items: {
        create: [
          {
            menuItemId: paneerBowl.id,
            quantity: 1,
            unitPrice: paneerBowl.dropPrice,
            regularPrice: paneerBowl.regularPrice,
          },
          {
            menuItemId: samosaChai.id,
            quantity: 1,
            unitPrice: samosaChai.dropPrice,
            regularPrice: samosaChai.regularPrice,
          },
        ],
      },
    },
  });

  const qrPayload = JSON.stringify({
    app: "CampusDrop",
    campus: "BIT Mesra Deoghar",
    orderCode: activeOrder.orderCode,
    token: "CD-PASS-7420",
    buddy: "Rohan Verma (BTECH/60019/23)",
    simulated: true,
  });
  const qrDataUrl = await QRCode.toDataURL(qrPayload, {
    width: 320,
    margin: 2,
    color: { dark: "#103E36", light: "#FAF9F5" },
  });

  await prisma.buddyPass.create({
    data: {
      token: "CD-PASS-7420",
      orderId: activeOrder.id,
      buddyName: "Rohan Verma",
      buddyRollNo: "BTECH/60019/23",
      buddyHostel: "Hostel 1 (Boys)",
      qrDataUrl,
      status: "ACTIVE",
      expiresAt: new Date(Date.now() + 3 * 60 * 60 * 1000),
    },
  });

  // Historical completed orders for realistic Savings Dashboard
  await prisma.studentOrder.create({
    data: {
      orderCode: "CD-7108",
      studentName: "Aarav Sharma",
      studentRollNo: "BTECH/60042/23",
      hostelName: "Hostel 1 (Boys)",
      dropSlotId: eveningDrop.id,
      itemsTotal: 268,
      regularTotal: 368,
      regularDelivery: 49,
      pooledDelivery: 12,
      packagingFee: 5,
      finalPayable: 285,
      totalSavings: 137,
      pickupMode: "BUDDY",
      status: "COLLECTED",
      walkingMins: 8,
      walkDistanceM: 650,
      collectedAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
      paymentSimulated: true,
      isDemoOrder: true,
      items: {
        create: [
          {
            menuItemId: chickenBiryani.id,
            quantity: 1,
            unitPrice: chickenBiryani.dropPrice,
            regularPrice: chickenBiryani.regularPrice,
          },
          {
            menuItemId: masalaDosa.id,
            quantity: 1,
            unitPrice: masalaDosa.dropPrice,
            regularPrice: masalaDosa.regularPrice,
          },
        ],
      },
    },
  });

  // 5. Simulated Monthly Savings Metrics for BIT Deoghar Student Profile
  await prisma.monthlySavingsMetric.createMany({
    data: [
      {
        month: "Aug",
        monthOrder: 1,
        regularSpend: 1620,
        campusDropSpend: 1180,
        totalSaved: 440,
        ordersCount: 6,
        waitMinutesSaved: 68,
        isSimulated: true,
      },
      {
        month: "Sep",
        monthOrder: 2,
        regularSpend: 2140,
        campusDropSpend: 1510,
        totalSaved: 630,
        ordersCount: 8,
        waitMinutesSaved: 94,
        isSimulated: true,
      },
      {
        month: "Oct",
        monthOrder: 3,
        regularSpend: 2480,
        campusDropSpend: 1715,
        totalSaved: 765,
        ordersCount: 10,
        waitMinutesSaved: 118,
        isSimulated: true,
      },
      {
        month: "Nov",
        monthOrder: 4,
        regularSpend: 2890,
        campusDropSpend: 1960,
        totalSaved: 930,
        ordersCount: 12,
        waitMinutesSaved: 145,
        isSimulated: true,
      },
      {
        month: "Dec",
        monthOrder: 5,
        regularSpend: 1940,
        campusDropSpend: 1320,
        totalSaved: 620,
        ordersCount: 7,
        waitMinutesSaved: 84,
        isSimulated: true,
      },
    ],
  });
}
