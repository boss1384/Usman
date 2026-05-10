// ================== API KEY ==================
const API_KEY = "da01d7158a60be461c607c6d31470b4e";
// ============================================

let allMatches = [];

async function loadMatches() {
    document.querySelectorAll('.section').forEach(sec => {
        sec.innerHTML = `<div class="loading">🔄 Loading matches... Please wait</div>`;
    });

    try {
        const today = new Date().toISOString().split('T')[0];
        console.log("Fetching matches for date:", today);

        const res = await fetch(`https://v3.football.api-sports.io/fixtures?date=${today}`, {
            headers: { "x-apisports-key": API_KEY }
        });

        const data = await res.json();
        allMatches = data.response || [];

        console.log("Total matches fetched:", allMatches.length);

        if (allMatches.length === 0) {
            showNoMatches();
        } else {
            renderMatches(allMatches);
        }
    } catch (e) {
        console.error(e);
        document.getElementById("europe").innerHTML = `
            <div class="loading">❌ Error loading matches<br>Check internet connection</div>`;
    }
}

function renderMatches(matches) {
    let eu = "", af = "", as = "", au = "";
    let debugText = `<div style="background:#222; padding:10px; margin:10px 0; border-radius:8px; font-size:13px;">
        <strong>Total Matches: ${matches.length}</strong><br>`;

    matches.forEach(m => {
        const country = (m.league.country || "Unknown").toLowerCase();
        const league = (m.league.name || "").toLowerCase();
        const isLive = m.fixture.status.short === "1H" || m.fixture.status.short === "HT" || 
                       m.fixture.status.short === "2H";

        const html = `
            <div class="match ${isLive ? 'live' : ''}">
                <div class="league">
                    \( {m.league.logo ? `<img src=" \){m.league.logo}" alt="">` : ''}
                    ${m.league.name} • ${m.league.country}
                </div>
                <div class="teams">
                    <span>${m.teams.home.name}</span>
                    <span class="score">${m.goals.home ?? 0} - ${m.goals.away ?? 0}</span>
                    <span>${m.teams.away.name}</span>
                </div>
                <div class="info">
                    ${m.fixture.status.long}
                </div>
            </div>
        `;

        debugText += `• ${country} - ${league}<br>`;

        // More flexible categorization
        if (country.includes("england") || country.includes("spain") || country.includes("italy") || 
            country.includes("france") || country.includes("germany") || country.includes("portugal") || 
            country.includes("netherlands") || league.includes("premier") || league.includes("la liga") || 
            league.includes("serie a") || league.includes("bundesliga")) {
            eu += html;
        } 
        else if (country.includes("nigeria") || country.includes("egypt") || country.includes("morocco") || 
                 country.includes("ghana") || country.includes("south africa") || country.includes("algeria") || 
                 league.includes("africa") || league.includes("caf")) {
            af += html;
        } 
        else if (country.includes("japan") || country.includes("china") || country.includes("saudi") || 
                 country.includes("korea") || country.includes("india") || country.includes("iran") || 
                 country.includes("uae") || league.includes("afc")) {
            as += html;
        } 
        else {
            au += html;
        }
    });

    debugText += "</div>";

    // Put debug info in Europe tab
    document.getElementById("europe").innerHTML = debugText + (eu || `<div class="loading">No European matches</div>`);
    document.getElementById("africa").innerHTML = af || `<div class="loading">No African matches today</div>`;
    document.getElementById("asia").innerHTML = as || `<div class="loading">No Asian matches today</div>`;
    document.getElementById("aus").innerHTML = au || `<div class="loading">No other matches today</div>`;
}

function showNoMatches() {
    const msg = `<div class="loading">No matches found for today.<br>Try again later!</div>`;
    document.querySelectorAll('.section').forEach(sec => sec.innerHTML = msg);
}

function showSection(id) {
    document.querySelectorAll('.section').forEach(sec => sec.classList.remove('active'));
    document.getElementById(id).classList.add('active');

    document.querySelectorAll('.nav button').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('onclick').includes(`'${id}'`));
    });
}

// Start the app
loadMatches();
setInterval(loadMatches, 120000);
