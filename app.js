(function () {
  const STORAGE_KEY = "ola_frontend_rides_v1";

  const ROUTE_PRESETS = {
    blr: {
      pickup: "Kempegowda Bus stand T2 , Majestic , Bengaluru",
      drop: "Tumkur KSRCT Bus Stand",
      distanceKm: 68,
      durationText: "~1h 19m",
      routeTitle: "Bengaluru → Tumkur",
      tab: "Outstation"
    },
    mathura: {
      pickup: "Gate 1 ,GLA University , Mathura - Delhi Road , Chaumuha .",
      drop: "Exit 1, Mathura Junction",
      distanceKm: 21,
      durationText: "~35m",
      routeTitle: "Chaumuha → Mathura Jn",
      tab: "Daily"
    },
    airport: {
      pickup: "100 Feet Road, Indiranagar, Bengaluru",
      drop: "Kempegowda International Airport (BLR)",
      distanceKm: 38,
      durationText: "~55m",
      routeTitle: "Indiranagar → BLR Airport",
      tab: "Daily"
    }
  };

  let state = {
    activeView: "home",
    bookingTab: "Daily",
    selectedCategoryId: "prime-sedan",
    distanceKm: 68,
    durationText: "~1h 19m",
    activeFilter: "all",
    searchQuery: "",
    rides: loadRides(),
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

  const els = {
    homeView: document.getElementById("homeView"),
    ridesView: document.getElementById("ridesView"),
    navLinks: document.querySelectorAll("[data-nav]"),
    navRidesCount: document.getElementById("navRidesCount"),
    mobileRidesCount: document.getElementById("mobileRidesCount"),
    heroRidesCount: document.getElementById("heroRidesCount"),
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
    cabCategoryList: document.getElementById("cabCategoryList"),
    selectedCabName: document.getElementById("selectedCabName"),
    selectedCabFare: document.getElementById("selectedCabFare"),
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
    completeTripBtn: document.getElementById("completeTripBtn"),
    openLatestReceiptBtn: document.getElementById("openLatestReceiptBtn"),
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
    return Math.round(cat.baseFare + state.distanceKm * cat.perKm);
  }

  function getCategoryEmoji(id) {
    const map = {
      auto: "🛺",
      mini: "🚗",
      "prime-sedan": "🚘",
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
      if (target === "fleet" || target === "electric" || target === "support") {
        const sectionId = target === "electric" ? "ola-electric" : target;
        const sec = document.getElementById(sectionId);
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
            <div class="cab-sub">${cat.etaMin} min away · ${cat.seats} seats · ${cat.vehicleSample}</div>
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
      }
    });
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
      licensePlate: driver.plate,
      vehicleModel: cat.vehicleSample,
      category: cat.name,
      rideType: state.bookingTab,
      distanceKm: state.distanceKm,
      pickupTime: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false }),
      pickupAddress: pickup,
      dropoffTime: new Date(Date.now() + 35 * 60000).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }),
      dropoffAddress: drop,
      status: "Completed",
      city: pickup.toLowerCase().includes("mathura") ? "Mathura" : "Bengaluru"
    };

    els.tripOtp.textContent = otp;
    els.liveTripStatus.textContent = `${cat.name} confirmed · Driver arriving in ${cat.etaMin} mins`;
    els.liveTripDriverInfo.textContent = `${driver.name} · ${cat.vehicleSample} (${driver.plate}) · ${formatMoney(totalFare)}`;
    els.liveTripBanner.hidden = false;
  }

  function completePendingTrip() {
    if (!state.pendingBooking) return;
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
            <span>Driver: <strong>${ride.driverName}</strong></span>
            <span>Plate: <strong>${ride.licensePlate}</strong></span>
            <span>Distance: <strong>${ride.distanceKm} km</strong></span>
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
        state.durationText = ride.distanceKm > 40 ? "~1h 19m" : "~35m";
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

  function closeReceiptModal() {
    els.receiptModal.hidden = true;
  }

  // Event bindings
  els.navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      switchView(link.getAttribute("data-nav"));
    });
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

  els.bookRideBtn.addEventListener("click", handleBookRide);
  els.completeTripBtn.addEventListener("click", completePendingTrip);

  els.openLatestReceiptBtn.addEventListener("click", () => {
    if (state.rides.length > 0) openReceiptModal(state.rides[0]);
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

  els.closeReceiptBtn.addEventListener("click", closeReceiptModal);
  els.receiptModal.addEventListener("click", (e) => {
    if (e.target === els.receiptModal) closeReceiptModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !els.receiptModal.hidden) closeReceiptModal();
  });
  els.printReceiptBtn.addEventListener("click", () => window.print());

  // Initialize
  updateRideCounts();
  updateMapPreview();
  renderCabCategories();
  if (window.location.hash === "#rides") {
    switchView("rides");
  }
})();
