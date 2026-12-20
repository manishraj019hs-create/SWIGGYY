import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { runOrderConsolidation } from "@/lib/domain/consolidation-engine";

let hasVerifiedSeed = false;

export async function seedCampusDropDatabase(options?: {
  reset?: boolean;
  demoOnlyReset?: boolean;
}) {
  if (hasVerifiedSeed && !options?.reset && !options?.demoOnlyReset) {
    return;
  }

  if (options?.demoOnlyReset) {
    await prisma.deliveryBatch.deleteMany({ where: { isDemoBatch: true } });
    await prisma.studentOrder.deleteMany({ where: { isDemoOrder: true } });
    hasVerifiedSeed = false;
  }

  if (options?.reset) {
    await prisma.pickupEvent.deleteMany();
    await prisma.deliveryEvent.deleteMany();
    await prisma.deliveryBatchOrder.deleteMany();
    await prisma.deliveryBatch.deleteMany();
    await prisma.deliveryPartner.deleteMany();
    await prisma.buddyPass.deleteMany();
    await prisma.orderItem.deleteMany();
    await prisma.studentOrder.deleteMany();
    await prisma.menuItem.deleteMany();
    await prisma.restaurant.deleteMany();
    await prisma.dropSlot.deleteMany();
    await prisma.monthlySavingsMetric.deleteMany();
    hasVerifiedSeed = false;
  }

  // Non-destructive check for Delivery Partners (Phase 3 addition)
  const partnerCount = await prisma.deliveryPartner.count();
  if (partnerCount === 0) {
    await prisma.deliveryPartner.createMany({
      data: [
        {
          code: "RIDER-01",
          name: "Vikram Kumar",
          phoneMasked: "+91 98••• ••412",
          vehicleNumber: "JH-15-E-4821",
          status: "AVAILABLE",
          rating: 4.8,
          completedBatches: 18,
          isSimulated: true,
        },
        {
          code: "RIDER-02",
          name: "Rajan Verma",
          phoneMasked: "+91 94••• ••819",
          vehicleNumber: "JH-15-B-2209",
          status: "AVAILABLE",
          rating: 4.7,
          completedBatches: 14,
          isSimulated: true,
        },
        {
          code: "RIDER-03",
          name: "Amit Mandal",
          phoneMasked: "+91 91••• ••207",
          vehicleNumber: "JH-15-D-9034",
          status: "AVAILABLE",
          rating: 4.9,
          completedBatches: 21,
          isSimulated: true,
        },
      ],
    });
  }

  const existingItems = await prisma.menuItem.count();
  if (existingItems >= 12 && !options?.reset && !options?.demoOnlyReset) {
    // Ensure demo orders & initial batch exist non-destructively
    const existingBatchCount = await prisma.deliveryBatch.count();
    if (existingBatchCount === 0) {
      await runOrderConsolidation({ maxCapacity: 8, assignRider: true });
    }
    hasVerifiedSeed = true;
    return;
  }

  // If demoOnlyReset ran, ensure base catalog & slots exist without wiping non-demo records
  let eveningDrop = await prisma.dropSlot.findUnique({
    where: { code: "DROP-2100" },
  });

  if (!eveningDrop) {
    eveningDrop = await prisma.dropSlot.create({
      data: {
        code: "DROP-2100",
        label: "9:00 PM Campus Drop",
        subtitle: "Canteen closed 7 PM • BIT Main Gate Drop",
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
          code: "DROP-1930",
          label: "7:30 PM Early Dinner",
          subtitle: "First post-canteen batch • BIT Main Gate",
          cutoffMinutesFromNow: 10,
          etaMinutesFromNow: 18,
          riderDelayMinutes: 0,
          regularDeliveryFee: 49,
          pooledDeliveryFee: 15,
          participantCount: 14,
          maxCapacity: 40,
          status: "OPEN",
          riderName: "Rajan Verma",
          riderVehicle: "JH-15-B-2209",
          riderPhoneMasked: "+91 94••• ••819",
          isSimulated: true,
        },
        {
          code: "DROP-2230",
          label: "10:30 PM Late Night",
          subtitle: "Exam & hostel night-owl batch • Main Gate",
          cutoffMinutesFromNow: 64,
          etaMinutesFromNow: 88,
          riderDelayMinutes: 0,
          regularDeliveryFee: 49,
          pooledDeliveryFee: 22,
          participantCount: 10,
          maxCapacity: 35,
          status: "OPEN",
          riderName: "Amit Mandal",
          riderVehicle: "JH-15-D-9034",
          riderPhoneMasked: "+91 91••• ••207",
          isSimulated: true,
        },
      ],
    });
  } else if (options?.demoOnlyReset) {
    await prisma.dropSlot.update({
      where: { id: eveningDrop.id },
      data: {
        etaMinutesFromNow: 24,
        riderDelayMinutes: 0,
        status: "OPEN",
        participantCount: 18,
      },
    });
  }

  let spiceKitchen = await prisma.restaurant.findUnique({
    where: { slug: "deoghar-spice-kitchen" },
  });
  let baithakBiryani = await prisma.restaurant.findUnique({
    where: { slug: "baithak-biryani-handi" },
  });
  let kulhadSnacks = await prisma.restaurant.findUnique({
    where: { slug: "kulhad-chai-snacks" },
  });
  let dakshinTiffin = await prisma.restaurant.findUnique({
    where: { slug: "dakshin-tiffin-house" },
  });
  let campusBrew = await prisma.restaurant.findUnique({
    where: { slug: "brew-bake-deoghar" },
  });

  if (!spiceKitchen) {
    spiceKitchen = await prisma.restaurant.create({
      data: {
        slug: "deoghar-spice-kitchen",
        name: "Deoghar Spice Kitchen",
        cuisine: "North Indian • Bowls & Thali",
        distanceKm: 5.4,
        prepTimeMins: 16,
        rating: 4.5,
        swiggyPartnerId: "SWG-DGH-1042",
        isSimulated: true,
      },
    });
  }
  if (!baithakBiryani) {
    baithakBiryani = await prisma.restaurant.create({
      data: {
        slug: "baithak-biryani-handi",
        name: "Baithak Biryani & Handi",
        cuisine: "Biryani • Kebabs & Rolls",
        distanceKm: 6.1,
        prepTimeMins: 18,
        rating: 4.6,
        swiggyPartnerId: "SWG-DGH-1088",
        isSimulated: true,
      },
    });
  }
  if (!kulhadSnacks) {
    kulhadSnacks = await prisma.restaurant.create({
      data: {
        slug: "kulhad-chai-snacks",
        name: "Kulhad Chai & Snacks Co.",
        cuisine: "Momos • Street Food • Chai",
        distanceKm: 4.8,
        prepTimeMins: 10,
        rating: 4.4,
        swiggyPartnerId: "SWG-DGH-1103",
        isSimulated: true,
      },
    });
  }
  if (!dakshinTiffin) {
    dakshinTiffin = await prisma.restaurant.create({
      data: {
        slug: "dakshin-tiffin-house",
        name: "Dakshin Tiffin House",
        cuisine: "South Indian • Wok Rice",
        distanceKm: 5.2,
        prepTimeMins: 12,
        rating: 4.7,
        swiggyPartnerId: "SWG-DGH-1129",
        isSimulated: true,
      },
    });
  }
  if (!campusBrew) {
    campusBrew = await prisma.restaurant.create({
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
  }

  if (existingItems < 12) {
    await prisma.menuItem.createMany({
      data: [
        {
          slug: "hyderabadi-chicken-dum-biryani",
          restaurantId: baithakBiryani.id,
          name: "Chicken Biryani",
          description:
            "Long-grain basmati slow-cooked on dum with spiced chicken, caramelized onions & mint raita.",
          category: "Rice",
          isVeg: false,
          regularPrice: 239,
          dropPrice: 179,
          imageUrl: "/images/food/chicken-biryani.jpg",
          prepTimeMins: 18,
          calories: 690,
          isPopular: true,
        },
        {
          slug: "paneer-tikka-masala-bowl",
          restaurantId: spiceKitchen.id,
          name: "Paneer Rice Bowl",
          description:
            "Char-grilled paneer tikka simmered in rich makhani tomato gravy over saffron basmati rice.",
          category: "Paneer",
          isVeg: true,
          regularPrice: 195,
          dropPrice: 145,
          imageUrl: "/images/food/paneer-bowl.jpg",
          prepTimeMins: 16,
          calories: 590,
          isPopular: true,
        },
        {
          slug: "charred-chicken-kathi-roll",
          restaurantId: baithakBiryani.id,
          name: "Chicken Roll",
          description:
            "Smoky tandoori chicken strips, crisp red onions and mint chutney wrapped in flaky paratha.",
          category: "Chicken",
          isVeg: false,
          regularPrice: 175,
          dropPrice: 129,
          imageUrl: "/images/food/paneer-roll.jpg",
          prepTimeMins: 12,
          calories: 490,
          isPopular: true,
        },
        {
          slug: "rajma-chawal-comfort-bowl",
          restaurantId: spiceKitchen.id,
          name: "Rajma Chawal",
          description:
            "Slow-simmered Jammu rajma over fragrant jeera basmati rice with pickled onions.",
          category: "Curry",
          isVeg: true,
          regularPrice: 159,
          dropPrice: 119,
          imageUrl: "/images/food/rajma-chawal.jpg",
          prepTimeMins: 14,
          calories: 520,
          isPopular: true,
        },
        {
          slug: "steamed-chilli-garlic-momos",
          restaurantId: kulhadSnacks.id,
          name: "Momos",
          description:
            "Steamed Tibetan-style dumplings (8 pcs) served with fiery roasted red chilli garlic dip.",
          category: "Snacks",
          isVeg: true,
          regularPrice: 110,
          dropPrice: 75,
          imageUrl: "/images/food/momos.jpg",
          prepTimeMins: 10,
          calories: 360,
          isPopular: true,
        },
        {
          slug: "bit-evening-veg-thali",
          restaurantId: spiceKitchen.id,
          name: "Veg Thali",
          description:
            "Complete hostel dinner platter: dal tadka, paneer sabzi, jeera rice, 2 butter rotis, raita & sweet.",
          category: "Rice",
          isVeg: true,
          regularPrice: 189,
          dropPrice: 139,
          imageUrl: "/images/food/veg-thali.jpg",
          prepTimeMins: 16,
          calories: 720,
          isPopular: true,
        },
        {
          slug: "schezwan-wok-fried-rice",
          restaurantId: dakshinTiffin.id,
          name: "Fried Rice",
          description:
            "High-flame wok-tossed Schezwan fried rice with crisp veggies, spring onions & chili vinegar.",
          category: "Rice",
          isVeg: true,
          regularPrice: 145,
          dropPrice: 99,
          imageUrl: "/images/food/fried-rice.jpg",
          prepTimeMins: 12,
          calories: 480,
          isPopular: true,
        },
        {
          slug: "punjabi-chole-rice-bowl",
          restaurantId: spiceKitchen.id,
          name: "Chole Rice Bowl",
          description:
            "Amritsari spiced chole paired with steamed basmati rice, spiced onions and green chilli.",
          category: "Curry",
          isVeg: true,
          regularPrice: 129,
          dropPrice: 89,
          imageUrl: "/images/food/chole-bowl.jpg",
          prepTimeMins: 12,
          calories: 510,
          isPopular: true,
        },
        {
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
        {
          slug: "crispy-masala-dosa-combo",
          restaurantId: dakshinTiffin.id,
          name: "Crispy Ghee Masala Dosa",
          description:
            "Golden fermented rice crepe filled with tempered aloo masala, coconut chutney & hot sambar.",
          category: "Snacks",
          isVeg: true,
          regularPrice: 129,
          dropPrice: 89,
          imageUrl: "/images/food/masala-dosa.jpg",
          prepTimeMins: 12,
          calories: 440,
          isPopular: false,
        },
        {
          slug: "iced-hazelnut-coffee-brownie",
          restaurantId: campusBrew.id,
          name: "Hazelnut Cold Coffee + Brownie",
          description:
            "Chilled espresso blended with roasted hazelnut cream alongside a warm fudgy brownie.",
          category: "Beverages",
          isVeg: true,
          regularPrice: 145,
          dropPrice: 95,
          imageUrl: "/images/food/coffee-brownie.jpg",
          prepTimeMins: 9,
          calories: 410,
          isPopular: false,
        },
        {
          slug: "butter-chicken-garlic-naan-combo",
          restaurantId: baithakBiryani.id,
          name: "Butter Chicken + 2 Garlic Naan",
          description:
            "Velvety smoked murgh makhani paired with two blistered butter garlic naans & sirka pyaz.",
          category: "Chicken",
          isVeg: false,
          regularPrice: 255,
          dropPrice: 189,
          imageUrl: "/images/food/butter-chicken.jpg",
          prepTimeMins: 18,
          calories: 760,
          isPopular: true,
        },
        {
          slug: "garlic-naan-dal-addon",
          restaurantId: spiceKitchen.id,
          name: "2 Butter Garlic Naan + Dal Add-on",
          description:
            "Upgrade your hostel mess dinner with 2 tandoor garlic naans and smoky dal tadka.",
          category: "Roti",
          isVeg: true,
          regularPrice: 105,
          dropPrice: 74,
          imageUrl: "/images/food/butter-chicken.jpg",
          prepTimeMins: 10,
          calories: 420,
          isPopular: false,
        },
        {
          slug: "student-study-brownie-duo",
          restaurantId: campusBrew.id,
          name: "Midnight Study Brownie Duo",
          description:
            "Two warm dark-chocolate walnut brownies baked fresh for late-evening hostel study sessions.",
          category: "Desserts",
          isVeg: true,
          regularPrice: 115,
          dropPrice: 79,
          imageUrl: "/images/food/coffee-brownie.jpg",
          prepTimeMins: 8,
          calories: 460,
          isPopular: false,
        },
      ],
    });
  }

  const paneerBowl = await prisma.menuItem.findUniqueOrThrow({
    where: { slug: "paneer-tikka-masala-bowl" },
  });
  const rajmaBowl = await prisma.menuItem.findUniqueOrThrow({
    where: { slug: "rajma-chawal-comfort-bowl" },
  });
  const vegThali = await prisma.menuItem.findUniqueOrThrow({
    where: { slug: "bit-evening-veg-thali" },
  });
  const choleBowl = await prisma.menuItem.findUniqueOrThrow({
    where: { slug: "punjabi-chole-rice-bowl" },
  });
  const chickenBiryani = await prisma.menuItem.findUniqueOrThrow({
    where: { slug: "hyderabadi-chicken-dum-biryani" },
  });
  const masalaDosa = await prisma.menuItem.findUniqueOrThrow({
    where: { slug: "crispy-masala-dosa-combo" },
  });

  // Deterministic Demo Orders (2 Spice Kitchen + 1 Biryani so consolidation shows multi-order batching)
  const existingDemo = await prisma.studentOrder.findUnique({
    where: { orderCode: "CD-7420" },
  });

  if (!existingDemo) {
    const activeOrder = await prisma.studentOrder.create({
      data: {
        orderCode: "CD-7420",
        studentName: "Aarav Sharma",
        studentRollNo: "BTECH/60042/23",
        hostelName: "Hostel 1 (Boys)",
        campusId: "BIT-DEOGHAR",
        pickupLocation: "BIT Main Gate Pickup Hub",
        primaryRestaurantId: spiceKitchen.id,
        dropSlotId: eveningDrop.id,
        itemsTotal: 264,
        regularTotal: 354,
        regularDelivery: 49,
        pooledDelivery: 12,
        packagingFee: 5,
        finalPayable: 281,
        totalSavings: 127,
        pickupMode: "SELF",
        status: "CONSOLIDATED",
        readinessStatus: "PREPARING",
        walkingMins: 9,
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
              menuItemId: rajmaBowl.id,
              quantity: 1,
              unitPrice: rajmaBowl.dropPrice,
              regularPrice: rajmaBowl.regularPrice,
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
      color: { dark: "#231937", light: "#FFF5DE" },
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

    // Additional demo student orders in same Spice Kitchen batch for realistic manifest
    await prisma.studentOrder.create({
      data: {
        orderCode: "CD-7421",
        studentName: "Meera Nair",
        studentRollNo: "BTECH/60014/23",
        hostelName: "Girls Hostel",
        campusId: "BIT-DEOGHAR",
        pickupLocation: "BIT Main Gate Pickup Hub",
        primaryRestaurantId: spiceKitchen.id,
        dropSlotId: eveningDrop.id,
        itemsTotal: 139,
        regularTotal: 189,
        regularDelivery: 49,
        pooledDelivery: 12,
        packagingFee: 5,
        finalPayable: 156,
        totalSavings: 87,
        pickupMode: "SELF",
        status: "CONSOLIDATED",
        readinessStatus: "WALKING",
        walkingMins: 8,
        walkDistanceM: 650,
        walkStartedAt: new Date(),
        paymentSimulated: true,
        isDemoOrder: true,
        items: {
          create: [
            {
              menuItemId: vegThali.id,
              quantity: 1,
              unitPrice: vegThali.dropPrice,
              regularPrice: vegThali.regularPrice,
            },
          ],
        },
      },
    });

    const buddyDemoOrder = await prisma.studentOrder.create({
      data: {
        orderCode: "CD-7422",
        studentName: "Ishaan Gupta",
        studentRollNo: "BTECH/60033/23",
        hostelName: "Hostel 2 (Boys)",
        campusId: "BIT-DEOGHAR",
        pickupLocation: "BIT Main Gate Pickup Hub",
        primaryRestaurantId: spiceKitchen.id,
        dropSlotId: eveningDrop.id,
        itemsTotal: 89,
        regularTotal: 129,
        regularDelivery: 49,
        pooledDelivery: 12,
        packagingFee: 5,
        finalPayable: 106,
        totalSavings: 77,
        pickupMode: "BUDDY",
        status: "CONSOLIDATED",
        readinessStatus: "BUDDY_COLLECTING",
        walkingMins: 9,
        walkDistanceM: 650,
        paymentSimulated: true,
        isDemoOrder: true,
        items: {
          create: [
            {
              menuItemId: choleBowl.id,
              quantity: 1,
              unitPrice: choleBowl.dropPrice,
              regularPrice: choleBowl.regularPrice,
            },
          ],
        },
      },
    });

    const qr7422 = await QRCode.toDataURL(
      JSON.stringify({
        app: "CampusDrop",
        orderCode: "CD-7422",
        token: "CD-PASS-7422",
        simulated: true,
      }),
      { width: 300, margin: 2, color: { dark: "#231937", light: "#FFF5DE" } }
    );

    await prisma.buddyPass.create({
      data: {
        token: "CD-PASS-7422",
        orderId: buddyDemoOrder.id,
        buddyName: "Kabir Das",
        buddyRollNo: "BTECH/60008/22",
        buddyHostel: "Hostel 2 (Boys)",
        qrDataUrl: qr7422,
        status: "ACTIVE",
        expiresAt: new Date(Date.now() + 3 * 60 * 60 * 1000),
      },
    });

    // Historical collected order
    await prisma.studentOrder.create({
      data: {
        orderCode: "CD-7108",
        studentName: "Aarav Sharma",
        studentRollNo: "BTECH/60042/23",
        hostelName: "Hostel 1 (Boys)",
        campusId: "BIT-DEOGHAR",
        pickupLocation: "BIT Main Gate Pickup Hub",
        primaryRestaurantId: baithakBiryani.id,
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
        readinessStatus: "COLLECTED",
        walkingMins: 9,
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
  }

  const metricCount = await prisma.monthlySavingsMetric.count();
  if (metricCount === 0) {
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

  // Run initial batch consolidation on unassigned compatible demo orders
  await runOrderConsolidation({ maxCapacity: 8, assignRider: true });
  hasVerifiedSeed = true;
}
