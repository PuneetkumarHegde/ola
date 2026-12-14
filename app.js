(function () {
  const STORAGE_KEY = "ola_frontend_rides_v1";
  const SCHEDULED_KEY = "ola_frontend_scheduled_v1";
  const WALLET_KEY = "ola_frontend_wallet_v1";

  const ROUTE_PRESETS = {
    blr: {
      pickup: "Kempegowda Bus stand T2 , Majestic , Bengaluru",
      drop: "Tumkur KSRCT Bus Stand",
      distanceKm: 68,
      durationText: "~1h 19m",
      tab: "Outstation"
    },
    mathura: {
      pickup: "Gate 1 ,GLA University , Mathura - Delhi Road , Chaumuha .",
      drop: "Exit 1, Mathura Junction",
      distanceKm: 21,
      durationText: "~35m",
      tab: "Daily"
    },
    airport: {
      pickup: "100 Feet Road, Indiranagar, Bengaluru",
      drop: "Kempegowda International Airport (BLR)",
      distanceKm: 38,
      durationText: "~55m",
      tab: "Daily"
    }
  };

  const SUPPORT_REPLIES = {
    "GST Invoice & Receipt":
      "All completed rides include an itemized GST receipt. Open 'My Rides' and click 'View Receipt' on any trip, then use 'Print / Save PDF' to save it.",
    "Fare & Toll Review":
      "Toll Convenience Fees and Airport Pick up Charges are shown separately on every receipt. If a toll was double-charged, our billing team resolves it within 24 hours.",
    "Lost Item Assistance":
      "Open 'My Rides' to view your driver's name and vehicle license plate (e.g., KA51AB5861 or UP85CT2348). Support can bridge a masked call to your driver.",
    "Safety & SOS":
      "Ola's 24×7 Safety Response Team monitors active trips in real time. During an active booking, share your 4-digit Start OTP only after verifying the license plate."
  };

  let searchTimerId = null;
  let tripProgressTimerId = null;

  let state = {
    activeView: "home",
    bookingTab: "Daily",
    selectedCategoryId: "prime-sedan",
    selectedRentalId: "2hr-20km",
    outstationTripType: "oneway",
    distanceKm: 68,
    durationText: "~1h 19m",
    promoDiscount: 0,
    promoCodeApplied: "",
    activeFilter: "all",
    searchQuery: "",
    city: window.OLA_USER.city,
    rides: loadJson(STORAGE_KEY, () => [...window.INITIAL_RIDES]),
    scheduledRides: loadJson(SCHEDULED_KEY, () => []),
    wallet: loadWallet(),
    pendingBooking: null
  };

  function loadJson(key, fallbackFn) {
    try {
      const saved = localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {
      // ignore storage errors
    }
    return fallbackFn();
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // ignore storage errors
    }
  }

  function loadWallet() {
    try {
      const saved = localStorage.getItem(WALLET_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed.balance === "number") return parsed;
      }
    } catch (_) {
      // ignore storage errors
    }
    return {
      balance: window.OLA_USER.olaMoneyBalance,
      txns: [...window.INITIAL_WALLET_TXNS]
    };
  }

  function saveWallet() {
    saveJson(WALLET_KEY, state.wallet);
  }

  const els = {
    homeView: document.getElementById("homeView"),
    ridesView: document.getElementById("ridesView"),
    citySelector: document.getElementById("citySelector"),
    dropdownCityLabel: document.getElementById("dropdownCityLabel"),
    navLinks: document.querySelectorAll("[data-nav]"),
    navRidesCount: document.getElementById("navRidesCount"),
    mobileRidesCount: document.getElementById("mobileRidesCount"),
    heroRidesCount: document.getElementById("heroRidesCount"),
    headerWalletBalance: document.getElementById("headerWalletBalance"),
    sectionWalletBalance: document.getElementById("sectionWalletBalance"),
    modalWalletBalance: document.getElementById("modalWalletBalance"),
    openWalletFromMenuBtn: document.getElementById("openWalletFromMenuBtn"),
    olaMoneyBtn: document.getElementById("olaMoneyBtn"),
    openWalletBtn: document.getElementById("openWalletBtn"),
    quickAdd500Btn: document.getElementById("quickAdd500Btn"),
    walletModal: document.getElementById("walletModal"),
    closeWalletBtn: document.getElementById("closeWalletBtn"),
    walletTxnsList: document.getElementById("walletTxnsList"),
    supportModal: document.getElementById("supportModal"),
    openSupportBtn: document.getElementById("openSupportBtn"),
    openSupportFromMenuBtn: document.getElementById("openSupportFromMenuBtn"),
    closeSupportBtn: document.getElementById("closeSupportBtn"),
    supportResponseBox: document.getElementById("supportResponseBox"),
    userMenuBtn: document.getElementById("userMenuBtn"),
    userDropdown: document.getElementById("userDropdown"),
    resetDemoBtn: document.getElementById("resetDemoBtn"),
    mobileMenuBtn: document.getElementById("mobileMenuBtn"),
    mobileDrawer: document.getElementById("mobileDrawer"),
    bookingTabs: document.querySelectorAll(".booking-tab"),
    pickupInput: document.getElementById("pickupInput"),
    dropInput: document.getElementById("dropInput"),
    locateMeBtn: document.getElementById("locateMeBtn"),
    pickupSuggestions: document.getElementById("pickupSuggestions"),
    dropSuggestions: document.getElementById("dropSuggestions"),
    rentalPackageBar: document.getElementById("rentalPackageBar"),
    rentalPkgPills: document.getElementById("rentalPkgPills"),
    outstationTypeBar: document.getElementById("outstationTypeBar"),
    swapRouteBtn: document.getElementById("swapRouteBtn"),
    presetChips: document.querySelectorAll(".preset-chip"),
    whenSelect: document.getElementById("whenSelect"),
    schedulePickerRow: document.getElementById("schedulePickerRow"),
    scheduleDateInput: document.getElementById("scheduleDateInput"),
    scheduleTimeInput: document.getElementById("scheduleTimeInput"),
    paySelect: document.getElementById("paySelect"),
    promoInput: document.getElementById("promoInput"),
    applyPromoBtn: document.getElementById("applyPromoBtn"),
    promoFeedback: document.getElementById("promoFeedback"),
    cabCategoryList: document.getElementById("cabCategoryList"),
    fleetCatalogGrid: document.getElementById("fleetCatalogGrid"),
    selectedCabName: document.getElementById("selectedCabName"),
    selectedCabFare: document.getElementById("selectedCabFare"),
    fareEstimateBreakdown: document.getElementById("fareEstimateBreakdown"),
    bookRideBtn: document.getElementById("bookRideBtn"),
    mapRouteTitle: document.getElementById("mapRouteTitle"),
    mapDistanceText: document.getElementById("mapDistanceText"),
    mapDurationText: document.getElementById("mapDurationText"),
    mapPickupShort: document.getElementById("mapPickupShort"),
    mapDropShort: document.getElementById("mapDropShort"),
    liveMapCab: document.getElementById("liveMapCab"),
    liveTripBanner: document.getElementById("liveTripBanner"),
    stageSearching: document.getElementById("stageSearching"),
    searchingSubtext: document.getElementById("searchingSubtext"),
    cancelSearchBtn: document.getElementById("cancelSearchBtn"),
    stageActive: document.getElementById("stageActive"),
    otpBadgeWrap: document.getElementById("otpBadgeWrap"),
    tripOtp: document.getElementById("tripOtp"),
    stageStatusPill: document.getElementById("stageStatusPill"),
    liveTripStatus: document.getElementById("liveTripStatus"),
    liveTripDriverInfo: document.getElementById("liveTripDriverInfo"),
    callDriverBtn: document.getElementById("callDriverBtn"),
    shareTripBtn: document.getElementById("shareTripBtn"),
    sosBtn: document.getElementById("sosBtn"),
    tripProgressFill: document.getElementById("tripProgressFill"),
    tripProgressLabel: document.getElementById("tripProgressLabel"),
    tripLiveFare: document.getElementById("tripLiveFare"),
    otpVerifyGroup: document.getElementById("otpVerifyGroup"),
    otpVerifyInput: document.getElementById("otpVerifyInput"),
    verifyOtpBtn: document.getElementById("verifyOtpBtn"),
    cancelTripBtn: document.getElementById("cancelTripBtn"),
    completeTripBtn: document.getElementById("completeTripBtn"),
    bookingToast: document.getElementById("bookingToast"),
    openLatestReceiptBtn: document.getElementById("openLatestReceiptBtn"),
    heroLastReceiptBtn: document.getElementById("heroLastReceiptBtn"),
    summaryTotalRides: document.getElementById("summaryTotalRides"),
    summaryTotalKm: document.getElementById("summaryTotalKm"),
    summaryTotalSpent: document.getElementById("summaryTotalSpent"),
    filterPills: document.querySelectorAll(".filter-pill"),
    rideSearchInput: document.getElementById("rideSearchInput"),
    scheduledRidesWrap: document.getElementById("scheduledRidesWrap"),
    scheduledRidesList: document.getElementById("scheduledRidesList"),
    ridesList: document.getElementById("ridesList"),
    thirdRideNotice: document.getElementById("thirdRideNotice"),
    closeNoticeBtn: document.getElementById("closeNoticeBtn"),
    receiptModal: document.getElementById("receiptModal"),
    closeReceiptBtn: document.getElementById("closeReceiptBtn"),
    printReceiptBtn: document.getElementById("printReceiptBtn")
  };

  function formatMoney(num) {
    return "₹" + Number(num).toFixed(2);
  }

  function formatMoneyCompact(num) {
    return "₹" + Math.round(Number(num));
  }

  function shortLabel(text, maxLen = 28) {
    if (!text) return "Select location";
    const clean = text.trim();
    return clean.length > maxLen ? clean.slice(0, maxLen) + "..." : clean;
  }

  function haversineKm(a, b) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(b.lat - a.lat);
    const dLon = toRad(b.lng - a.lng);
    const x =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
    return Math.max(3, Math.round(2 * R * Math.asin(Math.sqrt(x)) * 1.18));
  }

  function recalculateRouteMetrics() {
    const pText = els.pickupInput.value.trim().toLowerCase();
    const dText = els.dropInput.value.trim().toLowerCase();

    if (state.bookingTab === "Rental") {
      const pkg = window.OLA_RENTAL_PACKAGES.find((p) => p.id === state.selectedRentalId) || window.OLA_RENTAL_PACKAGES[1];
      state.distanceKm = pkg.km;
      state.durationText = `${pkg.hours} hr package`;
      return;
    }

    const pPlace = window.OLA_PLACES.find((pl) => pl.name.toLowerCase() === pText);
    const dPlace = window.OLA_PLACES.find((pl) => pl.name.toLowerCase() === dText);

    let baseKm = state.distanceKm;
    if (pPlace && dPlace && pPlace !== dPlace) {
      baseKm = haversineKm(pPlace, dPlace);
    } else if (pText.includes("majestic") && dText.includes("tumkur")) {
      baseKm = 68;
    } else if (pText.includes("gla") && dText.includes("mathura")) {
      baseKm = 21;
    } else if (pText && dText) {
      baseKm = Math.max(6, Math.min(48, Math.round((pText.length + dText.length) / 2)));
    }

    if (state.bookingTab === "Outstation" && state.outstationTripType === "roundtrip") {
      baseKm = baseKm * 2;
    }

    state.distanceKm = baseKm;
    const mins = Math.max(12, Math.round(baseKm * 1.25));
    state.durationText = mins >= 60 ? `~${Math.floor(mins / 60)}h ${mins % 60}m` : `~${mins}m`;
  }

  function isAirportPickup(pickupText) {
    const low = (pickupText || "").toLowerCase();
    return low.includes("airport") || low.includes("(blr)") || low.includes("terminal 3");
  }

  function computeFareDetails(cat) {
    let tripCharges = 0;
    if (state.bookingTab === "Rental") {
      const pkg = window.OLA_RENTAL_PACKAGES.find((p) => p.id === state.selectedRentalId) || window.OLA_RENTAL_PACKAGES[1];
      tripCharges = Math.round((cat.baseFare * 4 + cat.perKm * 8) * pkg.multiplier);
    } else {
      tripCharges = Math.round(cat.baseFare + state.distanceKm * cat.perKm);
    }
    tripCharges = Math.max(cat.baseFare, tripCharges - state.promoDiscount);
    const tollFee = state.distanceKm > 30 ? (state.distanceKm >= 60 ? 225 : 60) : 0;
    const airportFee = isAirportPickup(els.pickupInput.value) ? 120 : 0;
    const totalFare = tripCharges + tollFee + airportFee;
    return { tripCharges, tollFee, airportFee, totalFare };
  }

  function getCategoryEmoji(id) {
    const map = {
      auto: "🛺",
      mini: "🚗",
      "prime-sedan": "🚘",
      "prime-plus": "✨",
      "prime-suv": "🚙",
      bike: "🛵"
    };
    return map[id] || "🚕";
  }

  function updateRideCounts() {
    const count = state.rides.length;
    els.navRidesCount.textContent = count;
    els.mobileRidesCount.textContent = count;
    els.heroRidesCount.textContent = count;
  }

  function updateWalletUI() {
    const balStr = formatMoney(state.wallet.balance);
    const balCompact = formatMoneyCompact(state.wallet.balance);
    els.headerWalletBalance.textContent = balCompact;
    els.sectionWalletBalance.textContent = balStr;
    els.modalWalletBalance.textContent = balStr;
    els.openWalletFromMenuBtn.textContent = `Ola Money Wallet (${balCompact})`;

    els.walletTxnsList.innerHTML = "";
    state.wallet.txns.slice(0, 6).forEach((t) => {
      const row = document.createElement("div");
      row.className = "wallet-txn-row";
      row.innerHTML = `
        <div>
          <strong>${t.title}</strong>
          <small>${t.date}</small>
        </div>
        <strong class="${t.type}">${t.amount}</strong>
      `;
      els.walletTxnsList.appendChild(row);
    });
  }

  function topUpWallet(amount) {
    state.wallet.balance += amount;
    state.wallet.txns.unshift({
      id: "TXN-" + Date.now(),
      title: "Ola Money Instant Top-up",
      date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      amount: `+₹${amount.toFixed(2)}`,
      type: "credit"
    });
    saveWallet();
    updateWalletUI();
  }

  function showBookingToast(msg) {
    els.bookingToast.textContent = msg;
    els.bookingToast.hidden = false;
    setTimeout(() => {
      els.bookingToast.hidden = true;
    }, 3500);
  }

  function setMapCabProgress(t) {
    // Cubic Bezier interpolation matching #activeRoutePath: M 105 245 C 185 215, 240 140, 415 95
    const p0 = { x: 105, y: 245 };
    const p1 = { x: 185, y: 215 };
    const p2 = { x: 240, y: 140 };
    const p3 = { x: 415, y: 95 };
    const u = 1 - t;
    const x = u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x;
    const y = u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y;
    els.liveMapCab.setAttribute("transform", `translate(${x.toFixed(1)}, ${y.toFixed(1)})`);
    els.liveMapCab.style.display = "block";
  }

  function clearBookingTimers() {
    if (searchTimerId) {
      clearTimeout(searchTimerId);
      searchTimerId = null;
    }
    if (tripProgressTimerId) {
      clearInterval(tripProgressTimerId);
      tripProgressTimerId = null;
    }
  }

  function switchView(target) {
    if (target === "rides") {
      state.activeView = "rides";
      els.homeView.hidden = true;
      els.ridesView.hidden = false;
      window.location.hash = "#rides";
      renderRidesHistory();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      state.activeView = "home";
      els.homeView.hidden = false;
      els.ridesView.hidden = true;
      const sectionMap = {
        fleet: "fleet",
        electric: "ola-electric",
        money: "ola-money",
        support: "support"
      };
      if (sectionMap[target]) {
        const sec = document.getElementById(sectionMap[target]);
        if (sec) sec.scrollIntoView({ behavior: "smooth" });
      } else {
        window.location.hash = "#home";
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }

    document.querySelectorAll(".main-nav .nav-link").forEach((link) => {
      const navTarget = link.getAttribute("data-nav");
      const isActive =
        (state.activeView === "rides" && navTarget === "rides") ||
        (state.activeView === "home" && navTarget === (target === "home" ? "home" : target));
      link.classList.toggle("active", isActive);
    });

    els.mobileDrawer.hidden = true;
    els.userDropdown.hidden = true;
  }

  function updateMapPreview() {
    const pickup = els.pickupInput.value.trim();
    const drop = els.dropInput.value.trim();
    els.mapPickupShort.textContent = shortLabel(pickup, 26);
    els.mapDropShort.textContent = shortLabel(drop, 26);
    els.mapRouteTitle.textContent = `${shortLabel(pickup.split(",")[0], 18)} → ${shortLabel(drop.split(",")[0], 18)}`;
    els.mapDistanceText.textContent = `${state.distanceKm} km`;
    els.mapDurationText.textContent = state.durationText;
  }

  function renderContextualModeBars() {
    els.rentalPackageBar.hidden = state.bookingTab !== "Rental";
    els.outstationTypeBar.hidden = state.bookingTab !== "Outstation";

    if (state.bookingTab === "Rental") {
      els.rentalPkgPills.innerHTML = "";
      window.OLA_RENTAL_PACKAGES.forEach((pkg) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "ctx-pill" + (pkg.id === state.selectedRentalId ? " active" : "");
        b.textContent = pkg.label;
        b.addEventListener("click", () => {
          state.selectedRentalId = pkg.id;
          recalculateRouteMetrics();
          updateMapPreview();
          renderContextualModeBars();
          renderCabCategories();
        });
        els.rentalPkgPills.appendChild(b);
      });
    }
  }

  function renderCabCategories() {
    els.cabCategoryList.innerHTML = "";
    window.OLA_CATEGORIES.forEach((cat) => {
      const fareInfo = computeFareDetails(cat);
      const isSelected = cat.id === state.selectedCategoryId;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cab-option" + (isSelected ? " selected" : "");
      btn.innerHTML = `
        <div class="cab-left">
          <div class="cab-icon-box">${getCategoryEmoji(cat.id)}</div>
          <div>
            <div class="cab-title-row">
              <strong>${cat.name}</strong>
              <span class="cab-badge">${cat.badge}</span>
            </div>
            <div class="cab-sub">${cat.etaMin} min · ${cat.seats} seats · ${cat.features}</div>
          </div>
        </div>
        <div class="cab-price">
          <strong>${formatMoneyCompact(fareInfo.totalFare)}</strong>
          <span>${state.bookingTab}</span>
        </div>
      `;
      btn.addEventListener("click", () => {
        state.selectedCategoryId = cat.id;
        renderCabCategories();
      });
      els.cabCategoryList.appendChild(btn);

      if (isSelected) {
        const isScheduled = els.whenSelect.value === "Later";
        els.selectedCabName.textContent = isScheduled ? `Schedule ${cat.name}` : cat.name;
        els.selectedCabFare.textContent = formatMoneyCompact(fareInfo.totalFare);
        const parts = [`Trip ${formatMoneyCompact(fareInfo.tripCharges)}`];
        if (fareInfo.tollFee > 0) parts.push(`Toll ${formatMoneyCompact(fareInfo.tollFee)}`);
        if (fareInfo.airportFee > 0) parts.push(`Airport ${formatMoneyCompact(fareInfo.airportFee)}`);
        if (state.promoDiscount > 0) parts.push(`${state.promoCodeApplied} (-₹${state.promoDiscount})`);
        els.fareEstimateBreakdown.textContent = `${parts.join(" + ")} · Incl. 5% GST`;
      }
    });
  }

  function renderFleetCatalog() {
    if (!els.fleetCatalogGrid) return;
    els.fleetCatalogGrid.innerHTML = "";
    window.OLA_CATEGORIES.forEach((cat) => {
      const card = document.createElement("article");
      card.className = "fleet-catalog-card";
      card.innerHTML = `
        <div class="fc-top">
          <div class="fc-title">
            <div class="fc-emoji">${getCategoryEmoji(cat.id)}</div>
            <div>
              <strong>Ola ${cat.name}</strong>
              <span>${cat.vehicleSample} · ${cat.seats} seats</span>
            </div>
          </div>
          <span class="fc-rate">₹${cat.perKm}/km</span>
        </div>
        <p class="fc-desc">${cat.tagline}. ${cat.features}.</p>
        <div class="fc-bottom">
          <span>Base ₹${cat.baseFare} · ~${cat.etaMin} min ETA</span>
          <button type="button" class="fc-book-btn" data-select-cat="${cat.id}">Book ${cat.name}</button>
        </div>
      `;
      card.querySelector("[data-select-cat]").addEventListener("click", () => {
        state.selectedCategoryId = cat.id;
        renderCabCategories();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      els.fleetCatalogGrid.appendChild(card);
    });
  }

  function renderAutocomplete(inputEl, listEl) {
    const q = inputEl.value.trim().toLowerCase();
    const matches = window.OLA_PLACES.filter(
      (p) => !q || p.name.toLowerCase().includes(q) || p.city.toLowerCase().includes(q) || p.tag.toLowerCase().includes(q)
    ).slice(0, 6);

    if (matches.length === 0) {
      listEl.hidden = true;
      return;
    }

    listEl.innerHTML = "";
    matches.forEach((place) => {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "autocomplete-item";
      item.innerHTML = `
        <span>${place.name}</span>
        <span class="ac-tag">${place.tag}</span>
      `;
      item.addEventListener("mousedown", (e) => {
        e.preventDefault();
        inputEl.value = place.name;
        listEl.hidden = true;
        recalculateRouteMetrics();
        updateMapPreview();
        renderCabCategories();
      });
      listEl.appendChild(item);
    });
    listEl.hidden = false;
  }

  function applyPromoCode() {
    const code = els.promoInput.value.trim().toUpperCase();
    els.promoFeedback.hidden = false;
    if (code === "OLA50" || code === "OLAFIRST") {
      state.promoDiscount = code === "OLA50" ? 50 : 75;
      state.promoCodeApplied = code;
      els.promoFeedback.classList.remove("error");
      els.promoFeedback.textContent = `Coupon ${code} applied! ₹${state.promoDiscount} off your ride fare.`;
    } else if (!code) {
      state.promoDiscount = 0;
      state.promoCodeApplied = "";
      els.promoFeedback.hidden = true;
    } else {
      state.promoDiscount = 0;
      state.promoCodeApplied = "";
      els.promoFeedback.classList.add("error");
      els.promoFeedback.textContent = `Invalid code "${code}". Try OLA50 or OLAFIRST.`;
    }
    renderCabCategories();
  }

  function createBookingPayload(cat, pickup, drop) {
    const fare = computeFareDetails(cat);
    const pool = window.OLA_DRIVERS[cat.id] || window.OLA_DRIVERS["prime-sedan"];
    const driver = pool[Math.floor(Math.random() * pool.length)];
    const otp = String(Math.floor(1000 + Math.random() * 9000));
    const isMathura = pickup.toLowerCase().includes("mathura") || state.city === "Mathura";

    return {
      id: "OLA-" + Date.now(),
      crn: "CRN" + Math.floor(1000000000 + Math.random() * 8999999999),
      otp,
      date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      sortTimestamp: new Date().toISOString(),
      gstNo: isMathura ? "09AAJCA1389G1ZH" : "29AAJCA1389G1ZF",
      passengerName: window.OLA_USER.name,
      tripTotalFare: fare.totalFare,
      tripCharges: fare.tripCharges,
      subTotal: fare.tripCharges,
      tollConvenienceFee: fare.tollFee,
      airportPickupCharges: fare.airportFee,
      paymentMethod: els.paySelect.value,
      gstIncluded: Number((fare.totalFare * 0.05).toFixed(2)),
      driverName: driver.name,
      driverRating: driver.rating,
      driverTrips: `${driver.trips} rides`,
      licensePlate: driver.plate,
      vehicleModel: driver.vehicle,
      category: cat.name,
      etaMin: cat.etaMin,
      rideType: state.bookingTab,
      distanceKm: state.distanceKm,
      durationLabel: state.durationText.replace("~", ""),
      pickupTime: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false }),
      pickupAddress: pickup,
      dropoffTime: new Date(Date.now() + 35 * 60000).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }),
      dropoffAddress: drop,
      status: "Completed",
      city: state.city,
      stage: "searching",
      progress: 0.1
    };
  }

  function launchLiveBooking(bookingPayload) {
    clearBookingTimers();
    state.pendingBooking = bookingPayload;
    els.liveTripBanner.hidden = false;
    els.stageSearching.hidden = false;
    els.stageActive.hidden = true;
    els.searchingSubtext.textContent = `Contacting ${bookingPayload.category} partners near ${shortLabel(bookingPayload.pickupAddress, 32)}`;
    setMapCabProgress(0.05);

    searchTimerId = setTimeout(() => {
      if (!state.pendingBooking) return;
      state.pendingBooking.stage = "en_route";
      els.stageSearching.hidden = true;
      els.stageActive.hidden = false;
      els.otpBadgeWrap.hidden = false;
      els.otpVerifyGroup.hidden = false;
      els.otpVerifyInput.value = "";
      els.tripOtp.textContent = bookingPayload.otp;
      els.stageStatusPill.textContent = "DRIVER EN ROUTE";
      els.liveTripStatus.textContent = `${bookingPayload.category} assigned · Arriving in ${bookingPayload.etaMin} mins`;
      els.liveTripDriverInfo.textContent = `${bookingPayload.driverName} (★ ${bookingPayload.driverRating} · ${bookingPayload.driverTrips}) · ${bookingPayload.vehicleModel} (${bookingPayload.licensePlate})`;
      els.tripProgressFill.style.width = "18%";
      els.tripProgressLabel.textContent = "Driver approaching pickup · Share OTP on arrival";
      els.tripLiveFare.textContent = formatMoney(bookingPayload.tripTotalFare);
      setMapCabProgress(0.18);
    }, 1300);
  }

  function handleBookRide() {
    const pickup = els.pickupInput.value.trim();
    const drop = els.dropInput.value.trim();
    if (!pickup || !drop) {
      alert("Please enter both pickup and drop locations.");
      return;
    }

    const cat = window.OLA_CATEGORIES.find((c) => c.id === state.selectedCategoryId) || window.OLA_CATEGORIES[0];
    const payload = createBookingPayload(cat, pickup, drop);

    if (payload.paymentMethod === "Ola Money" && state.wallet.balance < payload.tripTotalFare) {
      alert(`Insufficient Ola Money balance (${formatMoney(state.wallet.balance)}). Please top up your wallet or switch payment method.`);
      updateWalletUI();
      els.walletModal.hidden = false;
      return;
    }

    if (els.whenSelect.value === "Later") {
      const schedDate = els.scheduleDateInput.value || new Date().toISOString().slice(0, 10);
      const schedTime = els.scheduleTimeInput.value || "09:30";
      payload.status = "Scheduled";
      payload.scheduledDate = schedDate;
      payload.scheduledTime = schedTime;
      state.scheduledRides.unshift(payload);
      saveJson(SCHEDULED_KEY, state.scheduledRides);
      switchView("rides");
      return;
    }

    launchLiveBooking(payload);
  }

  function startRideAfterOtp() {
    if (!state.pendingBooking) return;
    const entered = els.otpVerifyInput.value.trim();
    if (entered && entered !== state.pendingBooking.otp) {
      showBookingToast(`OTP mismatch. Share ${state.pendingBooking.otp} with ${state.pendingBooking.driverName}.`);
      return;
    }
    state.pendingBooking.stage = "in_progress";
    els.otpVerifyGroup.hidden = true;
    els.otpBadgeWrap.hidden = true;
    els.stageStatusPill.textContent = "RIDE IN PROGRESS";
    els.liveTripStatus.textContent = `On trip to ${shortLabel(state.pendingBooking.dropoffAddress, 32)}`;
    els.tripProgressLabel.textContent = `En route · ${state.pendingBooking.distanceKm} km (${state.pendingBooking.durationLabel})`;

    let pct = 30;
    els.tripProgressFill.style.width = pct + "%";
    setMapCabProgress(0.3);
    showBookingToast("OTP verified! Trip started safely.");

    tripProgressTimerId = setInterval(() => {
      if (!state.pendingBooking || state.pendingBooking.stage !== "in_progress") {
        clearInterval(tripProgressTimerId);
        return;
      }
      pct = Math.min(95, pct + 13);
      els.tripProgressFill.style.width = pct + "%";
      setMapCabProgress(pct / 100);
      if (pct >= 95) {
        els.tripProgressLabel.textContent = "Arriving at destination · Ready to complete & pay";
        clearInterval(tripProgressTimerId);
      }
    }, 900);
  }

  function cancelPendingBooking() {
    clearBookingTimers();
    state.pendingBooking = null;
    els.liveTripBanner.hidden = true;
    els.liveMapCab.style.display = "none";
  }

  function completePendingTrip() {
    if (!state.pendingBooking) return;
    clearBookingTimers();
    const completed = { ...state.pendingBooking };
    delete completed.stage;
    delete completed.progress;
    delete completed.otp;
    completed.status = "Completed";

    if (completed.paymentMethod === "Ola Money") {
      if (state.wallet.balance >= completed.tripTotalFare) {
        state.wallet.balance -= completed.tripTotalFare;
        state.wallet.txns.unshift({
          id: "TXN-" + Date.now(),
          title: `Ola ${completed.category} · ${shortLabel(completed.dropoffAddress, 24)}`,
          date: completed.date,
          amount: `-₹${completed.tripTotalFare.toFixed(2)}`,
          type: "debit"
        });
        saveWallet();
        updateWalletUI();
      } else {
        completed.paymentMethod = "Cash";
      }
    }

    state.rides.unshift(completed);
    saveJson(STORAGE_KEY, state.rides);
    updateRideCounts();
    state.pendingBooking = null;
    els.liveTripBanner.hidden = true;
    els.liveMapCab.style.display = "none";
    switchView("rides");
    openReceiptModal(completed);
  }

  function renderScheduledRides() {
    if (!state.scheduledRides.length) {
      els.scheduledRidesWrap.hidden = true;
      return;
    }
    els.scheduledRidesWrap.hidden = false;
    els.scheduledRidesList.innerHTML = "";
    state.scheduledRides.forEach((ride) => {
      const card = document.createElement("article");
      card.className = "ride-history-card";
      card.innerHTML = `
        <div>
          <div class="ride-card-top">
            <span class="ride-date-badge">${ride.scheduledDate} · ${ride.scheduledTime}</span>
            <span class="ride-crn-pill">${ride.crn}</span>
            <span class="ride-cat-pill">${ride.category} · ${ride.vehicleModel}</span>
            <span class="ride-status-pill scheduled">Scheduled</span>
          </div>
          <div class="ride-timeline-mini">
            <div class="rt-row"><span class="rt-dot start"></span><span class="rt-time">${ride.scheduledTime}</span><span class="rt-addr">${ride.pickupAddress}</span></div>
            <div class="rt-row"><span class="rt-dot end"></span><span class="rt-time">--:--</span><span class="rt-addr">${ride.dropoffAddress}</span></div>
          </div>
          <div class="ride-meta-footer">
            <span>Distance: <strong>${ride.distanceKm} km</strong></span>
            <span>Payment: <strong>${ride.paymentMethod}</strong></span>
          </div>
        </div>
        <div class="ride-card-right">
          <div class="ride-fare-big">${formatMoney(ride.tripTotalFare)}</div>
          <div class="ride-actions-row">
            <button type="button" class="rebook-btn" data-cancel-sched="${ride.id}">Cancel</button>
            <button type="button" class="view-receipt-btn" data-start-sched="${ride.id}">Start Now</button>
          </div>
        </div>
      `;

      card.querySelector(`[data-cancel-sched="${ride.id}"]`).addEventListener("click", () => {
        state.scheduledRides = state.scheduledRides.filter((r) => r.id !== ride.id);
        saveJson(SCHEDULED_KEY, state.scheduledRides);
        renderScheduledRides();
      });

      card.querySelector(`[data-start-sched="${ride.id}"]`).addEventListener("click", () => {
        state.scheduledRides = state.scheduledRides.filter((r) => r.id !== ride.id);
        saveJson(SCHEDULED_KEY, state.scheduledRides);
        els.pickupInput.value = ride.pickupAddress;
        els.dropInput.value = ride.dropoffAddress;
        state.distanceKm = ride.distanceKm;
        updateMapPreview();
        switchView("home");
        launchLiveBooking(ride);
      });

      els.scheduledRidesList.appendChild(card);
    });
  }

  function renderRidesHistory() {
    renderScheduledRides();
    const query = state.searchQuery.trim().toLowerCase();
    const filtered = state.rides.filter((ride) => {
      const matchesFilter =
        state.activeFilter === "all" ||
        ride.rideType === state.activeFilter ||
        ride.category === state.activeFilter;
      if (!matchesFilter) return false;
      if (!query) return true;
      const hay = [
        ride.date,
        ride.crn || "",
        ride.pickupAddress,
        ride.dropoffAddress,
        ride.driverName,
        ride.licensePlate,
        ride.vehicleModel,
        ride.category
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(query);
    });

    const totalKm = state.rides.reduce((acc, r) => acc + Number(r.distanceKm || 0), 0);
    const totalSpent = state.rides.reduce((acc, r) => acc + Number(r.tripTotalFare || 0), 0);
    els.summaryTotalRides.textContent = state.rides.length;
    els.summaryTotalKm.textContent = `${totalKm} km`;
    els.summaryTotalSpent.textContent = `₹${totalSpent.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    els.ridesList.innerHTML = "";
    if (filtered.length === 0) {
      els.ridesList.innerHTML = `
        <div class="ride-history-card">
          <div>
            <strong>No rides match your filter</strong>
            <p style="margin:6px 0 0;color:#6b7280;font-size:14px;">Try clearing your search or selecting "All Rides".</p>
          </div>
        </div>
      `;
      return;
    }

    filtered.forEach((ride) => {
      const card = document.createElement("article");
      card.className = "ride-history-card";
      card.innerHTML = `
        <div>
          <div class="ride-card-top">
            <span class="ride-date-badge">${ride.date}</span>
            ${ride.crn ? `<span class="ride-crn-pill">${ride.crn}</span>` : ""}
            <span class="ride-cat-pill">${ride.category} · ${ride.vehicleModel}</span>
            <span class="ride-status-pill">${ride.status}</span>
          </div>

          <div class="ride-timeline-mini">
            <div class="rt-row">
              <span class="rt-dot start"></span>
              <span class="rt-time">${ride.pickupTime}</span>
              <span class="rt-addr">${ride.pickupAddress}</span>
            </div>
            <div class="rt-row">
              <span class="rt-dot end"></span>
              <span class="rt-time">${ride.dropoffTime}</span>
              <span class="rt-addr">${ride.dropoffAddress}</span>
            </div>
          </div>

          <div class="ride-meta-footer">
            <span>Driver: <strong>${ride.driverName}</strong> (★ ${ride.driverRating || 4.8})</span>
            <span>Plate: <strong>${ride.licensePlate}</strong></span>
            <span>Distance: <strong>${ride.distanceKm} km</strong>${ride.durationLabel ? ` (${ride.durationLabel})` : ""}</span>
            <span>GST No: <strong>${ride.gstNo}</strong></span>
          </div>
        </div>

        <div class="ride-card-right">
          <div>
            <div class="ride-fare-big">${formatMoney(ride.tripTotalFare)}</div>
            <div class="ride-pay-tag">Paid via ${ride.paymentMethod} · Incl. GST ${formatMoney(ride.gstIncluded)}</div>
          </div>
          <div class="ride-actions-row">
            <button type="button" class="rebook-btn" data-rebook="${ride.id}">Rebook</button>
            <button type="button" class="view-receipt-btn" data-receipt="${ride.id}">View Receipt</button>
          </div>
        </div>
      `;

      card.querySelector(`[data-receipt="${ride.id}"]`).addEventListener("click", () => {
        openReceiptModal(ride);
      });

      card.querySelector(`[data-rebook="${ride.id}"]`).addEventListener("click", () => {
        els.pickupInput.value = ride.pickupAddress;
        els.dropInput.value = ride.dropoffAddress;
        state.distanceKm = ride.distanceKm;
        state.durationText = ride.durationLabel ? `~${ride.durationLabel}` : "~35m";
        updateMapPreview();
        renderCabCategories();
        switchView("home");
      });

      els.ridesList.appendChild(card);
    });
  }

  function openReceiptModal(ride) {
    document.getElementById("rDate").textContent = ride.date;
    document.getElementById("rGstNo").textContent = ride.gstNo;
    document.getElementById("rPassenger").textContent = ride.passengerName;
    document.getElementById("rTotalFare").textContent = formatMoney(ride.tripTotalFare);
    document.getElementById("rTripCharges").textContent = formatMoney(ride.tripCharges);
    document.getElementById("rSubTotal").textContent = formatMoney(ride.subTotal);
    document.getElementById("rTollFee").textContent = formatMoney(ride.tollConvenienceFee);
    document.getElementById("rAirportFee").textContent = formatMoney(ride.airportPickupCharges);
    document.getElementById("rPayMethod").textContent = ride.paymentMethod;
    document.getElementById("rPayAmount").textContent = formatMoney(ride.tripTotalFare);
    document.getElementById("rGstTotal").textContent = formatMoney(ride.tripTotalFare);
    document.getElementById("rGstAmount").textContent = formatMoney(ride.gstIncluded);
    document.getElementById("rDriver").textContent = ride.driverName;
    document.getElementById("rPlate").textContent = ride.licensePlate;
    document.getElementById("rVehicle").textContent = ride.vehicleModel;
    document.getElementById("rDistance").textContent = `${ride.distanceKm} km`;
    document.getElementById("rPickupTime").textContent = ride.pickupTime;
    document.getElementById("rPickupAddr").textContent = ride.pickupAddress;
    document.getElementById("rDropTime").textContent = ride.dropoffTime;
    document.getElementById("rDropAddr").textContent = ride.dropoffAddress;
    els.receiptModal.hidden = false;
  }

  function closeAllModals() {
    els.receiptModal.hidden = true;
    els.walletModal.hidden = true;
    els.supportModal.hidden = true;
  }

  // Event bindings
  els.navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      switchView(link.getAttribute("data-nav"));
    });
  });

  els.citySelector.addEventListener("change", (e) => {
    state.city = e.target.value;
    els.dropdownCityLabel.textContent = `${state.city} · Member since ${window.OLA_USER.memberSince}`;
  });

  els.userMenuBtn.addEventListener("click", () => {
    const nextHidden = !els.userDropdown.hidden;
    els.userDropdown.hidden = nextHidden;
    els.userMenuBtn.setAttribute("aria-expanded", String(!nextHidden));
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".user-menu-wrap")) {
      els.userDropdown.hidden = true;
    }
    if (!e.target.closest(".autocomplete-wrap")) {
      els.pickupSuggestions.hidden = true;
      els.dropSuggestions.hidden = true;
    }
  });

  els.resetDemoBtn.addEventListener("click", () => {
    state.rides = [...window.INITIAL_RIDES];
    state.scheduledRides = [];
    saveJson(STORAGE_KEY, state.rides);
    saveJson(SCHEDULED_KEY, state.scheduledRides);
    updateRideCounts();
    renderRidesHistory();
    els.userDropdown.hidden = true;
  });

  els.mobileMenuBtn.addEventListener("click", () => {
    els.mobileDrawer.hidden = !els.mobileDrawer.hidden;
  });

  els.bookingTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      state.bookingTab = tab.getAttribute("data-tab");
      els.bookingTabs.forEach((t) => t.classList.toggle("active", t === tab));
      renderContextualModeBars();
      recalculateRouteMetrics();
      updateMapPreview();
      renderCabCategories();
    });
  });

  document.querySelectorAll("[data-outstation]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.outstationTripType = btn.getAttribute("data-outstation");
      document.querySelectorAll("[data-outstation]").forEach((b) => b.classList.toggle("active", b === btn));
      recalculateRouteMetrics();
      updateMapPreview();
      renderCabCategories();
    });
  });

  els.whenSelect.addEventListener("change", () => {
    const isLater = els.whenSelect.value === "Later";
    els.schedulePickerRow.hidden = !isLater;
    if (isLater && !els.scheduleDateInput.value) {
      els.scheduleDateInput.value = new Date().toISOString().slice(0, 10);
    }
    renderCabCategories();
  });

  els.locateMeBtn.addEventListener("click", () => {
    const cityPlace = window.OLA_PLACES.find((p) => p.city === state.city) || window.OLA_PLACES[0];
    els.pickupInput.value = cityPlace.name;
    recalculateRouteMetrics();
    updateMapPreview();
    renderCabCategories();
  });

  els.pickupInput.addEventListener("focus", () => renderAutocomplete(els.pickupInput, els.pickupSuggestions));
  els.dropInput.addEventListener("focus", () => renderAutocomplete(els.dropInput, els.dropSuggestions));

  els.pickupInput.addEventListener("input", () => {
    renderAutocomplete(els.pickupInput, els.pickupSuggestions);
    recalculateRouteMetrics();
    updateMapPreview();
    renderCabCategories();
  });

  els.dropInput.addEventListener("input", () => {
    renderAutocomplete(els.dropInput, els.dropSuggestions);
    recalculateRouteMetrics();
    updateMapPreview();
    renderCabCategories();
  });

  els.presetChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const p = ROUTE_PRESETS[chip.getAttribute("data-preset")];
      if (!p) return;
      els.pickupInput.value = p.pickup;
      els.dropInput.value = p.drop;
      state.distanceKm = p.distanceKm;
      state.durationText = p.durationText;
      state.bookingTab = p.tab;
      els.bookingTabs.forEach((t) => t.classList.toggle("active", t.getAttribute("data-tab") === p.tab));
      renderContextualModeBars();
      updateMapPreview();
      renderCabCategories();
    });
  });

  els.swapRouteBtn.addEventListener("click", () => {
    const tmp = els.pickupInput.value;
    els.pickupInput.value = els.dropInput.value;
    els.dropInput.value = tmp;
    recalculateRouteMetrics();
    updateMapPreview();
    renderCabCategories();
  });

  els.applyPromoBtn.addEventListener("click", applyPromoCode);
  els.bookRideBtn.addEventListener("click", handleBookRide);
  els.cancelSearchBtn.addEventListener("click", cancelPendingBooking);
  els.cancelTripBtn.addEventListener("click", cancelPendingBooking);
  els.verifyOtpBtn.addEventListener("click", startRideAfterOtp);
  els.completeTripBtn.addEventListener("click", completePendingTrip);

  els.callDriverBtn.addEventListener("click", () => {
    if (!state.pendingBooking) return;
    showBookingToast(`Connecting masked call to ${state.pendingBooking.driverName} (${state.pendingBooking.licensePlate})...`);
  });

  els.shareTripBtn.addEventListener("click", () => {
    if (!state.pendingBooking) return;
    showBookingToast(`Live Ola Maps tracking link copied for ${state.pendingBooking.crn}`);
  });

  els.sosBtn.addEventListener("click", () => {
    showBookingToast("24×7 Ola Safety Response Team alerted with your live coordinates.");
  });

  [els.openLatestReceiptBtn, els.heroLastReceiptBtn].forEach((btn) => {
    if (!btn) return;
    btn.addEventListener("click", () => {
      if (state.rides.length > 0) openReceiptModal(state.rides[0]);
    });
  });

  [els.olaMoneyBtn, els.openWalletBtn, els.openWalletFromMenuBtn].forEach((btn) => {
    if (!btn) return;
    btn.addEventListener("click", () => {
      els.userDropdown.hidden = true;
      updateWalletUI();
      els.walletModal.hidden = false;
    });
  });

  els.quickAdd500Btn.addEventListener("click", () => topUpWallet(500));
  document.querySelectorAll("[data-topup]").forEach((btn) => {
    btn.addEventListener("click", () => topUpWallet(Number(btn.getAttribute("data-topup"))));
  });
  els.closeWalletBtn.addEventListener("click", () => (els.walletModal.hidden = true));

  [els.openSupportBtn, els.openSupportFromMenuBtn].forEach((btn) => {
    if (!btn) return;
    btn.addEventListener("click", () => {
      els.userDropdown.hidden = true;
      els.supportResponseBox.hidden = true;
      els.supportModal.hidden = false;
    });
  });
  els.closeSupportBtn.addEventListener("click", () => (els.supportModal.hidden = true));

  document.querySelectorAll(".support-topic-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const topic = btn.getAttribute("data-topic");
      els.supportResponseBox.textContent = SUPPORT_REPLIES[topic] || "Support ticket created.";
      els.supportResponseBox.hidden = false;
    });
  });

  els.filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      state.activeFilter = pill.getAttribute("data-filter");
      els.filterPills.forEach((p) => p.classList.toggle("active", p === pill));
      renderRidesHistory();
    });
  });

  els.rideSearchInput.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderRidesHistory();
  });

  if (els.closeNoticeBtn) {
    els.closeNoticeBtn.addEventListener("click", () => {
      els.thirdRideNotice.hidden = true;
    });
  }

  els.closeReceiptBtn.addEventListener("click", () => (els.receiptModal.hidden = true));
  [els.receiptModal, els.walletModal, els.supportModal].forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.hidden = true;
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllModals();
  });
  els.printReceiptBtn.addEventListener("click", () => window.print());

  // Initialize
  updateRideCounts();
  updateWalletUI();
  renderContextualModeBars();
  updateMapPreview();
  renderCabCategories();
  renderFleetCatalog();
  if (window.location.hash === "#rides") {
    switchView("rides");
  }
})();
