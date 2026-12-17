
const API_URL = "https://s084y4k0bj.execute-api.us-east-1.amazonaws.com/manage";

//0 = load by total strings added
//1 = load by logins
function initializePage(type) {
    const currentUser = localStorage.getItem("currentUser");
    const numStrings = localStorage.getItem("numStrings");

    if (!currentUser || numStrings === null) {
        window.location.href = "index.html";
        return;
    }

    // const userpfp = localStorage.getItem("userPFP");
    // const title = localStorage.getItem("title");
    // const achievements = JSON.parse(localStorage.getItem("achievements"));
    // const faveString = localStorage.getItem("faveString");
    // const timesLoggedOn = localStorage.getItem("timesLoggedOn");
    // const totalAdded = localStorage.getItem("totalAdded");
    // const usercolor = localStorage.getItem("cardColor");

    // const yourcardtext = document.getElementById("yourcardtext");
    // const yourcard = document.getElementById("usercard");

    // const pfpelement = document.getElementById("pfp");
    // if (!(userpfp.trim().length === 0)){
    //     pfpelement.src = `${userpfp}?t=${Date.now()}`;
    //     pfpelement.onload = function() {
    //         pfpelement.style.opacity = "1";
    //     };
    // }
    // else {
    //     pfpelement.style.opacity = "1";
    // }

    // yourcardtext.innerHTML = `${currentUser} - <i>${title}</i><br>
    // <hr class="cardhr">
    // Favorite String: <i>${faveString}</i><br>
    // Total Strings Added: <i>${totalAdded}</i><br>
    // Times Logged On: <i>${timesLoggedOn}</i><br>
    // Achievements: `;

    // yourcard.style.backgroundColor = usercolor;

    // if (!achievements || achievements.length === 0) {
    //     yourcardtext.innerHTML += "None...";
    // }
    // else {
    //     yourcardtext.innerHTML += "<i>" + achievements.length + "/20</i>";
    // }

    //now that your card is made, fetch the latest data of yo friends and poopulate thine list
    loadRankingsBrancher(type);
}

function loadRankingsBrancher(type) {
    document.getElementById("friendranking").innerHTML = "<p>Loading...</p>";
    document.getElementById("globalranking").innerHTML = "<p>Wait a Minute...</p>";
    loadRankings(type, false, document.getElementById("friendranking")); //FRIEND RANKING
    loadRankings(type, true, document.getElementById("globalranking")); //GLOBAL RANKING
}

async function loadRankings(type, globalRank, pageText) {

    try {
        const username = localStorage.getItem("currentUser");

        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ username, rankOn : type, globalRank, action: "LOADRANKINGS" })
        });

        const data = await response.json();

        if (response.status === 200) {
            populateFrontend(data.user.ranking, type, pageText);
        }
        else {
            pageText.innerHTML = "Eror rankings no worked"
        }

    } catch (error) {
        console.error("Network Error:", error);
    }
}

function populateFrontend(stuff, type, pageText) {
    const defaultPfp = "defaultpfp.jpg";
    if (!stuff || stuff.length === 1) {
        pageText.innerHTML = "<p>No friends...</p>";
        return;
    }
    pageText.innerHTML = "";
    let text = "";
    const statKey = (type == 0) ? "totalAdded" : "timesLoggedOn";
    let currentRank = 1;

    if (type == 0){ //ranked by total added
        for (let i = 0; i < stuff.length; i++) {
        
            //do this to make the number better
            const score = stuff[i][statKey] ?? 0;
            const prevScore = i > 0 ? (stuff[i - 1][statKey] ?? 0) : null;

            // advance rank when current player doesnt tie with person above
            if (i > 0 && score < prevScore) {
                currentRank = i + 1;
            }

            text += 
            `<div class="ranking-list">
            <p class="rank-number">#${currentRank}</p>
            <div class="yourcard" style="background-color: ${stuff[i].cardColor || '#c4ffff'};">
                <img src="${stuff[i].pfpUrl || defaultPfp}?t=${Date.now()}" class="friendpfp" style="opacity: 1;">
                <div class="cardtext2">
                    ${stuff[i].username} - <i>${stuff[i].title}</i><br>
                    <hr class="cardhr">
                    Favorite String: <i>${stuff[i].favoriteString || "None..."}</i><br>
                    Total Strings Added: <i>${stuff[i].totalAdded}</i><br>
                </div>
            </div>
            </div>`;
        }
    }

    else if (type == 1){ //ranked by loggs on
        for (let i = 0; i < stuff.length; i++) {

            //do this to make the number better
            const score = stuff[i][statKey] ?? 0;
            const prevScore = i > 0 ? (stuff[i - 1][statKey] ?? 0) : null;

            // advance rank when current player doesnt tie with person above
            if (i > 0 && score < prevScore) {
                currentRank = i + 1;
            }

            text += 
            `<div class="ranking-list">
            <p class="rank-number">#${currentRank}</p>
            <div class="yourcard" style="background-color: ${stuff[i].cardColor || '#c4ffff'};">
                <img src="${stuff[i].pfpUrl || defaultPfp}?t=${Date.now()}" class="friendpfp" style="opacity: 1;">
                <div class="cardtext2">
                    ${stuff[i].username} - <i>${stuff[i].title}</i><br>
                    <hr class="cardhr">
                    Favorite String: <i>${stuff[i].favoriteString || "None..."}</i><br>
                    Times Logged On: <i>${stuff[i].timesLoggedOn}</i><br></br>
                </div>
            </div>
            </div>`;
        }
    }
    text += `<p><i> Ranked out of ${stuff.length} users! </i></p>`;
    pageText.innerHTML = text;

}

async function logout() {
    localStorage.clear();
    window.location.href = "index.html";
}

//prevents desync bugs with multiple sessions in multiple tabs
function clense(name, num, list){
    localStorage.removeItem("userStrings");
    localStorage.removeItem("numStrings");
    localStorage.removeItem("currentUser");

    localStorage.setItem("currentUser", name);
    localStorage.setItem("numStrings", num);
    localStorage.setItem("userStrings", JSON.stringify(list));
}

window.onload = initializePage(0);