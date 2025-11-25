document.getElementById('paymentMethod').addEventListener('change', function() {
    const paybill = document.getElementById('paybillDetails');
    const till = document.getElementById('tillDetails');

    paybill.style.display = till.style.display = 'none';

    if (this.value === 'PayBill') paybill.style.display = 'block';
    else if (this.value === 'Till') till.style.display = 'block';
});

// Automatically select all room types if "All" is checked
const roomCheckboxes = document.querySelectorAll('input[name="roomType"]');
roomCheckboxes.forEach(cb => {
    cb.addEventListener('change', function() {
        if (this.value === 'All') {
            roomCheckboxes.forEach(box => {
                if (box.value !== 'All') box.checked = true;
            });
        }
    });
});

// Form submit
document.getElementById('landlordForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const roomTypes = Array.from(document.querySelectorAll('input[name="roomType"]:checked'))
                           .map(cb => cb.value);

    const data = {
        landlordName: document.getElementById('landlordName').value.trim(),
        hostelName: document.getElementById('hostelName').value.trim(),
        roomTypes: roomTypes,
        location: document.getElementById('hostelLocation').value,
        priceBedSeater: document.getElementById('priceBedSeater').value || null,
        priceSingleRoom: document.getElementById('priceSingleRoom').value || null,
        priceSpaciousRoom: document.getElementById('priceSpaciousRoom').value || null,
        roomsAvailable: document.getElementById('roomsAvailable').value,
        username: document.getElementById('username').value.trim(),
        password: document.getElementById('password').value.trim(),
        paymentMethod: document.getElementById('paymentMethod').value || null,
        paybillNumber: document.getElementById('paybillNumber')?.value || null,
        accountNumber: document.getElementById('accountNumber')?.value || null,
        tillNumber: document.getElementById('tillNumber')?.value || null
    };

    try {
        const response = await fetch('../backend/landload_register.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if(result.success){
            alert(result.message);
            this.reset();
            document.querySelectorAll('.payment-details').forEach(el => el.style.display = 'none');
        } else {
            alert('Error: ' + result.message);
        }

    } catch(err) {
        console.error(err);
        alert('Server error, please try again later.');
    }
});
