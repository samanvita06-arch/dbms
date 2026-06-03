/*
=========================================================
app.js — Simple Hotel Booking System (Part 2)
Handles client-side state, form submissions, navigation,
and API communication with backend at http://localhost:3000
=========================================================
*/

const API_BASE = 'http://localhost:3000/api';

// Current application state
let currentUser = null;
let roomsList = [];

// DOM Elements
const sections = document.querySelectorAll('.page-section');
const navButtons = document.querySelectorAll('.nav-btn');
const userStatusEl = document.getElementById('user-status');
const toastEl = document.getElementById('toast');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    setupNavigation();
    checkLoginStatus();
    loadRooms();
    setupFormListeners();
});

// ============================================
// NAVIGATION & PAGE SWITCHING
// ============================================
function setupNavigation() {
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetSection = btn.getAttribute('data-target');
            switchSection(targetSection);
        });
    });
}

function switchSection(sectionId) {
    // Hide all sections, remove active class from nav buttons
    sections.forEach(sec => sec.classList.remove('active'));
    navButtons.forEach(btn => btn.classList.remove('active'));

    // Show target section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }

    // Active button styling
    const activeBtn = document.querySelector(`.nav-btn[data-target="${sectionId}"]`);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }

    // Perform section-specific data fetching
    if (sectionId === 'bookings-list-section') {
        loadMyBookings();
    } else if (sectionId === 'booking-section') {
        prefillBookingForm();
    }
}

// ============================================
// USER AUTHENTICATION STATE
// ============================================
function checkLoginStatus() {
    const storedUser = localStorage.getItem('hotel_user');
    const authPromptBooking = document.getElementById('booking-auth-prompt');
    const authPromptList = document.getElementById('bookings-auth-prompt');
    const bookingFormFields = document.getElementById('booking-form');

    if (storedUser) {
        currentUser = JSON.parse(storedUser);
        
        // Update Nav status
        userStatusEl.innerHTML = `
            <span><i class="fa-solid fa-circle-user text-accent"></i> Welcome, <strong>${currentUser.name}</strong></span>
            <button class="logout-btn" onclick="handleLogout()"><i class="fa-solid fa-right-from-bracket"></i> Logout</button>
        `;
        
        // Hide auth prompts and show/enable forms
        if (authPromptBooking) authPromptBooking.style.display = 'none';
        if (authPromptList) authPromptList.style.display = 'none';
        if (bookingFormFields) {
            // Enable inputs
            document.getElementById('confirm-booking-btn').disabled = false;
        }

        // Hide register/login option from menu or label it properly
        document.getElementById('nav-auth').innerHTML = '<i class="fa-solid fa-user-gear"></i> Account';
    } else {
        currentUser = null;
        userStatusEl.innerHTML = `
            <span class="text-muted"><i class="fa-solid fa-user-slash"></i> Not logged in</span>
        `;
        
        // Show auth prompts, disable booking
        if (authPromptBooking) authPromptBooking.style.display = 'flex';
        if (authPromptList) authPromptList.style.display = 'flex';
        if (bookingFormFields) {
            document.getElementById('confirm-booking-btn').disabled = true;
        }
        
        document.getElementById('nav-auth').innerHTML = '<i class="fa-solid fa-user-lock"></i> Login / Register';
    }
    
    prefillBookingForm();
}

function handleLogout() {
    localStorage.removeItem('hotel_user');
    showToast('Logged out successfully!', 'success');
    checkLoginStatus();
    switchSection('home-section');
}

function prefillBookingForm() {
    const nameInput = document.getElementById('booking-name');
    const emailInput = document.getElementById('booking-email');
    const phoneInput = document.getElementById('booking-phone');

    if (currentUser) {
        nameInput.value = currentUser.name;
        emailInput.value = currentUser.email;
        phoneInput.value = currentUser.phone || '';
    } else {
        nameInput.value = '';
        emailInput.value = '';
        phoneInput.value = '';
    }
}

// ============================================
// ROOMS AND RESERVATION DATA FETCHING
// ============================================
async function loadRooms() {
    const roomsGrid = document.getElementById('rooms-grid');
    const bookingRoomSelect = document.getElementById('booking-room');

    try {
        const response = await fetch(`${API_BASE}/rooms`);
        if (!response.ok) throw new Error('Failed to fetch rooms');
        
        roomsList = await response.json();
        
        // Populate Grid
        roomsGrid.innerHTML = '';
        // Populate Select option
        bookingRoomSelect.innerHTML = '<option value="" disabled selected>Select a room...</option>';

        roomsList.forEach(room => {
            // Grid Card
            const card = document.createElement('div');
            card.className = 'room-card';
            
            // Assign custom images based on room type
            let imgUrl = 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=500&q=80';
            if (room.type.toLowerCase() === 'suite') {
                imgUrl = 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=500&q=80';
            } else if (room.type.toLowerCase() === 'deluxe') {
                imgUrl = 'https://images.unsplash.com/photo-1611891404724-5f9924db900d?auto=format&fit=crop&w=500&q=80';
            } else if (room.type.toLowerCase() === 'family') {
                imgUrl = 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=500&q=80';
            }

            const availClass = room.availability ? 'badge-available' : 'badge-unavailable';
            const availText = room.availability ? 'Available' : 'Booked Out';
            const disableBtn = room.availability ? '' : 'disabled';

            card.innerHTML = `
                <div class="room-img-container">
                    <img class="room-img" src="${imgUrl}" alt="${room.name}">
                    <span class="room-badge ${availClass}">${availText}</span>
                </div>
                <div class="room-content">
                    <h3 class="room-title">${room.name}</h3>
                    <div class="room-meta">
                        <span class="room-type">${room.type}</span>
                        <span class="room-price">₹${parseFloat(room.price).toLocaleString('en-IN')}/night</span>
                    </div>
                    <p class="room-desc">${room.description || 'No description available.'}</p>
                    <button class="book-btn" ${disableBtn} onclick="selectRoomForBooking(${room.id})">
                        <i class="fa-solid fa-calendar-check"></i> ${room.availability ? 'Book Now' : 'Sold Out'}
                    </button>
                </div>
            `;
            roomsGrid.appendChild(card);

            // Select Dropdown option (only if available)
            if (room.availability) {
                const opt = document.createElement('option');
                opt.value = room.id;
                opt.textContent = `${room.name} (${room.type}) — ₹${parseFloat(room.price).toLocaleString('en-IN')}/night`;
                bookingRoomSelect.appendChild(opt);
            }
        });

    } catch (error) {
        console.error(error);
        roomsGrid.innerHTML = `
            <div class="no-bookings">
                <i class="fa-solid fa-triangle-exclamation" style="color: var(--error)"></i>
                <p>Failed to connect to the backend server. Make sure it is running at ${API_BASE.replace('/api', '')}</p>
            </div>
        `;
    }
}

function selectRoomForBooking(roomId) {
    if (!currentUser) {
        showToast('Please sign in or register to make a booking!', 'error');
        switchSection('auth-section');
        return;
    }
    
    switchSection('booking-section');
    const selectEl = document.getElementById('booking-room');
    selectEl.value = roomId;
}

// ============================================
// MY BOOKINGS
// ============================================
async function loadMyBookings() {
    const listContainer = document.getElementById('bookings-list');
    
    if (!currentUser) {
        listContainer.innerHTML = '';
        return;
    }

    listContainer.innerHTML = '<div class="loading-spinner"><i class="fa-solid fa-circle-notch fa-spin"></i> Fetching your reservations...</div>';

    try {
        const response = await fetch(`${API_BASE}/bookings/${currentUser.id}`);
        if (!response.ok) throw new Error('Failed to load reservations.');

        const bookings = await response.json();
        listContainer.innerHTML = '';

        if (bookings.length === 0) {
            listContainer.innerHTML = `
                <div class="no-bookings">
                    <i class="fa-solid fa-calendar-xmark"></i>
                    <h3>No Reservations Found</h3>
                    <p>You haven't booked any rooms yet. Head over to our rooms section to find your perfect stay!</p>
                </div>
            `;
            return;
        }

        bookings.forEach(booking => {
            const item = document.createElement('div');
            item.className = 'booking-item';
            
            // Format dates
            const checkInDate = new Date(booking.check_in).toLocaleDateString('en-US', { dateStyle: 'medium' });
            const checkOutDate = new Date(booking.check_out).toLocaleDateString('en-US', { dateStyle: 'medium' });
            const bookedOn = new Date(booking.created_at).toLocaleDateString('en-US', { dateStyle: 'short' });
            
            // Calculate nights
            const diffTime = Math.abs(new Date(booking.check_out) - new Date(booking.check_in));
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
            const totalPrice = parseFloat(booking.price) * diffDays;

            item.innerHTML = `
                <div class="booking-details">
                    <h3>${booking.room_name}</h3>
                    <div class="booking-meta-grid">
                        <span><i class="fa-solid fa-arrow-right-to-bracket"></i> Check-in: <strong>${checkInDate}</strong></span>
                        <span><i class="fa-solid fa-arrow-right-from-bracket"></i> Check-out: <strong>${checkOutDate}</strong></span>
                        <span><i class="fa-solid fa-users"></i> Guests: <strong>${booking.guests}</strong></span>
                        <span><i class="fa-solid fa-clock"></i> Booked on: ${bookedOn}</span>
                    </div>
                </div>
                <div class="booking-status">
                    <span class="status-badge status-${booking.status}">${booking.status}</span>
                    <span class="booking-price">₹${totalPrice.toLocaleString('en-IN')} <small style="font-weight: normal; font-size: 0.75rem; color: var(--text-muted)">(${diffDays} nights)</small></span>
                </div>
            `;
            listContainer.appendChild(item);
        });

    } catch (error) {
        console.error(error);
        listContainer.innerHTML = `
            <div class="no-bookings">
                <i class="fa-solid fa-triangle-exclamation" style="color: var(--error)"></i>
                <p>Could not load reservations. Please try again later.</p>
            </div>
        `;
    }
}

// ============================================
// FORM SUBMISSIONS & API CALLS
// ============================================
function setupFormListeners() {
    // 1. Login Form Submission
    const loginForm = document.getElementById('login-form');
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        try {
            const response = await fetch(`${API_BASE}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || 'Authentication failed');
            }

            // Save user info & update state
            localStorage.setItem('hotel_user', JSON.stringify(data.user));
            showToast('Login successful! Welcome back.', 'success');
            loginForm.reset();
            checkLoginStatus();
            switchSection('home-section');

        } catch (error) {
            showToast(error.message, 'error');
        }
    });

    // 2. Register Form Submission
    const registerForm = document.getElementById('register-form');
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const name = document.getElementById('register-name').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;
        const phone = document.getElementById('register-phone').value;

        if (password.length < 6) {
            showToast('Password must be at least 6 characters long', 'error');
            return;
        }

        try {
            const response = await fetch(`${API_BASE}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password, phone })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Registration failed');
            }

            showToast('Account created successfully! Logging in...', 'success');
            
            // Auto login with new user info
            const userObj = {
                id: data.userId,
                name: name,
                email: email,
                phone: phone || null
            };
            
            localStorage.setItem('hotel_user', JSON.stringify(userObj));
            registerForm.reset();
            checkLoginStatus();
            switchSection('home-section');

        } catch (error) {
            showToast(error.message, 'error');
        }
    });

    // 3. Booking Form Submission
    const bookingForm = document.getElementById('booking-form');
    bookingForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!currentUser) {
            showToast('Please login to complete booking.', 'error');
            switchSection('auth-section');
            return;
        }

        const roomId = document.getElementById('booking-room').value;
        const checkIn = document.getElementById('booking-checkin').value;
        const checkOut = document.getElementById('booking-checkout').value;
        const guests = document.getElementById('booking-guests').value;

        // Perform date validation
        const checkInDate = new Date(checkIn);
        const checkOutDate = new Date(checkOut);
        const today = new Date();
        today.setHours(0,0,0,0);

        if (checkInDate < today) {
            showToast('Check-in date cannot be in the past', 'error');
            return;
        }

        if (checkOutDate <= checkInDate) {
            showToast('Check-out date must be after check-in date', 'error');
            return;
        }

        try {
            const response = await fetch(`${API_BASE}/bookings`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: currentUser.id,
                    room_id: roomId,
                    check_in: checkIn,
                    check_out: checkOut,
                    guests: guests
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to complete reservation');
            }

            showToast('Room booked successfully!', 'success');
            bookingForm.reset();
            
            // Reload room status & navigate to bookings list
            loadRooms();
            switchSection('bookings-list-section');

        } catch (error) {
            showToast(error.message, 'error');
        }
    });
}

// ============================================
// TOAST NOTIFICATIONS
// ============================================
function showToast(message, type = 'info') {
    toastEl.textContent = message;
    toastEl.className = `toast ${type}`;
    
    // Add appropriate icon
    const icon = document.createElement('i');
    if (type === 'success') {
        icon.className = 'fa-solid fa-circle-check';
    } else if (type === 'error') {
        icon.className = 'fa-solid fa-circle-exclamation';
    } else {
        icon.className = 'fa-solid fa-circle-info';
    }
    toastEl.prepend(icon);

    toastEl.classList.remove('hidden');

    setTimeout(() => {
        toastEl.classList.add('hidden');
    }, 4000);
}
