// ========== GLOBAL VARIABLES ==========
let map;
let markers = [];
let currentMarkerType = 'safe';

// ========== PAGE LOAD ==========
document.addEventListener('DOMContentLoaded', function() {
    console.log("🌸 Sahayogini loaded successfully!");
    
    // SOS Button
    const sosBtn = document.getElementById('sosBtn');
    if(sosBtn) {
        sosBtn.addEventListener('click', triggerSOS);
    }
    
    // Hide sections initially
    document.getElementById('healthSection').style.display = 'none';
    document.getElementById('safetySection').style.display = 'none';
    
    // Initialize map after page loads
    setTimeout(initMap, 500);
});

// ========== SOS FUNCTION ==========
function triggerSOS() {
    const statusEl = document.getElementById('sosStatus');
    statusEl.innerHTML = "📍 Getting your location...";
    statusEl.style.color = "#880e4f";
    
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                
                const locationLink = `https://www.google.com/maps?q=${lat},${lng}`;
                const message = `🚨 EMERGENCY! I need help! My location: ${locationLink}`;
                const encodedMessage = encodeURIComponent(message);
                
                window.location.href = `https://wa.me/?text=${encodedMessage}`;
                
                statusEl.innerHTML = "✅ SOS sent! Check WhatsApp";
                statusEl.style.color = "green";
            },
            function(error) {
                let errorMessage = "";
                switch(error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage = "❌ Please allow location access";
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage = "❌ Location unavailable";
                        break;
                    case error.TIMEOUT:
                        errorMessage = "❌ Location request timeout";
                        break;
                    default:
                        errorMessage = "❌ Unknown error";
                }
                statusEl.innerHTML = errorMessage;
                statusEl.style.color = "red";
                
                const message = "🚨 EMERGENCY! I need help! (Location unavailable)";
                window.location.href = `https://wa.me/?text=${encodeURIComponent(message)}`;
            }
        );
    } else {
        statusEl.innerHTML = "❌ GPS not supported";
        statusEl.style.color = "red";
        
        const message = "🚨 EMERGENCY! I need help!";
        window.location.href = `https://wa.me/?text=${encodeURIComponent(message)}`;
    }
}

// ========== MAP FUNCTIONS ==========
function initMap() {
    // Default location (India)
    const defaultLoc = [20.5937, 78.9629];
    
    try {
        map = L.map('map').setView(defaultLoc, 5);
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(map);
        
        map.on('click', function(e) {
            addMarker(e.latlng.lat, e.latlng.lng, currentMarkerType);
        });
        
        loadMarkers();
        
        document.getElementById('mapStatus').innerHTML = "✅ Map ready! Click to mark locations";
    } catch(error) {
        console.log("Map error:", error);
        document.getElementById('mapStatus').innerHTML = "⚠️ Map loading... please wait";
    }
}

function setSafeMode() {
    currentMarkerType = 'safe';
    document.getElementById('mapStatus').innerHTML = "📍 Click on map to mark SAFE location";
    document.getElementById('mapStatus').style.color = "green";
}

function setUnsafeMode() {
    currentMarkerType = 'unsafe';
    document.getElementById('mapStatus').innerHTML = "📍 Click on map to mark UNSAFE location";
    document.getElementById('mapStatus').style.color = "red";
}
// ========== SHOW CURRENT LOCATION (ADD THIS HERE) ==========
function showCurrentLocation() {
    // Show loading message
    document.getElementById('mapStatus').innerHTML = "📍 Finding your location...";
    
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            // Success - got location
            function(position) {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                
                // Center map on user location
                map.setView([lat, lng], 16);
                
                // Add blue marker for current location
                const currentIcon = L.divIcon({
                    className: 'current-location-marker',
                    html: `<div style="background-color: #2196F3; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 15px #2196F3;"></div>`
                });
                
                L.marker([lat, lng], { icon: currentIcon }).addTo(map)
                    .bindPopup("<b>📍 You are here</b>")
                    .openPopup();
                
                document.getElementById('mapStatus').innerHTML = "✅ Found your location! Blue dot shows where you are.";
            },
            // Error - couldn't get location
            function(error) {
                let errorMessage = "";
                switch(error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage = "❌ Please allow location access";
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage = "❌ Location unavailable";
                        break;
                    case error.TIMEOUT:
                        errorMessage = "❌ Location request timeout";
                        break;
                    default:
                        errorMessage = "❌ Could not find location";
                }
                document.getElementById('mapStatus').innerHTML = errorMessage;
            }
        );
    } else {
        document.getElementById('mapStatus').innerHTML = "❌ GPS not supported on this device";
    }
}

// ========== END OF NEW CODE ==========
function addMarker(lat, lng, type) {
    const markerColor = type === 'safe' ? '#4CAF50' : '#f44336';
    
    const icon = L.divIcon({
        className: 'custom-marker',
        html: `<div style="background-color: ${markerColor}; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3);"></div>`
    });
    
    const marker = L.marker([lat, lng], { icon: icon }).addTo(map);
    
   marker.bindPopup(`
    <b>${type.toUpperCase()} Location</b><br>
    ${new Date().toLocaleString()}<br>
    <div style="display:flex; gap:5px; margin-top:5px; flex-wrap:wrap;">
        <button onclick="deleteMarker(${lat}, ${lng})" style="background:#ff4444; color:white; border:none; padding:8px 12px; border-radius:8px; cursor:pointer; font-size:14px; margin:2px;">🗑️ Delete</button>
        <button onclick="reportMarker(${lat}, ${lng})" style="background:#ffaa00; color:white; border:none; padding:8px 12px; border-radius:8px; cursor:pointer; font-size:14px; margin:2px;">⚠️ Report</button>
    </div>
`);
    markers.push({ lat, lng, type, marker });
    saveMarkers();
    
    document.getElementById('mapStatus').innerHTML = `✅ Marked as ${type}`;
}

function saveMarkers() {
    const markersForStorage = markers.map(m => ({
        lat: m.lat,
        lng: m.lng,
        type: m.type
    }));
    localStorage.setItem('sahayoginiMarkers', JSON.stringify(markersForStorage));
}

function loadMarkers() {
    const saved = localStorage.getItem('sahayoginiMarkers');
    if(saved) {
        const savedMarkers = JSON.parse(saved);
        savedMarkers.forEach(m => {
            addMarker(m.lat, m.lng, m.type);
        });
    }
}

function deleteMarker(lat, lng) {
    if(confirm("Delete this marker?")) {
        markers = markers.filter(m => m.lat !== lat || m.lng !== lng);
        saveMarkers();
        location.reload();
    }
}

// ========== SECTION FUNCTIONS ==========
function showHealth() {
    document.getElementById('healthSection').style.display = 'block';
    document.getElementById('safetySection').style.display = 'none';
    document.getElementById('healthSection').scrollIntoView({ behavior: 'smooth' });
}

function showSafety() {
    document.getElementById('safetySection').style.display = 'block';
    document.getElementById('healthSection').style.display = 'none';
    document.getElementById('safetySection').scrollIntoView({ behavior: 'smooth' });
}

function hideSection() {
    document.getElementById('healthSection').style.display = 'none';
    document.getElementById('safetySection').style.display = 'none';
}

// ========== CALL FUNCTION ==========
function callNumber(number) {
    if(confirm(`📞 Call ${number}?`)) {
        window.location.href = `tel:${number}`;
    }
}

// ========== CLICK OUTSIDE TO CLOSE ==========
document.addEventListener('click', function(event) {
    const healthSection = document.getElementById('healthSection');
    const safetySection = document.getElementById('safetySection');
    
    if (healthSection.style.display === 'block' || safetySection.style.display === 'block') {
        
        const isHealthCard = event.target.closest('.info-card[onclick="showHealth()"]');
        const isSafetyCard = event.target.closest('.info-card[onclick="showSafety()"]');
        
        if (!healthSection.contains(event.target) && 
            !safetySection.contains(event.target) &&
            !isHealthCard && !isSafetyCard) {
            hideSection();
        }
    }
});

// ========== MAKE NUMBERS CLICKABLE ==========
document.querySelectorAll('.helpline-item').forEach(item => {
    item.addEventListener('click', function() {
        const number = this.querySelector('.number').textContent;
        callNumber(number);
    });
});
// ========== DISGUISE MODE TOGGLE ==========
let disguiseActive = false;

function toggleDisguiseMode() {
    if(disguiseActive) {
        turnOffDisguise();
    } else {
        turnOnDisguise();
    }
}

function turnOnDisguise() {
    // Store original content
    if(!window.originalContent) {
        window.originalContent = {
            title: document.title,
            h1: document.querySelector('h1').innerHTML,
            tagline: document.querySelector('.tagline').innerHTML
        };
    }
    
    // Change to disguise
    document.title = "Study Notes - My Learning App";
    document.querySelector('h1').innerHTML = "📚 My Study Notes";
    document.querySelector('.tagline').innerHTML = "Organize your learning";
    
    // Hide safety elements
    document.querySelector('.sos-container').style.opacity = '0.2';
    document.querySelector('.sos-container').style.pointerEvents = 'none';
    
    // Change card titles
    const cards = document.querySelectorAll('.info-card h3');
    if(cards.length >= 2) {
        cards[0].innerHTML = "Chapter 1: Basics";
        cards[1].innerHTML = "Chapter 2: Advanced";
    }
    
    // Update button
    document.getElementById('disguiseBtn').innerHTML = '📚 Exit Disguise Mode';
    disguiseActive = true;
    localStorage.setItem('disguiseMode', 'on');
    
    alert("✅ Disguise mode ON - App looks like Study Notes");
}

function turnOffDisguise() {
    // Restore original content
    if(window.originalContent) {
        document.title = window.originalContent.title;
        document.querySelector('h1').innerHTML = window.originalContent.h1;
        document.querySelector('.tagline').innerHTML = window.originalContent.tagline;
    } else {
        // Fallback
        document.title = "Sahayogini - Women Safety";
        document.querySelector('h1').innerHTML = "🌸 SAHAYOGINI";
        document.querySelector('.tagline').innerHTML = "Your Digital Sister";
    }
    
    // Restore safety elements
    document.querySelector('.sos-container').style.opacity = '1';
    document.querySelector('.sos-container').style.pointerEvents = 'auto';
    
    // Restore card titles
    const cards = document.querySelectorAll('.info-card h3');
    if(cards.length >= 2) {
        cards[0].innerHTML = "Health Tips";
        cards[1].innerHTML = "Safety Tips";
    }
    
    // Update button
    document.getElementById('disguiseBtn').innerHTML = '🕵️ Activate Disguise Mode';
    disguiseActive = false;
    localStorage.setItem('disguiseMode', 'off');
    
    alert("✅ Disguise mode OFF - App restored");
}

// Check saved state on page load
document.addEventListener('DOMContentLoaded', function() {
    if(localStorage.getItem('disguiseMode') === 'on') {
        turnOnDisguise();
    }
});
// ========== SAFETY CHECK-IN ==========
let checkInTimer = null;
let checkInEndTime = null;

function startCheckIn(minutes) {
    // Clear any existing timer
    if(checkInTimer) {
        clearInterval(checkInTimer);
    }
    
    const timeInSeconds = minutes * 60;
    checkInEndTime = Date.now() + (timeInSeconds * 1000);
    
    // Update timer display every second
    checkInTimer = setInterval(updateCheckInTimer, 1000);
    
    // Show confirmation
    document.getElementById('timerDisplay').innerHTML = `⏳ Check-in in: ${minutes}:00`;
    
    // Auto-show confirmation dialog at the end
    setTimeout(function() {
        if(confirm("⏰ Time's up! Are you safe? Press OK to confirm")) {
            cancelCheckIn();
            document.getElementById('timerDisplay').innerHTML = "✅ You're safe!";
        } else {
            triggerSOS(); // They didn't confirm - trigger SOS
        }
    }, timeInSeconds * 1000);
}

function updateCheckInTimer() {
    if(!checkInEndTime) return;
    
    const timeLeft = Math.max(0, Math.floor((checkInEndTime - Date.now()) / 1000));
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    
    document.getElementById('timerDisplay').innerHTML = 
        `⏳ Check-in in: ${minutes}:${seconds.toString().padStart(2,'0')}`;
    
    if(timeLeft <= 0) {
        clearInterval(checkInTimer);
    }
}

function cancelCheckIn() {
    if(checkInTimer) {
        clearInterval(checkInTimer);
        checkInTimer = null;
        checkInEndTime = null;
        document.getElementById('timerDisplay').innerHTML = "";
    }
}

// ========== REPORT SUSPICIOUS MARKERS ==========
function reportMarker(lat, lng) {
    // Get existing reports
    let reports = JSON.parse(localStorage.getItem('reportedMarkers') || '[]');
    
    // Add this report
    reports.push({
        lat: lat,
        lng: lng,
        time: new Date().toISOString(),
        reportedBy: 'anonymous'
    });
    
    // Save back
    localStorage.setItem('reportedMarkers', JSON.stringify(reports));
    
    alert("✅ Thank you for reporting! This helps keep our map accurate.");
    
    // Count reports for this marker
    let markerReports = reports.filter(r => r.lat === lat && r.lng === lng).length;
    if(markerReports >= 3) {
        alert("⚠️ This marker has been reported multiple times and will be reviewed.");
    }
}

// ========== VIEW REPORTS (Hidden Admin Function) ==========
function viewReports() {
    let reports = JSON.parse(localStorage.getItem('reportedMarkers') || '[]');
    if(reports.length === 0) {
        console.log("No reported markers");
        return;
    }
    
    // Count reports per location
    let reportCount = {};
    reports.forEach(r => {
        let key = `${r.lat},${r.lng}`;
        reportCount[key] = (reportCount[key] || 0) + 1;
    });
    
    console.log("📊 Reported Markers Summary:", reportCount);
}
// ========== CLEAR ALL REPORTS (Admin only) ==========
function clearAllReports() {
    if(confirm("⚠️ Delete ALL reports? This cannot be undone!")) {
        localStorage.removeItem('reportedMarkers');
        document.getElementById('adminOutput').innerHTML = "✅ All reports cleared";
        alert("Reports cleared");
    }
}
// Optional: Auto-check for danger zones
function checkDangerZones() {
    const markers = JSON.parse(localStorage.getItem('sahayoginiMarkers') || '[]');
    const unsafeMarkers = markers.filter(m => m.type === 'unsafe');
    
    // Group by approximate location
    let zones = {};
    unsafeMarkers.forEach(m => {
        let key = `${Math.round(m.lat*100)},${Math.round(m.lng*100)}`;
        zones[key] = (zones[key] || 0) + 1;
    });
    
    // Log zones with 3+ unsafe markers
    for(let zone in zones) {
        if(zones[zone] >= 3) {
            console.log(`⚠️ Danger zone: ${zones[zone]} unsafe reports in this area`);
        }
    }
}

// Run danger zone check when page loads
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(checkDangerZones, 2000);
});
console.log("🌸 Sahayogini FULL VERSION loaded!");
console.log("✅ Features: SOS, Health Tips, Safety Tips, Maps, Emergency Calls");
// ========== EVIDENCE LOCKER ==========
function saveIncident() {
    const note = document.getElementById('incidentNote').value.trim();
    if(!note) {
        alert("Please write something before saving");
        return;
    }
    
    // Get location if available
    let locationInfo = "Location not available";
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(function(position) {
            locationInfo = `https://www.google.com/maps?q=${position.coords.latitude},${position.coords.longitude}`;
            createIncidentRecord(note, locationInfo);
        }, function() {
            createIncidentRecord(note, "Location unavailable");
        });
    } else {
        createIncidentRecord(note, "GPS not supported");
    }
}

function createIncidentRecord(note, location) {
    const incident = {
        id: Date.now(),
        note: note,
        location: location,
        time: new Date().toLocaleString(),
        timestamp: Date.now()
    };
    
    // Get existing incidents
    let incidents = JSON.parse(localStorage.getItem('incidents') || '[]');
    incidents.push(incident);
    localStorage.setItem('incidents', JSON.stringify(incidents));
    
    document.getElementById('incidentNote').value = '';
    alert("✅ Incident saved securely");
    viewIncidents(); // Show updated list
}

function viewIncidents() {
    const incidents = JSON.parse(localStorage.getItem('incidents') || '[]');
    
    if(incidents.length === 0) {
        document.getElementById('incidentList').innerHTML = '<p class="empty-msg">No incidents saved yet</p>';
        return;
    }
    
    // Show most recent first
    incidents.reverse();
    
    let html = '<h3>📋 Your Records:</h3>';
    incidents.forEach(inc => {
        html += `
            <div class="incident-item">
                <small>📅 ${inc.time}</small>
                <p>📝 ${inc.note}</p>
                <small>📍 <a href="${inc.location}" target="_blank">View location</a></small>
                <button onclick="deleteIncident(${inc.id})" style="background:#ff4444; color:white; border:none; padding:5px 10px; border-radius:5px; margin-top:5px; cursor:pointer;">Delete</button>
            </div>
        `;
    });
    
    document.getElementById('incidentList').innerHTML = html;
}

function deleteIncident(id) {
    if(confirm("Delete this record?")) {
        let incidents = JSON.parse(localStorage.getItem('incidents') || '[]');
        incidents = incidents.filter(inc => inc.id !== id);
        localStorage.setItem('incidents', JSON.stringify(incidents));
        viewIncidents(); // Refresh view
    }
}

function clearAllIncidents() {
    if(confirm("⚠️ Delete ALL records? This cannot be undone!")) {
        localStorage.removeItem('incidents');
        document.getElementById('incidentList').innerHTML = '<p class="empty-msg">All records cleared</p>';
        alert("✅ All records deleted");
    }
}

// Auto-load incidents when page opens
document.addEventListener('DOMContentLoaded', function() {
    // Check if we should show incidents
    if(document.getElementById('incidentList')) {
        viewIncidents();
    }
});