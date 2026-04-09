const API_URL = 'https://lldev.thespacedevs.com/2.2.0/launch/upcoming/?limit=5';

let nextLaunchDate = null;
let timerInterval = null;

async function fetchLaunches() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('API request failed');
        const data = await response.json();
        
        if (data.results && data.results.length > 0) {
            let upcomingLaunches = data.results.filter(l => new Date(l.net).getTime() > new Date().getTime());
            if (upcomingLaunches.length === 0) upcomingLaunches = data.results; // Fallback
            
            populateHeroLaunch(upcomingLaunches[0]);
            populateQueue(upcomingLaunches.slice(1));
        } else {
            showError('No upcoming launches found.');
        }
    } catch (error) {
        console.error('Error fetching data:', error);
        showError('Failed to load launch data. Retrying...');
        // Retry logic could be added here
    }
}

function populateHeroLaunch(launch) {
    document.querySelector('.loader').style.display = 'none';
    document.querySelector('.featured-content').style.display = 'block';
    
    // Extract metadata
    const missionName = launch.mission ? launch.mission.name : launch.name.split('|')[1]?.trim() || launch.name;
    const rocketName = launch.rocket?.configuration?.name || launch.name.split('|')[0]?.trim() || 'Unknown Rocket';
    let locationName = 'Unknown Location';
    if (launch.pad) {
        locationName = launch.pad.location ? launch.pad.location.name : launch.pad.name;
    }

    // Populate DOM
    document.getElementById('hero-mission-name').textContent = missionName;
    document.getElementById('hero-rocket-name').textContent = rocketName;
    document.getElementById('hero-location').textContent = locationName;
    
    // Format date text
    const netDate = new Date(launch.net);
    const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' };
    document.getElementById('hero-date').textContent = netDate.toLocaleDateString(undefined, options);

    // Set Background Image
    if (launch.image) {
        const bgEl = document.getElementById('hero-bg');
        bgEl.style.backgroundImage = `url(${launch.image})`;
        bgEl.style.display = 'block';
    }

    // Start Timer
    nextLaunchDate = netDate.getTime();
    if (timerInterval) clearInterval(timerInterval);
    updateTimer(); // Initial call
    timerInterval = setInterval(updateTimer, 1000);
    
    // Remove loading class to remove animations if any
    document.getElementById('next-launch-section').classList.remove('loading');
}

function updateTimer() {
    if (!nextLaunchDate) return;
    
    const now = new Date().getTime();
    const distance = nextLaunchDate - now;

    if (distance < 0) {
        clearInterval(timerInterval);
        document.getElementById('days').textContent = '00';
        document.getElementById('hours').textContent = '00';
        document.getElementById('minutes').textContent = '00';
        document.getElementById('seconds').textContent = '00';
        document.querySelector('.countdown-label').textContent = 'LIFTOFF OR DELAYED';
        document.querySelector('.countdown-label').style.color = 'var(--alert)';
        return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    document.getElementById('days').textContent = String(days).padStart(2, '0');
    document.getElementById('hours').textContent = String(hours).padStart(2, '0');
    document.getElementById('minutes').textContent = String(minutes).padStart(2, '0');
    document.getElementById('seconds').textContent = String(seconds).padStart(2, '0');
}

function populateQueue(launches) {
    const grid = document.getElementById('queue-grid');
    grid.innerHTML = '';
    
    launches.forEach(launch => {
        const missionName = launch.mission ? launch.mission.name : launch.name.split('|')[1]?.trim() || launch.name;
        const rocketName = launch.rocket?.configuration?.name || launch.name.split('|')[0]?.trim() || 'Unknown Rocket';
        const dateStr = new Date(launch.net).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit' });
        
        let loc = launch.pad?.location?.name || launch.pad?.name || 'Unknown';
        // Truncate location if too long
        if (loc.length > 35) loc = loc.substring(0, 32) + '...';

        const card = document.createElement('div');
        card.className = 'launch-card';
        card.innerHTML = `
            <div>
                <span class="card-date">${dateStr}</span>
                <h4 class="card-mission">${missionName}</h4>
                <div class="card-rocket">${rocketName}</div>
            </div>
            <div class="card-location">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                ${loc}
            </div>
        `;
        grid.appendChild(card);
    });
}

function showError(msg) {
    document.querySelector('.loader').textContent = msg;
    document.querySelector('.loader').style.color = 'var(--alert)';
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    fetchLaunches();
    // Refresh data every 5 minutes
    setInterval(fetchLaunches, 5 * 60 * 1000);
});
