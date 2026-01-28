document.addEventListener('DOMContentLoaded', () => {
    const assetId = localStorage.getItem('selectedAssetId');

    if (!assetId) {
        alert("No asset selected. Returning to dashboard.");
        window.location.href = 'employee-dashboard.html';
        return;
    }

    // 1. Fetch Real Asset Details from DB
    fetch(`get_asset_details.php?id=${assetId}`)
        .then(res => res.json())
        .then(data => {
            if (data.error) {
                alert("Error: " + data.error);
            } else {
                document.getElementById('assetSN').textContent = data.AssetSN;
                document.getElementById('assetName').textContent = data.AssetName;
                document.getElementById('assetDept').textContent = data.DepartmentName;
            }
        });

    // 2. Priority Helper (Map Text to ID)
    // In DB: 1=General, 2=High, 3=Very High (Check your Priorities table in SQL!)
    const priorityMap = {
        "Normal": 1, 
        "High": 2, 
        "Very High": 3
    };

    // 3. Handle Send Button
    document.getElementById('btnSend').addEventListener('click', () => {
        const priorityText = document.getElementById('priority').value;
        const description = document.getElementById('description').value;
        const other = document.getElementById('considerations').value;

        if (description.trim() === "") {
            alert("Description is required.");
            return;
        }

        // Prepare Data
        const payload = {
            assetId: assetId,
            priorityId: priorityMap[priorityText], // Sends 1, 2, or 3
            description: description,
            other: other
        };

       // Send to Database
        fetch('save_request.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(payload)
        })
        .then(res => res.text()) // Use text() first to see raw response if JSON fails
        .then(text => {
            console.log("Raw Response:", text); // Check your Console tab!
            try {
                const data = JSON.parse(text);
                if (data.success) {
                    alert("Success! Request saved.");
                    window.location.href = 'employee-dashboard.html';
                } else {
                    // Fallback if message is missing
                    alert("Error from Server: " + (data.message || "Unknown error (check console)"));
                }
            } catch (e) {
                alert("Server returned invalid JSON. Check console.");
            }
        })
        .catch(err => console.error("Fetch Error:", err));
    });

    // Cancel Button
    document.getElementById('btnCancel').addEventListener('click', () => {
        window.location.href = 'employee-dashboard.html';
    });
});