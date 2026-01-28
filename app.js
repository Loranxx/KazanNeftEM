document.getElementById('btnLogin').addEventListener('click', function() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    if (username === "" || password === "") {
        alert("Please enter both username and password.");
        return;
    }

    // --- REAL BACKEND CONNECTION ---
    fetch('login.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username: username, password: password })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Save User ID for later use
            localStorage.setItem('userId', data.userId);
            
            if (data.isAdmin) {
                console.log("Logged in as Manager");
                window.location.href = "manager-dashboard.html";
            } else {
                console.log("Logged in as Employee");
                window.location.href = "employee-dashboard.html";
            }
        } else {
            alert(data.message); // Show "Invalid username or password" from PHP
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert("System Error: Could not connect to the server.");
    });
});

document.getElementById('btnCancel').addEventListener('click', function() {
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
});