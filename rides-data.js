// Ride history, fleet, place directory, rental packages, and driver pool.
// Note: Only 2 PDF receipts were attached so far; the 3rd ride can be appended here once provided.

window.OLA_USER = {
  name: "Puneetkumar Hegde",
  initials: "PH",
  phone: "+91 98450 •••••",
  email: "puneetkumar.hegde@example.com",
  city: "Bengaluru",
  olaMoneyBalance: 450.0,
  olaPostpaidLimit: 2500.0,
  rating: 4.92,
  memberSince: "2023"
};

window.INITIAL_RIDES = [
  {
    id: "OLA-2026-1124-5861",
    crn: "CRN8492015861",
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
    driverTrips: "3,420+ rides",
    licensePlate: "KA51AB5861",
    vehicleModel: "MS Desire",
    category: "Prime Sedan",
    rideType: "Outstation",
    distanceKm: 68,
    durationLabel: "1 hr 19 min",
    pickupTime: "3:52",
    pickupAddress: "Kempegowda Bus stand T2 , Majestic , Bengaluru",
    dropoffTime: "5:11",
    dropoffAddress: "Tumkur KSRCT Bus Stand",
    status: "Completed",
    city: "Bengaluru"
  },
  {
    id: "OLA-2026-1123-2348",
    crn: "CRN7319402348",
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
    driverTrips: "1,890+ rides",
    licensePlate: "UP85CT2348",
    vehicleModel: "BAJAJ RE",
    category: "Auto",
    rideType: "Daily",
    distanceKm: 21,
    durationLabel: "35 min",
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
    features: "Zero surge · Doorstep pickup",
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
    features: "AC · Compact · Value rides",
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
    features: "AC · Extra boot space · Top rated",
    baseFare: 65,
    perKm: 22,
    etaMin: 5,
    seats: "4",
    vehicleSample: "MS Desire",
    badge: "Popular"
  },
  {
    id: "prime-plus",
    name: "Prime Plus",
    tagline: "Zero cancellations, hand-picked drivers",
    features: "Priority pickup · Premium comfort",
    baseFare: 85,
    perKm: 25,
    etaMin: 4,
    seats: "4",
    vehicleSample: "Honda City",
    badge: "Top Rated"
  },
  {
    id: "prime-suv",
    name: "Prime SUV",
    tagline: "SUVs with extra legroom for group rides",
    features: "AC · 6 Seater · Outstation ready",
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
    features: "Helmet included · Fastest ETA",
    baseFare: 20,
    perKm: 10,
    etaMin: 2,
    seats: "1",
    vehicleSample: "Ola Bike",
    badge: "Fast"
  }
];

window.OLA_RENTAL_PACKAGES = [
  { id: "1hr-10km", label: "1 hr · 10 km", hours: 1, km: 10, multiplier: 1.0 },
  { id: "2hr-20km", label: "2 hr · 20 km", hours: 2, km: 20, multiplier: 1.85 },
  { id: "4hr-40km", label: "4 hr · 40 km", hours: 4, km: 40, multiplier: 3.4 },
  { id: "8hr-80km", label: "8 hr · 80 km", hours: 8, km: 80, multiplier: 6.2 }
];

window.OLA_PLACES = [
  { name: "Kempegowda Bus stand T2 , Majestic , Bengaluru", city: "Bengaluru", tag: "Bus Hub", lat: 12.977, lng: 77.572 },
  { name: "Tumkur KSRCT Bus Stand", city: "Bengaluru", tag: "Outstation", lat: 13.340, lng: 77.101 },
  { name: "Kempegowda International Airport (BLR)", city: "Bengaluru", tag: "Airport", lat: 13.198, lng: 77.706, isAirport: true },
  { name: "100 Feet Road, Indiranagar, Bengaluru", city: "Bengaluru", tag: "Popular", lat: 12.978, lng: 77.640 },
  { name: "Koramangala 4th Block, Bengaluru", city: "Bengaluru", tag: "Tech Hub", lat: 12.934, lng: 77.624 },
  { name: "Whitefield ITPL Main Gate, Bengaluru", city: "Bengaluru", tag: "IT Park", lat: 12.985, lng: 77.736 },
  { name: "Electronic City Phase 1, Bengaluru", city: "Bengaluru", tag: "IT Park", lat: 12.845, lng: 77.660 },
  { name: "Gate 1 ,GLA University , Mathura - Delhi Road , Chaumuha .", city: "Mathura", tag: "Campus", lat: 27.605, lng: 77.593 },
  { name: "Exit 1, Mathura Junction", city: "Mathura", tag: "Railway", lat: 27.476, lng: 77.673 },
  { name: "Prem Mandir, Vrindavan, Mathura", city: "Mathura", tag: "Landmark", lat: 27.572, lng: 77.672 },
  { name: "Connaught Place, New Delhi", city: "Delhi NCR", tag: "Central", lat: 28.631, lng: 77.216 },
  { name: "IGI Airport Terminal 3, New Delhi", city: "Delhi NCR", tag: "Airport", lat: 28.556, lng: 77.099, isAirport: true }
];

window.OLA_DRIVERS = {
  auto: [
    { name: "Upendra Singh", plate: "UP85CT2348", vehicle: "BAJAJ RE", rating: 4.8, trips: "1,890+" },
    { name: "Ramesh Babu", plate: "KA01AD7824", vehicle: "BAJAJ RE", rating: 4.9, trips: "2,410+" }
  ],
  mini: [
    { name: "Suresh Yadav", plate: "KA05AF9182", vehicle: "Maruti WagonR", rating: 4.8, trips: "1,620+" },
    { name: "Karthik N", plate: "KA02MG4190", vehicle: "Tata Tiago", rating: 4.9, trips: "2,050+" }
  ],
  "prime-sedan": [
    { name: "Rajesh G", plate: "KA51AB5861", vehicle: "MS Desire", rating: 4.9, trips: "3,420+" },
    { name: "Manjunath K", plate: "KA03MN4412", vehicle: "MS Desire", rating: 4.9, trips: "2,740+" }
  ],
  "prime-plus": [
    { name: "Prakash Rao", plate: "KA04PP8821", vehicle: "Honda City", rating: 4.96, trips: "4,110+" }
  ],
  "prime-suv": [
    { name: "Harish Gowda", plate: "KA41SV6309", vehicle: "Maruti Ertiga", rating: 4.88, trips: "2,980+" }
  ],
  bike: [
    { name: "Arjun Verma", plate: "KA01BK5120", vehicle: "Ola Bike", rating: 4.85, trips: "1,340+" }
  ]
};

window.INITIAL_WALLET_TXNS = [
  { id: "TXN-101", title: "Ola Money Top-up via UPI", date: "20 Nov 2026", amount: "+₹500.00", type: "credit" },
  { id: "TXN-102", title: "Ola Auto · Indiranagar", date: "18 Nov 2026", amount: "-₹50.00", type: "debit" }
];
