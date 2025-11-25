document.addEventListener("DOMContentLoaded", () => {
    loadHostels();
});

// Global variables for booking system
let currentHostel = null;
let selectedRoomType = null;

async function loadHostels() {
    const container = document.getElementById("hostelsContainer");
    container.innerHTML = "<p>Loading hostels...</p>";

    try {
        const response = await fetch("../backend/get_hostels.php");
        const data = await response.json();

        if (!data.success || !data.hostels.length) {
            container.innerHTML = "<p>No hostels available yet.</p>";
            return;
        }

        container.innerHTML = "";

        // Sort: Vacant first
        const sortedHostels = data.hostels.sort((a, b) => {
            if (a.vacancy_status === "Vacant" && b.vacancy_status !== "Vacant") return -1;
            if (a.vacancy_status !== "Vacant" && b.vacancy_status === "Vacant") return 1;
            return 0;
        });

        sortedHostels.forEach(hostel => {
            const div = document.createElement("div");
            div.classList.add("hostel-card");

            // Add a class for booked hostels
            const isBooked = hostel.vacancy_status !== "Vacant";
            if (isBooked) div.classList.add("booked");

            // Generate price range
            const priceRange = generatePriceRange(hostel.room_types);

            div.innerHTML = `
                <div class="hostel-main-display">
                    <img src="../backend/${hostel.main_image_path}" alt="${hostel.name}" class="hostel-main-img">
                    <div class="hostel-overlay">
                        <!-- NAME AT THE TOP -->
                        <div class="hostel-name-top">${hostel.name}</div>
                        
                        <!-- LOCATION IN THE MIDDLE -->
                        <div class="hostel-location-middle">📍 ${hostel.location}</div>
                        
                        <!-- ACTIONS AT THE BOTTOM -->
                        <div class="hostel-actions-bottom">
                            ${!isBooked ? 
                                `<button class="book-btn-main" onclick="openBookingModal(${hostel.id})">Book Now</button>` : 
                                `<span class="booked-label-main">Fully Booked</span>`
                            }
                            <button class="view-images-btn" onclick="viewHostelDetails(${hostel.id})">
                                View All ${hostel.total_images} Images
                            </button>
                        </div>
                    </div>
                </div>
                
                <!-- Quick details below the image -->
                <div class="hostel-quick-details-below">
                    <span class="price-range">KSH ${priceRange.min} - ${priceRange.max}/semester</span>
                    <span class="total-rooms">${hostel.total_rooms} rooms</span>
                </div>
            `;

            container.appendChild(div);
        });

    } catch (err) {
        container.innerHTML = `<p>Error loading hostels: ${err.message}</p>`;
        console.error(err);
    }
}

// Generate price range from room types
function generatePriceRange(roomTypes) {
    if (!roomTypes || roomTypes.length === 0) {
        return { min: 0, max: 0 };
    }
    
    const prices = roomTypes.map(room => room.price_per_semester);
    return {
        min: Math.min(...prices),
        max: Math.max(...prices)
    };
}

// Get icon for room type
function getRoomTypeIcon(roomType) {
    const icons = {
        'Bed Seater': '🛏️',
        'Single Room': '🚪',
        'Spacious Room': '🏠'
    };
    return icons[roomType] || '🏢';
}

// View hostel details with all images
async function viewHostelDetails(hostelId) {
    try {
        const response = await fetch("../backend/get_hostels.php");
        const data = await response.json();

        if (!data.success) {
            alert("Error loading hostel details");
            return;
        }

        const hostel = data.hostels.find(h => h.id === hostelId);
        if (!hostel) {
            alert("Hostel not found");
            return;
        }

        const modalContent = document.getElementById("hostelDetails");
        const isBooked = hostel.vacancy_status !== "Vacant";

        // Create image gallery HTML using all_images array
        let galleryHTML = '';
        
        hostel.all_images.forEach((image, index) => {
            const isMainImage = image.type === 'main';
            galleryHTML += `
                <div class="image-thumbnail">
                    <img src="../backend/${image.path}" 
                         alt="${isMainImage ? 'Main hostel image' : 'Additional image ' + image.index}" 
                         class="modal-image ${index === 0 ? 'selected-image' : ''}"
                         onclick="selectImage(this, '../backend/${image.path}')">
                    <div class="image-label">${isMainImage ? 'Main' : 'Img ' + image.index}</div>
                </div>
            `;
        });

        // Generate room types details
        const roomTypesHTML = generateRoomTypesDetails(hostel.room_types);

        modalContent.innerHTML = `
            <!-- HOSTEL NAME AT THE TOP -->
            <div class="hostel-header">
                <h2>${hostel.name}</h2>
                <div class="hostel-status">
                    ${isBooked ? '<span class="booked-label">🔒 Fully Booked</span>' : '<span class="vacant-label">✅ Rooms Available</span>'}
                    <span class="image-badge">📸 ${hostel.total_images} Images</span>
                    <span class="rooms-badge">🏠 ${hostel.total_rooms} Total Rooms</span>
                </div>
            </div>
            
            <!-- ALL IMAGES IN THE MIDDLE -->
            <div class="images-section-main">
                <div class="main-image-container">
                    <img id="mainDisplayImage" src="../backend/${hostel.main_image_path}" 
                         alt="Main image of ${hostel.name}" class="main-image">
                </div>
                
                <div class="image-gallery-container">
                    <h3>All Images (${hostel.total_images})</h3>
                    <p class="gallery-instruction">Click any thumbnail to view larger</p>
                    <div class="modal-gallery">
                        ${galleryHTML}
                    </div>
                </div>
            </div>

            <!-- ROOM TYPES AND PRICING -->
            <div class="room-types-section">
                <h3>🏠 Room Types & Pricing</h3>
                <div class="room-types-grid">
                    ${roomTypesHTML}
                </div>
            </div>

            <!-- HOSTEL DETAILS BELOW IMAGES -->
            <div class="details-section-main">
                <h3>📋 Hostel Information</h3>
                <div class="details-grid">
                    <div class="detail-item">
                        <strong>📍 Location:</strong>
                        <span>${hostel.location}</span>
                    </div>
                    
                    <div class="detail-item">
                        <strong>👤 Landlord:</strong>
                        <span>${hostel.landlord_name}</span>
                    </div>
                    
                    <div class="detail-item">
                        <strong>📞 Contact:</strong>
                        <span>${hostel.phone_number}</span>
                    </div>
                    
                    <div class="detail-item">
                        <strong>💳 Payment Method:</strong>
                        <span>${hostel.payment_method}</span>
                    </div>
                    
                    <div class="detail-item">
                        <strong>🔢 Payment Details:</strong>
                        <span>${hostel.payment_details}</span>
                    </div>
                </div>
            </div>

            <!-- BOOK BUTTON AT THE BOTTOM -->
            ${!isBooked ? `
                <div class="booking-section-bottom">
                    <button class="book-btn-large" onclick="openBookingModal(${hostel.id})">
                        📖 Book ${hostel.name} Now - From KSH ${hostel.min_price}/Semester
                    </button>
                    <p class="booking-note">Choose from ${hostel.total_rooms} available rooms across ${hostel.room_types.length} room types</p>
                </div>
            ` : `
                <div class="booked-section-bottom">
                    <div class="booked-message">
                        <span class="booked-icon">🔒</span>
                        <span>This hostel is currently fully booked. Please check back later.</span>
                    </div>
                </div>
            `}
        `;

        // Show modal
        document.getElementById("hostelModal").style.display = "block";
        
    } catch (err) {
        console.error("Error loading hostel details:", err);
        alert("Error loading hostel details");
    }
}

// Generate detailed room types HTML
function generateRoomTypesDetails(roomTypes) {
    if (!roomTypes || roomTypes.length === 0) return '<p>No room types available</p>';
    
    return roomTypes.map(room => `
        <div class="room-type-card ${room.rooms_available === 0 ? 'sold-out' : ''}">
            <div class="room-type-header">
                <span class="room-type-icon">${getRoomTypeIcon(room.type)}</span>
                <h4>${room.type}</h4>
                ${room.rooms_available === 0 ? '<span class="sold-out-badge">Sold Out</span>' : ''}
            </div>
            <div class="room-type-details">
                <div class="room-availability">
                    <strong>Available:</strong> ${room.rooms_available} rooms
                </div>
                <div class="room-price">
                    <strong>Price:</strong> KSH ${room.price_per_semester} per semester
                </div>
            </div>
            ${room.rooms_available > 0 ? `
                <button class="select-room-btn" onclick="selectRoomForBooking('${room.type}', ${room.price_per_semester}, ${room.rooms_available})">
                    Select ${room.type}
                </button>
            ` : ''}
        </div>
    `).join('');
}

// Select room type for booking from hostel details modal
function selectRoomForBooking(roomType, price, available) {
    if (available === 0) {
        alert('This room type is sold out. Please select another room type.');
        return;
    }
    
    // Close the hostel details modal
    closeModal();
    
    // Open booking modal with pre-selected room
    const hostelId = currentHostel ? currentHostel.id : getHostelIdFromDetails();
    if (hostelId) {
        openBookingModal(hostelId, roomType);
    }
}

// Get hostel ID from details modal (helper function)
function getHostelIdFromDetails() {
    // This would need to be implemented based on your modal structure
    // For now, we'll rely on the global currentHostel
    return currentHostel ? currentHostel.id : null;
}

// Select image in gallery
function selectImage(clickedImage, imagePath) {
    // Remove selected class from all images
    document.querySelectorAll('.modal-image').forEach(img => {
        img.classList.remove('selected-image');
    });
    
    // Add selected class to clicked image
    clickedImage.classList.add('selected-image');
    
    // Update main display image
    document.getElementById('mainDisplayImage').src = imagePath;
}

// ==================== BOOKING SYSTEM FUNCTIONS ====================

// Enhanced booking modal function
function openBookingModal(hostelId, preSelectedRoom = null) {
    closeModal(); // Close any existing modals
    
    // Show loading state
    const loadingHTML = `
        <div class="booking-modal-overlay" id="bookingModal">
            <div class="booking-modal-content">
                <div class="booking-modal-header">
                    <h2>📖 Book Hostel</h2>
                    <span class="close-booking-modal" onclick="closeBookingModal()">&times;</span>
                </div>
                <div class="booking-modal-body" style="text-align: center; padding: 50px;">
                    <div class="loading-spinner">Loading hostel details...</div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', loadingHTML);
    
    // Fetch hostel data and show booking form
    loadHostelForBooking(hostelId, preSelectedRoom);
}

// Load hostel data for booking
async function loadHostelForBooking(hostelId, preSelectedRoom = null) {
    try {
        const response = await fetch("../backend/get_hostels.php");
        const data = await response.json();

        if (!data.success) {
            throw new Error('Failed to load hostel details');
        }

        const hostel = data.hostels.find(h => h.id == hostelId);
        if (!hostel) {
            throw new Error('Hostel not found');
        }
        
        currentHostel = hostel;
        selectedRoomType = null;
        
        showBookingForm(hostel, preSelectedRoom);
        
    } catch (error) {
        console.error('Error loading hostel:', error);
        showBookingError('Failed to load hostel details: ' + error.message);
    }
}

// Show booking form with hostel details
function showBookingForm(hostel, preSelectedRoom = null) {
    const bookingModal = document.getElementById('bookingModal');
    if (!bookingModal) return;

    bookingModal.querySelector('.booking-modal-body').innerHTML = `
        <!-- Hostel Information -->
        <div class="booking-hostel-info">
            <div class="hostel-basic-details">
                <h3>${hostel.name}</h3>
                <p class="hostel-location">📍 ${hostel.location}</p>
                <div class="hostel-quick-info">
                    <span class="price-range">KSH ${hostel.min_price} - ${hostel.max_price}/semester</span>
                    <span class="total-rooms">${hostel.total_rooms} rooms available</span>
                </div>
            </div>
        </div>

        <!-- Error and Success Messages -->
        <div id="bookingErrorMessage" class="booking-error-message" style="display: none;"></div>
        <div id="bookingSuccessMessage" class="booking-success-message" style="display: none;"></div>

        <!-- Student Information Form -->
        <form id="bookingForm" class="booking-form">
            <div class="form-group">
                <label for="studentName">👤 Full Name *</label>
                <input type="text" id="studentName" name="studentName" required 
                       placeholder="Enter your full name" maxlength="100">
            </div>

            <div class="form-group">
                <label for="yearOfStudy">📚 Year of Study *</label>
                <select id="yearOfStudy" name="yearOfStudy" required>
                    <option value="">Select year of study</option>
                    <option value="1">First Year</option>
                    <option value="2">Second Year</option>
                    <option value="3">Third Year</option>
                    <option value="4">Fourth Year</option>
                    <option value="5">Fifth Year</option>
                </select>
            </div>

            <div class="form-group">
                <label for="periodOfStay">📅 Period of Stay *</label>
                <select id="periodOfStay" name="periodOfStay" required>
                    <option value="">Select period</option>
                    <option value="One Semester">One Semester</option>
                </select>
            </div>

            <!-- Room Selection -->
            <div class="room-selection-section">
                <h3>🏠 Select Room Type</h3>
                <p class="room-selection-note">Choose your preferred room type. Prices are per semester.</p>
                <div class="room-options-grid" id="roomOptionsGrid">
                    ${generateRoomOptions(hostel.room_types)}
                </div>
            </div>

            <!-- Selected Room Summary -->
            <div id="selectedRoomSummary" class="selected-room-summary" style="display: none;">
                <h4>Selected Room</h4>
                <div class="selected-room-details">
                    <span id="selectedRoomType"></span>
                    <span id="selectedRoomPrice" class="selected-price"></span>
                </div>
            </div>

            <div class="booking-actions">
                <button type="button" class="cancel-booking-btn" onclick="closeBookingModal()">
                    Cancel
                </button>
                <button type="submit" class="confirm-booking-btn" id="confirmBookingBtn" disabled>
                    Confirm Booking
                </button>
            </div>
        </form>
    `;
    
    // Add event listeners
    document.getElementById('bookingForm').addEventListener('submit', handleBookingSubmit);
    initializeRoomSelection();
    
    // Pre-select room if specified
    if (preSelectedRoom) {
        setTimeout(() => {
            const roomCard = document.querySelector(`[data-type="${preSelectedRoom}"]`);
            if (roomCard && !roomCard.classList.contains('sold-out')) {
                roomCard.click();
            }
        }, 100);
    }
}

// Generate room options for booking
function generateRoomOptions(roomTypes) {
    if (!roomTypes || roomTypes.length === 0) {
        return '<p class="no-rooms">No rooms available for booking.</p>';
    }

    return roomTypes.map(room => `
        <div class="room-option-card ${room.rooms_available === 0 ? 'sold-out' : ''}" 
             data-type="${room.type}"
             data-price="${room.price_per_semester}"
             data-available="${room.rooms_available}">
            <div class="room-option-header">
                <span class="room-type-name">${room.type}</span>
                <span class="room-type-price">KSH ${room.price_per_semester}</span>
            </div>
            <div class="room-option-availability">
                ${room.rooms_available > 0 ? 
                  `${room.rooms_available} room${room.rooms_available !== 1 ? 's' : ''} available` : 
                  '<span class="sold-out-badge">Sold Out</span>'
                }
            </div>
            ${room.rooms_available > 0 ? '<div class="room-select-indicator">✓</div>' : ''}
        </div>
    `).join('');
}

// Initialize room selection
function initializeRoomSelection() {
    const roomCards = document.querySelectorAll('.room-option-card:not(.sold-out)');
    
    roomCards.forEach(card => {
        card.addEventListener('click', function() {
            const roomType = this.getAttribute('data-type');
            const price = parseFloat(this.getAttribute('data-price'));
            const available = parseInt(this.getAttribute('data-available'));
            
            selectRoom(roomType, price, available);
        });
    });
}

// Select room function
function selectRoom(roomType, price, available) {
    if (available === 0) return;

    // Remove selected class from all rooms
    document.querySelectorAll('.room-option-card').forEach(room => {
        room.classList.remove('selected');
    });

    // Add selected class to clicked room
    const selectedRoom = document.querySelector(`[data-type="${roomType}"]`);
    if (selectedRoom) {
        selectedRoom.classList.add('selected');
    }

    selectedRoomType = {
        type: roomType,
        price: price,
        available: available
    };

    // Update selected room summary
    const summary = document.getElementById('selectedRoomSummary');
    summary.style.display = 'block';
    document.getElementById('selectedRoomType').textContent = roomType;
    document.getElementById('selectedRoomPrice').textContent = `KSH ${price}`;

    // Enable booking button
    document.getElementById('confirmBookingBtn').disabled = false;
}

// Handle booking form submission
async function handleBookingSubmit(e) {
    e.preventDefault();

    if (!selectedRoomType) {
        showBookingError('Please select a room type');
        return;
    }

    if (selectedRoomType.available === 0) {
        showBookingError('Selected room type is no longer available');
        return;
    }

    const formData = {
        hostelId: currentHostel.id,
        studentName: document.getElementById('studentName').value.trim(),
        yearOfStudy: document.getElementById('yearOfStudy').value,
        periodOfStay: document.getElementById('periodOfStay').value,
        roomType: selectedRoomType.type,
        price: selectedRoomType.price
    };

    // Validate form
    if (!formData.studentName || !formData.yearOfStudy || !formData.periodOfStay) {
        showBookingError('Please fill in all required fields');
        return;
    }

    if (formData.studentName.length < 2) {
        showBookingError('Please enter a valid name (at least 2 characters)');
        return;
    }

    await submitBooking(formData);
}

// Submit booking to backend
async function submitBooking(bookingData) {
    try {
        // Show loading state
        const confirmBtn = document.getElementById('confirmBookingBtn');
        confirmBtn.disabled = true;
        confirmBtn.textContent = 'Processing...';
        confirmBtn.style.opacity = '0.7';

        const response = await fetch('../backend/book_hostel.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(bookingData)
        });

        const result = await response.json();

        if (result.success) {
            showBookingSuccess(`
                ✅ Booking Successful!<br><br>
                <strong>Booking Reference:</strong> ${result.bookingReference}<br>
                <strong>Hostel:</strong> ${result.hostelName}<br>
                <strong>Room Type:</strong> ${result.roomType}<br>
                <strong>Price:</strong> KSH ${result.price}<br><br>
                Your room has been reserved successfully!
            `);
            
            // Disable form and show confirmation
            document.getElementById('bookingForm').style.display = 'none';
            
            // Reload hostels to update availability after delay
            setTimeout(() => {
                loadHostels();
                closeBookingModal();
            }, 3000);
            
        } else {
            throw new Error(result.message || 'Booking failed. Please try again.');
        }

    } catch (error) {
        console.error('Booking error:', error);
        showBookingError(error.message);
        
        // Re-enable form
        const confirmBtn = document.getElementById('confirmBookingBtn');
        confirmBtn.disabled = false;
        confirmBtn.textContent = 'Confirm Booking';
        confirmBtn.style.opacity = '1';
    }
}

// Show booking error message
function showBookingError(message) {
    const errorDiv = document.getElementById('bookingErrorMessage');
    errorDiv.innerHTML = message;
    errorDiv.style.display = 'block';
    
    // Scroll to error message
    errorDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    
    // Hide after 8 seconds
    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 8000);
}

// Show booking success message
function showBookingSuccess(message) {
    const successDiv = document.getElementById('bookingSuccessMessage');
    successDiv.innerHTML = message;
    successDiv.style.display = 'block';
    
    // Scroll to success message
    successDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// Close booking modal
function closeBookingModal() {
    const modal = document.getElementById('bookingModal');
    if (modal) {
        modal.remove();
    }
    currentHostel = null;
    selectedRoomType = null;
}

// ==================== EXISTING FUNCTIONS ====================

function closeModal() {
    const modal = document.getElementById("hostelModal");
    if (modal) {
        modal.style.display = "none";
    }
    const hostelDetails = document.getElementById("hostelDetails");
    if (hostelDetails) {
        hostelDetails.innerHTML = "";
    }
}

function searchHostels() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const hostelCards = document.querySelectorAll('.hostel-card');
    
    hostelCards.forEach(card => {
        const hostelName = card.querySelector('.hostel-name-top').textContent.toLowerCase();
        const hostelLocation = card.querySelector('.hostel-location-middle').textContent.toLowerCase();
        
        if (hostelName.includes(searchTerm) || hostelLocation.includes(searchTerm)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// ==================== STYLES ====================

// Updated CSS with booking modal styles
const additionalStyles = `
    /* Existing hostel card styles remain the same */
    .hostel-card {
        margin-bottom: 30px;
        border-radius: 15px;
        overflow: hidden;
        box-shadow: 0 4px 20px rgba(0,0,0,0.1);
        transition: transform 0.3s ease, box-shadow 0.3s ease;
        background: white;
    }
    
    .hostel-card:hover {
        transform: translateY(-5px);
        box-shadow: 0 8px 30px rgba(0,0,0,0.15);
    }
    
    .hostel-card.booked {
        opacity: 0.8;
    }
    
    .hostel-main-display {
        position: relative;
        height: 400px;
        overflow: hidden;
    }
    
    .hostel-main-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.3s ease;
    }
    
    .hostel-card:hover .hostel-main-img {
        transform: scale(1.05);
    }
    
    .hostel-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(
            to bottom,
            rgba(0,0,0,0.3) 0%,
            rgba(0,0,0,0.2) 20%,
            rgba(0,0,0,0.2) 70%,
            rgba(0,0,0,0.4) 100%
        );
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 20px;
        color: white;
    }
    
    /* NAME AT THE TOP */
    .hostel-name-top {
        font-size: 28px;
        font-weight: bold;
        text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
        text-align: center;
        margin-top: 10px;
    }
    
    /* LOCATION IN THE MIDDLE */
    .hostel-location-middle {
        font-size: 20px;
        text-align: center;
        text-shadow: 1px 1px 3px rgba(0,0,0,0.5);
        font-weight: 600;
        margin: auto 0;
    }
    
    /* ACTIONS AT THE BOTTOM */
    .hostel-actions-bottom {
        display: flex;
        gap: 15px;
        flex-wrap: wrap;
        justify-content: center;
        margin-bottom: 20px;
    }
    
    /* Quick details below image */
    .hostel-quick-details-below {
        padding: 15px 20px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        background: #f8f9fa;
        border-top: 1px solid #e9ecef;
    }
    
    .price-range {
        font-weight: bold;
        color: #27ae60;
        font-size: 16px;
    }
    
    .total-rooms {
        background: #3498db;
        color: white;
        padding: 5px 12px;
        border-radius: 15px;
        font-size: 14px;
        font-weight: 600;
    }
    
    .book-btn-main {
        background: #27ae60;
        color: white;
        border: none;
        padding: 12px 25px;
        border-radius: 25px;
        font-size: 16px;
        font-weight: bold;
        cursor: pointer;
        transition: all 0.3s ease;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        min-width: 120px;
    }
    
    .book-btn-main:hover {
        background: #219a52;
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(0,0,0,0.3);
    }
    
    .booked-label-main {
        background: #e74c3c;
        color: white;
        padding: 12px 25px;
        border-radius: 25px;
        font-size: 16px;
        font-weight: bold;
        display: inline-block;
        min-width: 120px;
        text-align: center;
    }
    
    .view-images-btn {
        background: rgba(255,255,255,0.2);
        color: white;
        border: 2px solid white;
        padding: 12px 25px;
        border-radius: 25px;
        font-size: 16px;
        font-weight: bold;
        cursor: pointer;
        transition: all 0.3s ease;
        backdrop-filter: blur(10px);
        min-width: 120px;
    }
    
    .view-images-btn:hover {
        background: white;
        color: #333;
        transform: translateY(-2px);
    }

    /* KEEP ALL THE EXISTING MODAL STYLES - THEY STAY THE SAME */
    .room-types-section {
        background: white;
        padding: 25px;
        border-radius: 10px;
        margin-bottom: 20px;
        border: 1px solid #e9ecef;
        box-shadow: 0 2px 10px rgba(0,0,0,0.05);
    }
    
    .room-types-section h3 {
        color: #2c3e50;
        margin-bottom: 20px;
        font-size: 22px;
        border-bottom: 2px solid #3498db;
        padding-bottom: 10px;
    }
    
    .room-types-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        gap: 20px;
    }
    
    .room-type-card {
        background: #f8f9fa;
        padding: 20px;
        border-radius: 10px;
        border: 2px solid #e9ecef;
        transition: all 0.3s ease;
    }
    
    .room-type-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 15px rgba(0,0,0,0.1);
    }
    
    .room-type-card.sold-out {
        opacity: 0.7;
        background: #f5f5f5;
    }
    
    .room-type-header {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 15px;
    }
    
    .room-type-icon {
        font-size: 24px;
    }
    
    .room-type-header h4 {
        margin: 0;
        color: #2c3e50;
        flex: 1;
    }
    
    .sold-out-badge {
        background: #e74c3c;
        color: white;
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: bold;
    }
    
    .room-type-details {
        margin-bottom: 15px;
    }
    
    .room-availability, .room-price {
        margin: 8px 0;
        color: #555;
    }
    
    .select-room-btn {
        background: #27ae60;
        color: white;
        border: none;
        padding: 10px 20px;
        border-radius: 6px;
        cursor: pointer;
        font-weight: 600;
        transition: all 0.3s ease;
        width: 100%;
    }
    
    .select-room-btn:hover {
        background: #219a52;
        transform: translateY(-1px);
    }
    
    .image-thumbnail {
        position: relative;
        text-align: center;
    }
    
    .image-label {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        background: rgba(0,0,0,0.7);
        color: white;
        padding: 2px 4px;
        font-size: 10px;
        border-bottom-left-radius: 5px;
        border-bottom-right-radius: 5px;
    }
    
    .hostel-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
        padding-bottom: 15px;
        border-bottom: 2px solid #3498db;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 20px;
        border-radius: 10px;
        margin: -10px -10px 20px -10px;
    }
    
    .hostel-header h2 {
        margin: 0;
        font-size: 28px;
        font-weight: bold;
    }
    
    .hostel-status {
        display: flex;
        gap: 10px;
        align-items: center;
    }
    
    .image-badge {
        background: rgba(255,255,255,0.2);
        color: white;
        padding: 8px 15px;
        border-radius: 20px;
        font-size: 14px;
        font-weight: bold;
        backdrop-filter: blur(10px);
    }
    
    .rooms-badge {
        background: rgba(52, 152, 219, 0.2);
        color: #2c3e50;
        padding: 8px 15px;
        border-radius: 20px;
        font-size: 14px;
        font-weight: bold;
    }
    
    .images-section-main {
        background: #f8f9fa;
        padding: 25px;
        border-radius: 10px;
        margin-bottom: 20px;
        border: 1px solid #e9ecef;
    }
    
    .main-image-container {
        text-align: center;
        margin-bottom: 20px;
    }
    
    .main-image {
        width: 100%;
        max-width: 600px;
        height: 300px;
        object-fit: cover;
        border-radius: 10px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.1);
    }
    
    .image-gallery-container h3 {
        color: #2c3e50;
        margin-bottom: 10px;
        font-size: 20px;
    }
    
    .gallery-instruction {
        color: #7f8c8d;
        font-style: italic;
        margin-bottom: 15px;
    }
    
    .modal-gallery {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
        gap: 12px;
        max-height: 300px;
        overflow-y: auto;
        padding: 10px;
        background: white;
        border-radius: 8px;
        border: 1px solid #ddd;
    }
    
    .details-section-main {
        background: white;
        padding: 25px;
        border-radius: 10px;
        margin-bottom: 20px;
        border: 1px solid #e9ecef;
        box-shadow: 0 2px 10px rgba(0,0,0,0.05);
    }
    
    .details-section-main h3 {
        color: #2c3e50;
        margin-bottom: 20px;
        font-size: 22px;
        border-bottom: 2px solid #3498db;
        padding-bottom: 10px;
    }
    
    .details-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 15px;
    }
    
    .detail-item {
        display: flex;
        align-items: flex-start;
        padding: 12px;
        background: #f8f9fa;
        border-radius: 8px;
        border-left: 4px solid #3498db;
    }
    
    .detail-item strong {
        min-width: 140px;
        color: #2c3e50;
        font-weight: 600;
    }
    
    .detail-item span {
        color: #555;
        flex: 1;
    }
    
    .booking-section-bottom {
        text-align: center;
        padding: 25px;
        background: linear-gradient(135deg, #27ae60, #2ecc71);
        border-radius: 10px;
        margin-top: 10px;
    }
    
    .booked-section-bottom {
        text-align: center;
        padding: 25px;
        background: linear-gradient(135deg, #e74c3c, #c0392b);
        border-radius: 10px;
        margin-top: 10px;
        color: white;
    }
    
    .book-btn-large {
        background: white;
        color: #27ae60;
        border: none;
        padding: 15px 30px;
        font-size: 18px;
        font-weight: bold;
        border-radius: 50px;
        cursor: pointer;
        transition: all 0.3s ease;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
    }
    
    .book-btn-large:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(0,0,0,0.3);
    }
    
    .booking-note {
        color: white;
        margin-top: 10px;
        font-size: 14px;
        opacity: 0.9;
    }
    
    .booked-message {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        font-size: 16px;
        font-weight: 500;
    }
    
    .booked-icon {
        font-size: 24px;
    }
    
    .modal-image {
        width: 100%;
        height: 80px;
        object-fit: cover;
        border-radius: 5px;
        cursor: pointer;
        transition: all 0.3s ease;
        border: 2px solid transparent;
    }
    
    .modal-image:hover {
        transform: scale(1.05);
        border-color: #3498db;
    }
    
    .selected-image {
        border: 3px solid #e74c3c !important;
        transform: scale(1.05);
    }
    
    /* ==================== BOOKING MODAL STYLES ==================== */
    .booking-modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
        padding: 20px;
    }

    .booking-modal-content {
        background: white;
        border-radius: 15px;
        width: 100%;
        max-width: 600px;
        max-height: 90vh;
        overflow-y: auto;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    }

    .booking-modal-header {
        background: linear-gradient(135deg, #27ae60, #2ecc71);
        color: white;
        padding: 25px;
        border-radius: 15px 15px 0 0;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .booking-modal-header h2 {
        margin: 0;
        font-size: 1.8em;
    }

    .close-booking-modal {
        font-size: 2em;
        cursor: pointer;
        background: none;
        border: none;
        color: white;
        padding: 0;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        transition: background 0.3s ease;
    }

    .close-booking-modal:hover {
        background: rgba(255, 255, 255, 0.2);
    }

    .booking-modal-body {
        padding: 30px;
    }

    .booking-hostel-info {
        background: #f8f9fa;
        padding: 20px;
        border-radius: 10px;
        margin-bottom: 25px;
        border-left: 4px solid #27ae60;
    }

    .hostel-basic-details h3 {
        margin: 0 0 10px 0;
        color: #2c3e50;
        font-size: 1.4em;
    }

    .hostel-location {
        color: #7f8c8d;
        margin: 0 0 15px 0;
        font-size: 1.1em;
    }

    .hostel-quick-info {
        display: flex;
        gap: 15px;
        flex-wrap: wrap;
    }

    .booking-hostel-info .price-range, .booking-hostel-info .total-rooms {
        background: white;
        padding: 8px 15px;
        border-radius: 20px;
        font-weight: 600;
        font-size: 0.9em;
    }

    .booking-hostel-info .price-range {
        color: #27ae60;
        border: 1px solid #27ae60;
    }

    .booking-hostel-info .total-rooms {
        color: #3498db;
        border: 1px solid #3498db;
    }

    .booking-form {
        display: grid;
        gap: 20px;
    }

    .booking-form .form-group {
        display: flex;
        flex-direction: column;
    }

    .booking-form .form-group label {
        font-weight: bold;
        color: #2c3e50;
        margin-bottom: 8px;
        font-size: 1em;
    }

    .booking-form .form-group input,
    .booking-form .form-group select {
        padding: 12px 15px;
        border: 2px solid #e9ecef;
        border-radius: 8px;
        font-size: 16px;
        transition: border-color 0.3s ease;
    }

    .booking-form .form-group input:focus,
    .booking-form .form-group select:focus {
        outline: none;
        border-color: #27ae60;
    }

    .room-selection-section {
        background: #f8f9fa;
        padding: 20px;
        border-radius: 10px;
        margin: 20px 0;
    }

    .room-selection-section h3 {
        margin: 0 0 10px 0;
        color: #2c3e50;
    }

    .room-selection-note {
        color: #7f8c8d;
        margin: 0 0 15px 0;
        font-size: 0.9em;
    }

    .room-options-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 15px;
    }

    .room-option-card {
        border: 2px solid #e9ecef;
        border-radius: 8px;
        padding: 15px;
        cursor: pointer;
        transition: all 0.3s ease;
        background: white;
        position: relative;
    }

    .room-option-card:hover:not(.sold-out) {
        border-color: #3498db;
        transform: translateY(-2px);
    }

    .room-option-card.selected {
        border-color: #27ae60;
        background: #f0fff4;
    }

    .room-option-card.sold-out {
        opacity: 0.6;
        cursor: not-allowed;
        background: #f5f5f5;
    }

    .room-option-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 10px;
    }

    .room-type-name {
        font-weight: bold;
        color: #2c3e50;
        font-size: 1.1em;
    }

    .room-type-price {
        color: #27ae60;
        font-weight: bold;
        font-size: 1.1em;
    }

    .room-option-availability {
        color: #7f8c8d;
        font-size: 0.9em;
    }

    .room-select-indicator {
        position: absolute;
        top: -8px;
        right: -8px;
        background: #27ae60;
        color: white;
        width: 25px;
        height: 25px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.8em;
        opacity: 0;
        transition: opacity 0.3s ease;
    }

    .room-option-card.selected .room-select-indicator {
        opacity: 1;
    }

    .selected-room-summary {
        background: #e8f5e8;
        padding: 15px;
        border-radius: 8px;
        border-left: 4px solid #27ae60;
    }

    .selected-room-summary h4 {
        margin: 0 0 10px 0;
        color: #2c3e50;
    }

    .selected-room-details {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .selected-price {
        font-weight: bold;
        color: #27ae60;
        font-size: 1.1em;
    }

    .booking-actions {
        display: flex;
        gap: 15px;
        justify-content: flex-end;
        margin-top: 25px;
    }

    .cancel-booking-btn {
        background: #95a5a6;
        color: white;
        border: none;
        padding: 12px 25px;
        border-radius: 6px;
        font-size: 1em;
        font-weight: bold;
        cursor: pointer;
        transition: all 0.3s ease;
    }

    .cancel-booking-btn:hover {
        background: #7f8c8d;
    }

    .confirm-booking-btn {
        background: #27ae60;
        color: white;
        border: none;
        padding: 12px 25px;
        border-radius: 6px;
        font-size: 1em;
        font-weight: bold;
        cursor: pointer;
        transition: all 0.3s ease;
    }

    .confirm-booking-btn:hover:not(:disabled) {
        background: #219a52;
        transform: translateY(-2px);
    }

    .confirm-booking-btn:disabled {
        background: #bdc3c7;
        cursor: not-allowed;
        transform: none;
    }

    .booking-error-message {
        background: #e74c3c;
        color: white;
        padding: 15px;
        border-radius: 8px;
        margin-bottom: 20px;
        text-align: center;
    }

    .booking-success-message {
        background: #27ae60;
        color: white;
        padding: 15px;
        border-radius: 8px;
        margin-bottom: 20px;
        text-align: center;
    }

    .booking-success-message strong {
        color: #fff;
        font-weight: 600;
    }

    .no-rooms {
        text-align: center;
        color: #7f8c8d;
        font-style: italic;
        padding: 20px;
    }

    .loading-spinner {
        padding: 40px;
        color: #7f8c8d;
        font-size: 1.1em;
    }

    @media (max-width: 768px) {
        .hostel-main-display {
            height: 300px;
        }
        
        .hostel-overlay {
            padding: 15px;
        }
        
        .hostel-name-top {
            font-size: 22px;
            margin-top: 5px;
        }
        
        .hostel-location-middle {
            font-size: 16px;
        }
        
        .hostel-actions-bottom {
            flex-direction: column;
            gap: 10px;
        }
        
        .hostel-quick-details-below {
            flex-direction: column;
            gap: 10px;
            text-align: center;
        }
        
        .hostel-header {
            flex-direction: column;
            gap: 15px;
            text-align: center;
        }
        
        .details-grid {
            grid-template-columns: 1fr;
        }
        
        .modal-gallery {
            grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
        }
        
        .main-image {
            height: 200px;
        }
        
        .room-types-grid {
            grid-template-columns: 1fr;
        }

        /* Booking modal responsive */
        .booking-modal-content {
            margin: 10px;
            max-height: 95vh;
        }
        
        .booking-modal-header {
            padding: 20px;
        }
        
        .booking-modal-header h2 {
            font-size: 1.5em;
        }
        
        .booking-modal-body {
            padding: 20px;
        }
        
        .room-options-grid {
            grid-template-columns: 1fr;
        }
        
        .hostel-quick-info {
            flex-direction: column;
            gap: 10px;
        }
        
        .booking-actions {
            flex-direction: column;
        }
        
        .selected-room-details {
            flex-direction: column;
            gap: 10px;
            align-items: flex-start;
        }
    }
`;

// Inject additional styles
const styleSheet = document.createElement("style");
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);
