// admin_bookings.js - Admin Bookings Management

let allBookings = [];
let currentBookingId = null;

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    loadBookings();
    setupEventListeners();
});

// Set up event listeners
function setupEventListeners() {
    document.getElementById('searchInput').addEventListener('input', filterBookings);
    document.getElementById('statusFilter').addEventListener('change', filterBookings);
    document.getElementById('dateFilter').addEventListener('change', filterBookings);
    document.getElementById('refreshBtn').addEventListener('click', loadBookings);
    document.getElementById('exportBtn').addEventListener('click', exportBookings);
}

// Load all bookings from backend
async function loadBookings() {
    showLoading(true);
    
    try {
        const response = await fetch('../backend/get_bookings.php');
        const data = await response.json();

        if (data.success) {
            allBookings = data.bookings;
            displayBookings(allBookings);
            updateStats(allBookings);
        } else {
            throw new Error(data.message || 'Failed to load bookings');
        }
    } catch (error) {
        console.error('Error loading bookings:', error);
        showNotification('Error loading bookings: ' + error.message, 'error');
        showEmptyState();
    } finally {
        showLoading(false);
    }
}

// Display bookings in the table
function displayBookings(bookings) {
    const tableBody = document.getElementById('bookingsTableBody');
    
    if (bookings.length === 0) {
        showEmptyState();
        return;
    }

    hideEmptyState();

    tableBody.innerHTML = bookings.map(booking => `
        <tr>
            <td>
                <strong>${booking.booking_reference}</strong>
            </td>
            <td>
                <div class="student-info">
                    <strong>${booking.student_name}</strong>
                    <small>Year ${booking.year_of_study}</small>
                </div>
            </td>
            <td>
                <div class="hostel-info">
                    <strong>${booking.hostel_name}</strong>
                    <small>${booking.location}</small>
                </div>
            </td>
            <td>${booking.room_type}</td>
            <td>
                <strong class="amount">KSH ${parseInt(booking.price).toLocaleString()}</strong>
            </td>
            <td>${formatDate(booking.booking_date)}</td>
            <td>
                <span class="status-badge status-${booking.payment_status}">
                    ${getPaymentStatusText(booking.payment_status)}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    ${booking.payment_status === 'pending' ? `
                        <button class="btn-action btn-pay" onclick="openPaymentModal(${booking.id})">
                            💰 Confirm Payment
                        </button>
                    ` : ''}
                    <button class="btn-action btn-unbook" onclick="openUnbookModal(${booking.id})">
                        🚫 Cancel
                    </button>
                    <button class="btn-action btn-view" onclick="viewBookingDetails(${booking.id})">
                        👁️ View
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Update statistics
function updateStats(bookings) {
    const totalBookings = bookings.length;
    const pendingPayments = bookings.filter(b => b.payment_status === 'pending').length;
    const confirmedPayments = bookings.filter(b => b.payment_status === 'paid').length;
    const totalRevenue = bookings
        .filter(b => b.payment_status === 'paid')
        .reduce((sum, booking) => sum + parseFloat(booking.price), 0);

    document.getElementById('totalBookings').textContent = totalBookings;
    document.getElementById('pendingPayments').textContent = pendingPayments;
    document.getElementById('confirmedPayments').textContent = confirmedPayments;
    document.getElementById('totalRevenue').textContent = `KSH ${totalRevenue.toLocaleString()}`;
}

// Filter bookings based on search and filters
function filterBookings() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const statusFilter = document.getElementById('statusFilter').value;
    const dateFilter = document.getElementById('dateFilter').value;

    let filtered = allBookings;

    // Search filter
    if (searchTerm) {
        filtered = filtered.filter(booking => 
            booking.student_name.toLowerCase().includes(searchTerm) ||
            booking.hostel_name.toLowerCase().includes(searchTerm) ||
            booking.booking_reference.toLowerCase().includes(searchTerm)
        );
    }

    // Status filter
    if (statusFilter !== 'all') {
        filtered = filtered.filter(booking => booking.payment_status === statusFilter);
    }

    // Date filter
    if (dateFilter !== 'all') {
        const now = new Date();
        filtered = filtered.filter(booking => {
            const bookingDate = new Date(booking.booking_date);
            
            switch (dateFilter) {
                case 'today':
                    return isSameDay(bookingDate, now);
                case 'week':
                    return isSameWeek(bookingDate, now);
                case 'month':
                    return isSameMonth(bookingDate, now);
                default:
                    return true;
            }
        });
    }

    displayBookings(filtered);
}

// Payment confirmation modal
function openPaymentModal(bookingId) {
    const booking = allBookings.find(b => b.id === bookingId);
    if (!booking) return;

    currentBookingId = bookingId;

    // Populate modal with booking details
    document.getElementById('modalBookingRef').textContent = booking.booking_reference;
    document.getElementById('modalStudent').textContent = booking.student_name;
    document.getElementById('modalHostel').textContent = booking.hostel_name;
    document.getElementById('modalRoomType').textContent = booking.room_type;
    document.getElementById('modalAmount').textContent = `KSH ${parseInt(booking.price).toLocaleString()}`;
    document.getElementById('modalBookingDate').textContent = formatDate(booking.booking_date);

    // Show modal
    document.getElementById('paymentModal').classList.add('active');
}

function closePaymentModal() {
    document.getElementById('paymentModal').classList.remove('active');
    currentBookingId = null;
    document.getElementById('paymentProof').value = '';
}

// Confirm payment
async function confirmPayment() {
    if (!currentBookingId) return;

    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
    const paymentProof = document.getElementById('paymentProof').files[0];

    try {
        const formData = new FormData();
        formData.append('bookingId', currentBookingId);
        formData.append('paymentMethod', paymentMethod);
        
        if (paymentProof) {
            formData.append('paymentProof', paymentProof);
        }

        const response = await fetch('../backend/confirm_payment.php', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();

        if (result.success) {
            showNotification('Payment confirmed successfully!', 'success');
            closePaymentModal();
            loadBookings(); // Refresh the list
        } else {
            throw new Error(result.message || 'Failed to confirm payment');
        }
    } catch (error) {
        console.error('Error confirming payment:', error);
        showNotification('Error confirming payment: ' + error.message, 'error');
    }
}

// Unbooking modal
function openUnbookModal(bookingId) {
    const booking = allBookings.find(b => b.id === bookingId);
    if (!booking) return;

    currentBookingId = bookingId;

    // Populate modal with booking details
    document.getElementById('unbookBookingRef').textContent = booking.booking_reference;
    document.getElementById('unbookStudent').textContent = booking.student_name;
    document.getElementById('unbookHostel').textContent = booking.hostel_name;
    document.getElementById('unbookRoomType').textContent = booking.room_type;

    // Show modal
    document.getElementById('unbookModal').classList.add('active');
}

function closeUnbookModal() {
    document.getElementById('unbookModal').classList.remove('active');
    currentBookingId = null;
    document.getElementById('cancellationReason').value = '';
}

// Confirm unbooking
async function confirmUnbooking() {
    if (!currentBookingId) return;

    const reason = document.getElementById('cancellationReason').value.trim();
    
    if (!reason) {
        showNotification('Please provide a cancellation reason', 'warning');
        return;
    }

    try {
        const response = await fetch('../backend/cancel_booking.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                bookingId: currentBookingId,
                reason: reason
            })
        });

        const result = await response.json();

        if (result.success) {
            showNotification('Booking cancelled successfully!', 'success');
            closeUnbookModal();
            loadBookings(); // Refresh the list
        } else {
            throw new Error(result.message || 'Failed to cancel booking');
        }
    } catch (error) {
        console.error('Error cancelling booking:', error);
        showNotification('Error cancelling booking: ' + error.message, 'error');
    }
}

// View booking details (placeholder function)
function viewBookingDetails(bookingId) {
    const booking = allBookings.find(b => b.id === bookingId);
    if (booking) {
        alert(`Booking Details:\n\nReference: ${booking.booking_reference}\nStudent: ${booking.student_name}\nHostel: ${booking.hostel_name}\nRoom: ${booking.room_type}\nPrice: KSH ${booking.price}\nStatus: ${booking.payment_status}\nDate: ${formatDate(booking.booking_date)}`);
    }
}

// Export bookings data
function exportBookings() {
    // Simple CSV export implementation
    const headers = ['Reference', 'Student', 'Hostel', 'Room Type', 'Price', 'Booking Date', 'Payment Status'];
    const csvData = allBookings.map(booking => [
        booking.booking_reference,
        booking.student_name,
        booking.hostel_name,
        booking.room_type,
        booking.price,
        formatDate(booking.booking_date),
        getPaymentStatusText(booking.payment_status)
    ]);

    const csvContent = [headers, ...csvData]
        .map(row => row.map(field => `"${field}"`).join(','))
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bookings-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    showNotification('Bookings data exported successfully!', 'success');
}

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function getPaymentStatusText(status) {
    const statusMap = {
        'pending': 'Pending Payment',
        'paid': 'Payment Confirmed',
        'cancelled': 'Cancelled'
    };
    return statusMap[status] || status;
}

function isSameDay(date1, date2) {
    return date1.toDateString() === date2.toDateString();
}

function isSameWeek(date1, date2) {
    const startOfWeek = new Date(date2);
    startOfWeek.setDate(date2.getDate() - date2.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);
    
    return date1 >= startOfWeek && date1 <= endOfWeek;
}

function isSameMonth(date1, date2) {
    return date1.getMonth() === date2.getMonth() && 
           date1.getFullYear() === date2.getFullYear();
}

function showLoading(show) {
    document.getElementById('loadingState').style.display = show ? 'block' : 'none';
}

function showEmptyState() {
    document.getElementById('emptyState').style.display = 'block';
    document.getElementById('bookingsTableBody').innerHTML = '';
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
    const paymentModal = document.getElementById('paymentModal');
    const unbookModal = document.getElementById('unbookModal');
    
    if (event.target === paymentModal) {
        closePaymentModal();
    }
    if (event.target === unbookModal) {
        closeUnbookModal();
    }
});
