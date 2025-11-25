document.getElementById('loginForm').addEventListener('submit', async function(e){
    e.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();

    try {
        const response = await fetch('../backend/landlord_login.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({username, password})
        });

        const result = await response.json();

        if(result.success){
            // Save landlord ID and redirect to dashboard
            localStorage.setItem('landlordId', result.landlord_id);
            window.location.href = 'landlord_dashboard.html';
        } else {
            document.getElementById('errorMsg').textContent = result.message;
        }

    } catch(err) {
        console.error(err);
        document.getElementById('errorMsg').textContent = "Server error, try again later";
    }
});
