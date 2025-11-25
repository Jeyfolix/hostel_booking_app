// admin_hostels.js - Admin Hostels Management

let allHostels = [];
let currentHostelId = null;
let currentView = 'grid';

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    loadHostels();
    setupEventListeners();
    setupViewToggle();
});

// Set up event listeners
function setupEventListeners() {
    document.getElementById('searchInput').addEventListener('input', filterHostels);
    document.getElementById('locationFilter').addEventListener('change', filterHostels);
    document.getElementById('statusFilter').addEventListener('change', filterHostels);
    document.getElementById('addHostelBtn').addEventListener('click', () => {
        window.location.href = 'add_hostel.html';
    });
    
    // Edit form submission
    document.getElementById('editHostelForm').addEventListener('submit', handleEditSubmit);
}

// Set up view toggle
function setupViewToggle() {
    const viewButtons = document.querySelectorAll('.view-btn');
    viewButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove active class from all buttons
            viewButtons.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            
            currentView = this.getAttribute('data-view');
            switchView(currentView);
        });
    });
}

// Switch between grid and list view
function switchView(view) {
    const hostelsView = document.getElementById('hostelsView');
    
    if (view === 'grid') {
        hostelsView.className = 'hostels-grid';
        displayHostelsGrid(allHostels);
    } else {
        hostelsView.className = 'hostels-list active';
        displayHostelsList(allHostels);
    }
}

// Load all hostels from backend
async function loadHostels() {
    showLoading(true);
    
    try {
        const response = await fetch('../backend/get_hostels.php');
        const data = await response.json();

        if (data.success) {
            allHostels = data.hostels;
            displayHostels(allHostels);
            updateStats(allHostels);
        } else {
            throw new Error(data.message || 'Failed to load hostels');
        }
    } catch (error) {
        console.error('Error loading hostels:', error);
        showNotification('Error loading hostels: ' + error.message, 'error');
        showEmptyState();
    } finally {
        showLoading(false);
    }
}

// Display hostels based on current view
function displayHostels(hostels) {
    if (currentView === 'grid') {
        displayHostelsGrid(hostels);
    } else {
        displayHostelsList(hostels);
    }
}

// Display hostels in grid view
function displayHostelsGrid(hostels) {
    const hostelsView = document.getElementById('hostelsView');
    
    if (hostels.length === 0) {
        showEmptyState();
        return;
    }

    hideEmptyState();

    hostelsView.innerHTML = hostels.map(hostel => `
        <div class="hostel-card" data-hostel-id="${hostel.id}">
            <div class="hostel-image">
                <img src="../backend/${hostel.main_image_path}" alt="${hostel.name}" 
                     onerror="this.src='../images/placeholder-hostel.jpg'">
                <div class="vacancy-badge ${hostel.vacancy_status === 'Vacant' ? 'vacancy-available' : 'vacancy-booked'}">
                    ${hostel.vacancy_status === 'Vacant' ? 'Available' : 'Fully Booked'}
                </div>
                <div class="image-count">📸 ${hostel.total_images}</div>
            </div>
            
            <div class="hostel-content">
                <div class="hostel-header">
                    <div>
                        <h3 class="hostel-name">${hostel.name}</h3>
                        <div class="hostel-location">
                            📍 ${hostel.location}
                        </div>
                    </div>
                    <div class="hostel-actions">
                        <button class="action-btn btn-edit" onclick="openEditModal(${hostel.id})" title="Edit">
                            ✏️
                        </button>
                        <button class="action-btn btn-delete" onclick="openDeleteModal(${hostel.id})" title="Delete">
                            🗑️
                        </button>
                        <button class="action-btn btn-more" onclick="openQuickActionsModal(${hostel.id})" title="More Actions">
                            ⋮
                        </button>
                    </div>
                </div>

                <div class="hostel-details">
                    <div class="detail-item">
                        <span class="detail-label">Landlord:</span>
                        <span class="detail-value">${hostel.landlord_name}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Contact:</span>
                        <span class="detail-value">${hostel.phone_number}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Payment:</span>
                        <span class="detail-value">${hostel.payment_method}</span>
                    </div>
                </div>

                <div class="room-types">
                    <h4>Room Types</h4>
                    <div class="room-type-list">
                        ${hostel.room_types.map(room => `
                            <div class="room-type-item">
                                <span class="room-type-name">${room.type}</span>
                                <div class="room-type-info">
                                    <span>${room.rooms_available} available</span>
                                    <span>KSH ${room.price_per_semester}</span>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// Display hostels in list view
function displayHostelsList(hostels) {
    const hostelsView = document.getElementById('hostelsView');
    
    if (hostels.length === 0) {
        showEmptyState();
        return;
    }

    hideEmptyState();

    hostelsView.innerHTML = hostels.map(hostel => `
        <div class="hostel-list-item" data-hostel-id="${hostel.id}">
            <div class="list-image">
                <img src="../backend/${hostel.main_image_path}" alt="${hostel.name}"
                     onerror="this.src='../images/placeholder-hostel.jpg'">
            </div>
            <div class="list-info">
                <h4>${hostel.name}</h4>
                <div class="list-location">📍 ${hostel.location}</div>
            </div>
            <div class="list-details">
                <div><strong>Landlord:</strong> ${hostel.landlord_name}</div>
                <div><strong>Contact:</strong> ${hostel.phone_number}</div>
            </div>
            <div class="list-rooms">
                <div><strong>Total Rooms:</strong> ${hostel.total_rooms}</div>
                <div><strong>Available:</strong> ${hostel.room_types.reduce((sum, room) => sum + room.rooms_available, 0)}</div>
            </div>
            <div class="list-status ${hostel.vacancy_status === 'Vacant' ? 'status-available' : 'status-booked'}">
                ${hostel.vacancy_status}
            </div>
            <div class="list-actions">
                <button class="action-btn btn-edit" onclick="openEditModal(${hostel.id})" title="Edit">
                    ✏️
                </button>
                <button class="action-btn btn-delete" onclick="openDeleteModal(${hostel.id})" title="Delete">
                    🗑️
                </button>
                <button class="action-btn btn-more" onclick="openQuickActionsModal(${hostel.id})" title="More Actions">
                    ⋮
                </button>
            </div>
        </div>
    `).join('');
}

// Update statistics
function updateStats(hostels) {
    const totalHostels = hostels.length;
    const availableHostels = hostels.filter(h => h.vacancy_status === 'Vacant').length;
    const bookedHostels = hostels.filter(h => h.vacancy_status === 'Fully Booked').length;
    const totalRooms = hostels.reduce((sum, hostel) => sum + hostel.total_rooms, 0);

    document.getElementById('totalHostels').textContent = totalHostels;
    document.getElementById('availableHostels').textContent = availableHostels;
    document.getElementById('bookedHostels').textContent = bookedHostels;
    document.getElementById('totalRooms').textContent = totalRooms;
}

// Filter hostels based on search and filters
function filterHostels() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const locationFilter = document.getElementById('locationFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;

    let filtered = allHostels;

    // Search filter
    if (searchTerm) {
        filtered = filtered.filter(hostel => 
            hostel.name.toLowerCase().includes(searchTerm) ||
            hostel.location.toLowerCase().includes(searchTerm) ||
            hostel.landlord_name.toLowerCase().includes(searchTerm)
        );
    }

    // Location filter
    if (locationFilter !== 'all') {
        filtered = filtered.filter(hostel => hostel.location === locationFilter);
    }

    // Status filter
    if (statusFilter !== 'all') {
        filtered = filtered.filter(hostel => hostel.vacancy_status === statusFilter);
    }

    displayHostels(filtered);
}

// Edit Hostel Modal
async function openEditModal(hostelId) {
    const hostel = allHostels.find(h => h.id === hostelId);
    if (!hostel) return;

    currentHostelId = hostelId;

    try {
        // Populate form with hostel data
        document.getElementById('editHostelName').value = hostel.name;
        document.getElementById('editLocation').value = hostel.location;
        document.getElementById('editLandlordName').value = hostel.landlord_name;
        document.getElementById('editPhoneNumber').value = hostel.phone_number;
        document.getElementById('editPaymentMethod').value = hostel.payment_method;
        document.getElementById('editPaymentDetails').value = hostel.payment_details;
        document.getElementById('editVacancyStatus').value = hostel.vacancy_status;

        // Populate room types
        populateRoomTypes(hostel.room_types);

        // Load current images
        await loadCurrentImages(hostel);

        // Show modal
        document.getElementById('editModal').classList.add('active');
    } catch (error) {
        console.error('Error opening edit modal:', error);
        showNotification('Error loading hostel details', 'error');
    }
}

function closeEditModal() {
    document.getElementById('editModal').classList.remove('active');
    currentHostelId = null;
    document.getElementById('editMainImage').value = '';
    document.getElementById('editAdditionalImages').value = '';
}

// Populate room types in edit form
function populateRoomTypes(roomTypes) {
    const container = document.getElementById('editRoomTypesContainer');
    
    container.innerHTML = roomTypes.map((room, index) => `
        <div class="room-type-edit">
            <div class="room-type-header">
                <strong>${room.type}</strong>
            </div>
            <div class="room-type-fields">
                <div class="form-group">
                    <label>Rooms Available</label>
                    <input type="number" 
                           class="room-available" 
                           data-room-type="${room.type}"
                           value="${room.rooms_available}" 
                           min="0"
                           required>
                </div>
                <div class="form-group">
                    <label>Price per Semester (KSH)</label>
                    <input type="number" 
                           class="room-price" 
                           data-room-type="${room.type}"
                           value="${room.price_per_semester}" 
                           min="0"
                           required>
                </div>
            </div>
        </div>
    `).join('');
}

// Load current images for preview
async function loadCurrentImages(hostel) {
    const container = document.getElementById('currentImagesPreview');
    
    // Show main image
    container.innerHTML = `
        <div class="image-preview-item">
            <img src="../backend/${hostel.main_image_path}" alt="Main Image">
            <small>Main Image</small>
        </div>
    `;

    // Load additional images if they exist
    if (hostel.additional_images && hostel.additional_images.length > 0) {
        hostel.additional_images.forEach((imagePath, index) => {
            container.innerHTML += `
                <div class="image-preview-item">
                    <img src="../backend/${imagePath}" alt="Additional Image ${index + 1}">
                    <small>Image ${index + 1}</small>
                </div>
            `;
        });
    }
}

// Handle edit form submission
async function handleEditSubmit(e) {
    e.preventDefault();
    
    if (!currentHostelId) return;

    try {
        const formData = new FormData();
        
        // Add basic hostel data
        formData.append('hostelId', currentHostelId);
        formData.append('name', document.getElementById('editHostelName').value);
        formData.append('location', document.getElementById('editLocation').value);
        formData.append('landlordName', document.getElementById('editLandlordName').value);
        formData.append('phoneNumber', document.getElementById('editPhoneNumber').value);
        formData.append('paymentMethod', document.getElementById('editPaymentMethod').value);
        formData.append('paymentDetails', document.getElementById('editPaymentDetails').value);
        formData.append('vacancyStatus', document.getElementById('editVacancyStatus').value);

        // Add room types data
        const roomTypes = [];
        document.querySelectorAll('.room-type-edit').forEach(roomElement => {
            const type = roomElement.querySelector('strong').textContent;
            const available = roomElement.querySelector('.room-available').value;
            const price = roomElement.querySelector('.room-price').value;
            
            roomTypes.push({
                type: type,
                rooms_available: parseInt(available),
                price_per_semester: parseInt(price)
            });
        });
        formData.append('roomTypes', JSON.stringify(roomTypes));

        // Add new images if provided
        const mainImage = document.getElementById('editMainImage').files[0];
        if (mainImage) {
            formData.append('mainImage', mainImage);
        }

        const additionalImages = document.getElementById('editAdditionalImages').files;
        for (let i = 0; i < additionalImages.length; i++) {
            formData.append('additionalImages[]', additionalImages[i]);
        }

        const response = await fetch('../backend/update_hostel.php', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();

        if (result.success) {
            showNotification('Hostel updated successfully!', 'success');
            closeEditModal();
            loadHostels(); // Refresh the list
        } else {
            throw new Error(result.message || 'Failed to update hostel');
        }
    } catch (error) {
        console.error('Error updating hostel:', error);
        showNotification('Error updating hostel: ' + error.message, 'error');
    }
}

// Delete Hostel Modal
function openDeleteModal(hostelId) {
    const hostel = allHostels.find(h => h.id === hostelId);
    if (!hostel) return;

    currentHostelId = hostelId;

    // Populate modal with hostel details
    document.getElementById('deleteHostelName').textContent = hostel.name;
    document.getElementById('deleteHostelLocation').textContent = hostel.location;
    document.getElementById('deleteHostelLandlord').textContent = hostel.landlord_name;

    // Show modal
    document.getElementById('deleteModal').classList.add('active');
}

function closeDeleteModal() {
    document.getElementById('deleteModal').classList.remove('active');
    currentHostelId = null;
    document.getElementById('deleteReason').value = '';
}

// Confirm deletion
async function confirmDelete() {
    if (!currentHostelId) return;

    const reason = document.getElementById('deleteReason').value.trim();
    
    if (!reason) {
        showNotification('Please provide a deletion reason', 'warning');
        return;
    }

    try {
        const response = await fetch('../backend/delete_hostel.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                hostelId: currentHostelId,
                reason: reason
            })
        });

        const result = await response.json();

        if (result.success) {
            showNotification('Hostel deleted successfully!', 'success');
            closeDeleteModal();
            loadHostels(); // Refresh the list
        } else {
            throw new Error(result.message || 'Failed to delete hostel');
        }
    } catch (error) {
        console.error('Error deleting hostel:', error);
        showNotification('Error deleting hostel: ' + error.message, 'error');
    }
}

// Quick Actions Modal
function openQuickActionsModal(hostelId) {
    currentHostelId = hostelId;
    document.getElementById('quickActionsModal').classList.add('active');
}

function closeQuickActionsModal() {
    document.getElementById('quickActionsModal').classList.remove('active');
    currentHostelId = null;
}

// Toggle vacancy status
async function toggleVacancyStatus(hostelId) {
    const hostel = allHostels.find(h => h.id === hostelId);
    if (!hostel) return;

    const newStatus = hostel.vacancy_status === 'Vacant' ? 'Fully Booked' : 'Vacant';

    try {
        const response = await fetch('../backend/update_hostel_status.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                hostelId: hostelId,
                vacancyStatus: newStatus
            })
        });

        const result = await response.json();

        if (result.success) {
            showNotification(`Hostel marked as ${newStatus}`, 'success');
            closeQuickActionsModal();
            loadHostels(); // Refresh the list
        } else {
            throw new Error(result.message || 'Failed to update status');
        }
    } catch (error) {
        console.error('Error updating status:', error);
        showNotification('Error updating status: ' + error.message, 'error');
    }
}

// View bookings for hostel
function viewBookings(hostelId) {
    // Redirect to bookings page with hostel filter
    window.location.href = `admin_bookings.html?hostel=${hostelId}`;
}

// Utility functions
function showLoading(show) {
    document.getElementById('loadingState').style.display = show ? 'block' : 'none';
}

function showEmptyState() {
    document.getElementById('emptyState').style.display = 'block';
    document.getElementById('hostelsView').innerHTML = '';
}

function hideEmptyState() {
    document.getElementById('emptyState').style.display = 'none';
}

function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 5000);
}

// Close modals when clicking outside
document.addEventListener('click', function(event) {
    const modals = ['editModal', 'deleteModal', 'quickActionsModal'];
    
    modals.forEach(modalId => {
        const modal = document.getElementById(modalId);
        if (event.target === modal) {
            if (modalId === 'editModal') closeEditModal();
            if (modalId === 'deleteModal') closeDeleteModal();
            if (modalId === 'quickActionsModal') closeQuickActionsModal();
        }
    });
});
