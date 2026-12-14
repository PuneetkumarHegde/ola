// Ride history data extracted from the provided Ola PDF receipts.
// Note: Only 2 PDF receipts were attached in the request; the 3rd ride can be appended here once provided.

window.OLA_USER = {
  name: "Puneetkumar Hegde",
  initials: "PH",
  phone: "+91 98450 •••••",
  email: "puneetkumar.hegde@example.com",
  city: "Bengaluru",
  olaMoneyBalance: 450.0,
  rating: 4.92
};

window.INITIAL_RIDES = [
  {
    id: "OLA-2026-1124-5861",
    date: "24 Nov 2026",
    sortTimestamp: "2026-11-24T03:52:00",
    gstNo: "29AAJCA1389G1ZF",
    passengerName: "Puneetkumar Hegde",
    tripTotalFare: 1863.0,
    tripCharges: 1638.0,
    subTotal: 1638.0,
    tollConvenienceFee: 225.0,
    airportPickupCharges: 0.0,
    paymentMethod: "Cash",
    gstIncluded: 88.71,
    driverName: "Rajesh G",
    driverRating: 4.9,
    licensePlate: "KA51AB5861",
    vehicleModel: "MS Desire",
    category: "Prime Sedan",
    rideType: "Outstation",
    distanceKm: 68,
    pickupTime: "3:52",
    pickupAddress: "Kempegowda Bus stand T2 , Majestic , Bengaluru",
    dropoffTime: "5:11",
    dropoffAddress: "Tumkur KSRCT Bus Stand",
    status: "Completed",
    city: "Bengaluru"
  },
  {
    id: "OLA-2026-1123-2348",
    date: "23 Nov 2026",
    sortTimestamp: "2026-11-23T03:45:00",
    gstNo: "09AAJCA1389G1ZH",
    passengerName: "Puneetkumar Hegde",
    tripTotalFare: 606.0,
    tripCharges: 581.0,
    subTotal: 581.0,
    tollConvenienceFee: 25.0,
    airportPickupCharges: 0.0,
    paymentMethod: "Cash",
    gstIncluded: 28.86,
    driverName: "Upendra Singh",
    driverRating: 4.8,
    licensePlate: "UP85CT2348",
    vehicleModel: "BAJAJ RE",
    category: "Auto",
    rideType: "Daily",
    distanceKm: 21,
    pickupTime: "3:45",
    pickupAddress: "Gate 1 ,GLA University , Mathura - Delhi Road , Chaumuha .",
    dropoffTime: "4:20",
    dropoffAddress: "Exit 1, Mathura Junction",
    status: "Completed",
    city: "Mathura"
  }
];

window.OLA_CATEGORIES = [
  {
    id: "auto",
    name: "Auto",
    tagline: "Get an auto at your doorstep",
    baseFare: 30,
    perKm: 18,
    etaMin: 3,
    seats: "3",
    vehicleSample: "BAJAJ RE",
    badge: "Quickest"
  },
  {
    id: "mini",
    name: "Mini",
    tagline: "Comfy hatchbacks at pocket-friendly fares",
    baseFare: 45,
    perKm: 16,
    etaMin: 4,
    seats: "4",
    vehicleSample: "Maruti WagonR",
    badge: "Value"
  },
  {
    id: "prime-sedan",
    name: "Prime Sedan",
    tagline: "Sedans with free Wi-Fi and top drivers",
    baseFare: 65,
    perKm: 22,
    etaMin: 5,
    seats: "4",
    vehicleSample: "MS Desire",
    badge: "Popular"
  },
  {
    id: "prime-suv",
    name: "Prime SUV",
    tagline: "SUVs with extra legroom for group rides",
    baseFare: 95,
    perKm: 28,
    etaMin: 7,
    seats: "6",
    vehicleSample: "Maruti Ertiga",
    badge: "Spacious"
  },
  {
    id: "bike",
    name: "Bike",
    tagline: "Beat traffic on two wheels",
    baseFare: 20,
    perKm: 10,
    etaMin: 2,
    seats: "1",
    vehicleSample: "Ola Bike",
    badge: "Fast"
  }
];
