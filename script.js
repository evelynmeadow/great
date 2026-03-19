// ============ MOCK DATA ============
const mockFlights = [
  {
    flightNumber: "AA 3811",
    airline: "American Airlines",
    operator: "Envoy Air",
    operatorBrand: "American Eagle",
    aircraft: "E75",
    aircraftName: "Embraer 175",
    departure: { airport: "Richmond International Airport", airportCode: "RIC", city: "Richmond", state: "VA", time: "10:37 AM", date: "Mar 20, 2026", terminal: "A", gate: "A12" },
    arrival: { airport: "O'Hare International Airport", airportCode: "ORD", city: "Chicago", state: "IL", time: "11:58 AM", date: "Mar 20, 2026", terminal: "3", gate: "H8" },
    duration: "2h 21m",
    status: "On Time",
    performance: null,
    amenities: { wifi: true, acPower: false, usbPower: true, personalStreaming: true }
  },
  {
    flightNumber: "AA 4667",
    airline: "American Airlines",
    operator: "Republic Airways",
    operatorBrand: "American Eagle",
    aircraft: "E75",
    aircraftName: "Embraer 175",
    departure: { airport: "O'Hare International Airport", airportCode: "ORD", city: "Chicago", state: "IL", time: "1:20 PM", date: "Mar 20, 2026", terminal: "3", gate: "H15" },
    arrival: { airport: "San Antonio International Airport", airportCode: "SAT", city: "San Antonio", state: "TX", time: "4:30 PM", date: "Mar 20, 2026", terminal: "B", gate: "B6" },
    duration: "3h 10m",
    status: "On Time",
    performance: { onTime: 62, late: 27, cancelled: 4 },
    amenities: { wifi: true, acPower: true, usbPower: true, personalStreaming: true }
  }
];

const mockBooking = {
  pnr: "KJ7X9L",
  ticketNumber: "0017823498765",
  passenger: { firstName: "Kate Odeja", lastName: "Johnson", fullName: "Kate Odeja Johnson" },
  tripType: "One-way",
  bookingDate: "Mar 19, 2026",
  departureDate: "Mar 20, 2026",
  flights: mockFlights,
  layover: { airport: "O'Hare International Airport", airportCode: "ORD", duration: "1h 22m" },
  cabin: { bookingCode: "P", class: "Premium", meals: "Premium meal service" },
  fare: "$789",
  cabinOptions: [
    { name: "Main", features: ["Personal item","Carry-on bag","Seat selection (for a fee)","Changes not permitted"] },
    { name: "Main Plus", features: ["Personal item","Carry-on bag","Preferred seats","Same-day standby"] },
    { name: "Main Select", features: ["Personal item","Carry-on bag","Checked bag included","Priority boarding","Same-day flight change"] },
    { name: "Main Refundable", features: ["Personal item","Carry-on bag","Full refund if cancelled","Priority boarding","Same-day flight change"] }
  ]
};

// ============ NAVIGATION ============
let currentPage = 'home';
function navigate(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');
  document.querySelectorAll('nav a').forEach(a => a.classList.remove('active'));
  const navId = page === 'home' ? 'nav-home' : page === 'status' ? 'nav-status' : 'nav-trips';
  document.getElementById(navId).classList.add('active');
  currentPage = page;
  window.scrollTo(0, 0);
}

// ============ TRIP TYPE TABS ============
function setTripType(btn, type) {
  btn.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('return-field').style.display = type === 'roundtrip' ? '' : 'none';
}

// ============ FLIGHT SEARCH ============
let searchType = 'flight';
function setSearchType(type) {
  searchType = type;
  document.getElementById('st-tab-flight').classList.toggle('active', type === 'flight');
  document.getElementById('st-tab-route').classList.toggle('active', type === 'route');
  document.getElementById('search-flight-row').style.display = type === 'flight' ? '' : 'none';
  document.getElementById('search-route-row').style.display = type === 'route' ? '' : 'none';
}

function doFlightSearch() {
  const container = document.getElementById('flight-results');
  let found = [];
  if (searchType === 'flight') {
    const q = document.getElementById('fs-flight').value.toUpperCase().replace(/\s/g, '');
    found = mockFlights.filter(f => f.flightNumber.replace(/\s/g, '').toUpperCase().includes(q));
  } else {
    const from = document.getElementById('fs-from').value.toUpperCase();
    const to = document.getElementById('fs-to').value.toUpperCase();
    found = mockFlights.filter(f => {
      if (from && to) return f.departure.airportCode.includes(from) && f.arrival.airportCode.includes(to);
      if (from) return f.departure.airportCode.includes(from);
      if (to) return f.arrival.airportCode.includes(to);
      return false;
    });
  }
  if (found.length === 0) {
    container.innerHTML = '<div class="card" style="padding:32px;text-align:center;color:var(--muted);">No flights found. Try a different search.</div>';
  } else {
    container.innerHTML = found.map((f, i) => renderFlightCard(f)).join('');
  }
}

function renderFlightCard(flight, index) {
  const statusClass = flight.status === 'On Time' ? 'status-on-time' : flight.status === 'Delayed' ? 'status-delayed' : 'status-cancelled';
  return `<div class="card flight-card" onclick="openFlightModal(${mockFlights.indexOf(flight)})" style="margin-bottom:12px;">
    <div class="flight-card-header">
      <div>
        <div class="flight-number">${flight.flightNumber}</div>
        <div class="flight-meta">${flight.operator} • ${flight.aircraftName}</div>
      </div>
      <span class="status-badge ${statusClass}">${flight.status}</span>
    </div>
    <div class="flight-route">
      <div>
        <div class="flight-time">${flight.departure.time}</div>
        <div class="flight-airport">${flight.departure.airportCode}</div>
        <div class="flight-city">${flight.departure.city}</div>
      </div>
      <div class="route-line">
        <div class="route-bar"></div>
        <div class="route-duration">${flight.duration}</div>
      </div>
      <div style="text-align:right;">
        <div class="flight-time">${flight.arrival.time}</div>
        <div class="flight-airport">${flight.arrival.airportCode}</div>
        <div class="flight-city">${flight.arrival.city}</div>
      </div>
    </div>
  </div>`;
}

// ============ BOOKING LOOKUP ============
let lookupMethod = 'pnr';
function setLookupMethod(method) {
  lookupMethod = method;
  document.getElementById('lt-pnr').classList.toggle('active', method === 'pnr');
  document.getElementById('lt-ticket').classList.toggle('active', method === 'ticket');
  document.getElementById('lookup-pnr-row').style.display = method === 'pnr' ? '' : 'none';
  document.getElementById('lookup-ticket-row').style.display = method === 'ticket' ? '' : 'none';
}

function doBookingLookup() {
  const errEl = document.getElementById('lookup-error');
  const resEl = document.getElementById('booking-results');
  errEl.style.display = 'none';
  let found = false;
  if (lookupMethod === 'pnr') {
    const pnr = document.getElementById('inp-pnr').value.toUpperCase();
    const last = document.getElementById('inp-last-pnr').value.toLowerCase();
    if (pnr === mockBooking.pnr && last === mockBooking.passenger.lastName.toLowerCase()) found = true;
  } else {
    const ticket = document.getElementById('inp-ticket').value;
    const last = document.getElementById('inp-last-ticket').value.toLowerCase();
    if (ticket === mockBooking.ticketNumber && last === mockBooking.passenger.lastName.toLowerCase()) found = true;
  }
  if (!found) {
    errEl.textContent = 'Booking not found. Please check your information and try again.';
    errEl.style.display = 'block';
    resEl.style.display = 'none';
    return;
  }
  const b = mockBooking;
  resEl.style.display = 'block';
  resEl.innerHTML = `
    <div class="card trip-summary">
      <div class="trip-header">
        <div style="display:flex;align-items:center;gap:12px;">
          <span style="font-size:20px;">✈️</span>
          <div>
            <div style="font-size:12px;opacity:0.6;text-transform:uppercase;letter-spacing:1px;">Your Trip</div>
            <div class="route">${b.flights[0].departure.city} → ${b.flights[b.flights.length-1].arrival.city}</div>
          </div>
        </div>
        <div style="text-align:right;">
          <div class="date-label">Departure</div>
          <div class="date-value">${b.departureDate}</div>
        </div>
      </div>
      <div class="quick-info">
        <div class="quick-info-item"><div class="label">Confirmation</div><div class="value mono">${b.pnr}</div></div>
        <div class="quick-info-item"><div class="label">Passenger</div><div class="value">${b.passenger.fullName}</div></div>
        <div class="quick-info-item"><div class="label">Trip Type</div><div class="value">${b.tripType}</div></div>
        <div class="quick-info-item"><div class="label">Total Fare</div><div class="value fare">${b.fare}</div></div>
      </div>
    </div>
    <div class="detail-grid">
      <div class="card detail-card">
        <div class="card-title"><div class="icon-sm">👤</div> Passenger Details</div>
        <div class="detail-row"><span class="label">Full Name</span><span class="val">${b.passenger.fullName}</span></div>
        <div class="detail-row"><span class="label">Ticket Number</span><span class="val">${b.ticketNumber}</span></div>
        <div class="detail-row"><span class="label">Booking Date</span><span class="val">${b.bookingDate}</span></div>
      </div>
      <div class="card detail-card">
        <div class="card-title"><div class="icon-sm">💼</div> Cabin & Fare</div>
        <div class="detail-row"><span class="label">Class</span><span class="val">${b.cabin.class}</span></div>
        <div class="detail-row"><span class="label">Booking Code</span><span class="val">${b.cabin.bookingCode}</span></div>
        <div class="detail-row"><span class="label">Meals</span><span class="val">${b.cabin.meals}</span></div>
      </div>
    </div>
    <div style="margin-top:24px;">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">
        <h3 style="font-size:16px;font-weight:600;">Itinerary</h3>
        <span style="font-size:12px;color:var(--muted);">${b.flights.length} flights</span>
      </div>
      ${b.flights.map((f, i) => renderFlightCard(f, i) + (i === 0 && b.layover ? `<div class="layover-badge"><span><span class="layover-dot"></span>Layover at ${b.layover.airportCode} • ${b.layover.duration}</span></div>` : '')).join('')}
    </div>
  `;
}

// ============ MODAL ============
let modalFlightIdx = 0;
let modalFlights = [];
let modalCabinIdx = 0;

function openFlightModal(flightIndex, flights, booking) {
  modalFlights = flights || [mockFlights[flightIndex]];
  modalFlightIdx = 0;
  modalCabinIdx = 0;
  renderModal(booking || null);
  document.getElementById('modal-overlay').classList.add('open');
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
}

function setModalTab(idx) {
  modalFlightIdx = idx;
  renderModal();
}

function setModalCabinTab(idx) {
  modalCabinIdx = idx;
  renderModal();
}

function renderModal(booking) {
  const f = modalFlights[modalFlightIdx];
  const cabinOptions = booking ? booking.cabinOptions : mockBooking.cabinOptions;
  let tabs = '';
  if (modalFlights.length > 1) {
    tabs = '<div class="modal-tabs">' + modalFlights.map((fl, i) =>
      `<button class="${i === modalFlightIdx ? 'active' : ''}" onclick="setModalTab(${i})">${fl.departure.airportCode} → ${fl.arrival.airportCode}<small>Flight ${i+1} of ${modalFlights.length}</small></button>`
    ).join('') + '</div>';
  }
  let perfHTML = '';
  if (f.performance) {
    perfHTML = `<div class="modal-info-box">
      <h4>Performance</h4>
      <div class="modal-info-row"><span class="label">On-time</span><div class="perf-bar"><div class="perf-track"><div class="perf-fill green" style="width:${f.performance.onTime}%"></div></div><span class="val">${f.performance.onTime}%</span></div></div>
      <div class="modal-info-row"><span class="label">Late</span><div class="perf-bar"><div class="perf-track"><div class="perf-fill yellow" style="width:${f.performance.late}%"></div></div><span class="val">${f.performance.late}%</span></div></div>
      <div class="modal-info-row"><span class="label">Cancelled</span><div class="perf-bar"><div class="perf-track"><div class="perf-fill red" style="width:${f.performance.cancelled}%"></div></div><span class="val">${f.performance.cancelled}%</span></div></div>
    </div>`;
  } else {
    perfHTML = `<div class="modal-info-box"><h4>Travel Info</h4>
      <div class="modal-info-row"><span class="label">Duration</span><span class="val">${f.duration}</span></div>
      <div class="modal-info-row"><span class="label">Status</span><span class="val" style="color:var(--success)">${f.status}</span></div>
    </div>`;
  }
  let amenHTML = '<div class="amenities">';
  if (f.amenities.wifi) amenHTML += '<div class="amenity"><div class="circle">📶</div><span class="label">Wi-Fi</span></div>';
  if (f.amenities.acPower) amenHTML += '<div class="amenity"><div class="circle">🔌</div><span class="label">AC Power</span></div>';
  if (f.amenities.usbPower) amenHTML += '<div class="amenity"><div class="circle">🔋</div><span class="label">USB</span></div>';
  if (f.amenities.personalStreaming) amenHTML += '<div class="amenity"><div class="circle">📱</div><span class="label">Streaming</span></div>';
  amenHTML += '</div>';

  let cabinHTML = '';
  if (cabinOptions && cabinOptions.length) {
    cabinHTML = '<h4 style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:1px;color:var(--muted);margin-bottom:12px;">Cabin Options</h4>';
    cabinHTML += '<div class="cabin-tabs">' + cabinOptions.map((o, i) =>
      `<button class="${i === modalCabinIdx ? 'active' : ''}" onclick="setModalCabinTab(${i})">${o.name}</button>`
    ).join('') + '</div>';
    cabinHTML += '<ul class="cabin-features">' + cabinOptions[modalCabinIdx].features.map(feat => `<li>${feat}</li>`).join('') + '</ul>';
  }

  document.getElementById('modal-content').innerHTML = `
    <div class="modal-header"><h2>Flight Details</h2><button class="modal-close" onclick="closeModal()">✕</button></div>
    ${tabs}
    <div class="modal-body">
      <div class="modal-route">${f.departure.city}, ${f.departure.state} → ${f.arrival.city}, ${f.arrival.state}</div>
      <div class="modal-date">${f.departure.date}</div>
      <div class="modal-times">
        <div class="modal-time-block">
          <div class="time">${f.departure.time}</div>
          <div class="airport">${f.departure.airportCode} • ${f.departure.city}</div>
          ${f.departure.terminal ? `<div class="terminal">Terminal ${f.departure.terminal}, Gate ${f.departure.gate}</div>` : ''}
        </div>
        <div style="text-align:center;padding:0 24px;">
          <div style="font-size:12px;color:var(--muted);">✈ ${f.duration}</div>
        </div>
        <div class="modal-time-block" style="text-align:right;">
          <div class="time">${f.arrival.time}</div>
          <div class="airport">${f.arrival.airportCode} • ${f.arrival.city}</div>
          ${f.arrival.terminal ? `<div class="terminal">Terminal ${f.arrival.terminal}, Gate ${f.arrival.gate}</div>` : ''}
        </div>
      </div>
      <div class="modal-info-grid">
        <div class="modal-info-box">
          <h4>Flight Info</h4>
          <div class="modal-info-row"><span class="label">Flight</span><span class="val">${f.flightNumber}</span></div>
          <div class="modal-info-row"><span class="label">Aircraft</span><span class="val">${f.aircraft} – ${f.aircraftName}</span></div>
          <div class="modal-info-row"><span class="label">Operated by</span><span class="val">${f.operator}</span></div>
        </div>
        ${perfHTML}
      </div>
      ${amenHTML}
      ${cabinHTML}
    </div>
  `;
}
