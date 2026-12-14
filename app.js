(function () {
  const STORAGE_KEY = "ola_frontend_rides_v1";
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

  let state = {
    activeView: "home",
    bookingTab: "Daily",
    selectedCategoryId: "prime-sedan",
    distanceKm: 68,
    durationText: "~1h 19m",
    promoDiscount: 0,
    promoCodeApplied: "",
    activeFilter: "all",
    searchQuery: "",
    city: window.OLA_USER.city,
    rides: loadRides(),
    wallet: loadWallet(),
    pendingBooking: null
  };

  function loadRides() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {
      // ignore storage errors
    }
    return [...window.INITIAL_RIDES];
  }

  function saveRides() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.rides));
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
    try {
      localStorage.setItem(WALLET_KEY, JSON.stringify(state.wallet));
    } catch (_) {
      // ignore storage errors
    }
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
    swapRouteBtn: document.getElementById("swapRouteBtn"),
    presetChips: document.querySelectorAll(".preset-chip"),
    whenSelect: document.getElementById("whenSelect"),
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
    liveTripBanner: document.getElementById("liveTripBanner"),
    tripOtp: document.getElementById("tripOtp"),
    liveTripStatus: document.getElementById("liveTripStatus"),
    liveTripDriverInfo: document.getElementById("liveTripDriverInfo"),
    cancelTripBtn: document.getElementById("cancelTripBtn"),
    completeTripBtn: document.getElementById("completeTripBtn"),
    openLatestReceiptBtn: document.getElementById("openLatestReceiptBtn"),
    heroLastReceiptBtn: document.getElementById("heroLastReceiptBtn"),
    summaryTotalRides: document.getElementById("summaryTotalRides"),
    summaryTotalKm: document.getElementById("summaryTotalKm"),
    summaryTotalSpent: document.getElementById("summaryTotalSpent"),
    filterPills: document.querySelectorAll(".filter-pill"),
    rideSearchInput: document.getElementById("rideSearchInput"),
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

  function computeCategoryFare(cat) {
    const raw = Math.round(cat.baseFare + state.distanceKm * cat.perKm);
    return Math.max(cat.baseFare, raw - state.promoDiscount);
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

  function renderCabCategories() {
    els.cabCategoryList.innerHTML = "";
    window.OLA_CATEGORIES.forEach((cat) => {
      const fare = computeCategoryFare(cat);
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
          <strong>${formatMoneyCompact(fare)}</strong>
          <span>${state.bookingTab}</span>
        </div>
      `;
      btn.addEventListener("click", () => {
        state.selectedCategoryId = cat.id;
        renderCabCategories();
      });
      els.cabCategoryList.appendChild(btn);

      if (isSelected) {
        els.selectedCabName.textContent = cat.name;
        els.selectedCabFare.textContent = formatMoneyCompact(fare);
        const promoText = state.promoDiscount > 0 ? ` · ${state.promoCodeApplied} (-₹${state.promoDiscount})` : "";
        els.fareEstimateBreakdown.textContent = `Base ₹${cat.baseFare} + ₹${cat.perKm}/km (${state.distanceKm} km)${promoText} · Incl. GST`;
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

  function handleBookRide() {
    const pickup = els.pickupInput.value.trim();
    const drop = els.dropInput.value.trim();
    if (!pickup || !drop) {
      alert("Please enter both pickup and drop locations.");
      return;
    }
    const cat =
      window.OLA_CATEGORIES.find((c) => c.id === state.selectedCategoryId) ||
      window.OLA_CATEGORIES[0];
    const baseFare = computeCategoryFare(cat);
    const tollFee = state.distanceKm > 30 ? 60 : 0;
    const totalFare = baseFare + tollFee;
    const otp = Math.floor(1000 + Math.random() * 9000);

    const drivers = [
      { name: "Manjunath K", plate: "KA03MN4412" },
      { name: "Suresh Yadav", plate: "KA05AF9182" },
      { name: "Vikram Sharma", plate: "UP85DQ3019" }
    ];
    const driver = drivers[Math.floor(Math.random() * drivers.length)];

    state.pendingBooking = {
      id: "OLA-" + Date.now(),
      crn: "CRN" + Math.floor(1000000000 + Math.random() * 8999999999),
      date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      sortTimestamp: new Date().toISOString(),
      gstNo: "29AAJCA1389G1ZF",
      passengerName: window.OLA_USER.name,
      tripTotalFare: totalFare,
      tripCharges: baseFare,
      subTotal: baseFare,
      tollConvenienceFee: tollFee,
      airportPickupCharges: 0,
      paymentMethod: els.paySelect.value,
      gstIncluded: Number((totalFare * 0.05).toFixed(2)),
      driverName: driver.name,
      driverRating: 4.9,
      driverTrips: "2,100+ rides",
      licensePlate: driver.plate,
      vehicleModel: cat.vehicleSample,
      category: cat.name,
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
      city: state.city
    };

    els.tripOtp.textContent = otp;
    els.liveTripStatus.textContent = `${cat.name} confirmed · Arriving in ${cat.etaMin} mins`;
    els.liveTripDriverInfo.textContent = `${driver.name} (★ 4.9) · ${cat.vehicleSample} (${driver.plate}) · ${formatMoney(totalFare)}`;
    els.liveTripBanner.hidden = false;
  }

  function completePendingTrip() {
    if (!state.pendingBooking) return;
    if (state.pendingBooking.paymentMethod === "Ola Money" && state.wallet.balance >= state.pendingBooking.tripTotalFare) {
      state.wallet.balance -= state.pendingBooking.tripTotalFare;
      state.wallet.txns.unshift({
        id: "TXN-" + Date.now(),
        title: `Ola ${state.pendingBooking.category} · ${shortLabel(state.pendingBooking.dropoffAddress, 24)}`,
        date: state.pendingBooking.date,
        amount: `-₹${state.pendingBooking.tripTotalFare.toFixed(2)}`,
        type: "debit"
      });
      saveWallet();
      updateWalletUI();
    }
    state.rides.unshift(state.pendingBooking);
    saveRides();
    updateRideCounts();
    const completed = state.pendingBooking;
    state.pendingBooking = null;
    els.liveTripBanner.hidden = true;
    switchView("rides");
    openReceiptModal(completed);
  }

  function renderRidesHistory() {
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
  });

  els.resetDemoBtn.addEventListener("click", () => {
    state.rides = [...window.INITIAL_RIDES];
    saveRides();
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
      renderCabCategories();
    });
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
      updateMapPreview();
      renderCabCategories();
    });
  });

  els.swapRouteBtn.addEventListener("click", () => {
    const tmp = els.pickupInput.value;
    els.pickupInput.value = els.dropInput.value;
    els.dropInput.value = tmp;
    updateMapPreview();
  });

  [els.pickupInput, els.dropInput].forEach((inp) => {
    inp.addEventListener("input", () => {
      const combinedLen = inp.value.trim().length;
      if (combinedLen > 8 && !Object.values(ROUTE_PRESETS).some((p) => p.pickup === els.pickupInput.value)) {
        state.distanceKm = Math.max(6, Math.min(48, Math.round((els.pickupInput.value.length + els.dropInput.value.length) / 2)));
        state.durationText = `~${Math.max(15, state.distanceKm * 2)}m`;
      }
      updateMapPreview();
      renderCabCategories();
    });
  });

  els.applyPromoBtn.addEventListener("click", applyPromoCode);
  els.bookRideBtn.addEventListener("click", handleBookRide);
  els.completeTripBtn.addEventListener("click", completePendingTrip);
  els.cancelTripBtn.addEventListener("click", () => {
    state.pendingBooking = null;
    els.liveTripBanner.hidden = true;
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
  updateMapPreview();
  renderCabCategories();
  renderFleetCatalog();
  if (window.location.hash === "#rides") {
    switchView("rides");
  }
})();
