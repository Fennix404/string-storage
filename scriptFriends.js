
const API_URL = "https://s084y4k0bj.execute-api.us-east-1.amazonaws.com/manage";
var i = 0;
var colorList = ["#c4ffff", "#fdac9c", "#ffe6a1", "#fcd3f2", "#acffaf", "#c5cafd", "#dcbcff", "#feffb0", "#c5c5c5", "#fcfcfc", "#8effe3", "#d6b27b"];
var hidingLists = false;

async function initalizeCard() {
    const currentUser = localStorage.getItem("currentUser");
    const numStrings = localStorage.getItem("numStrings");
    const userpfp = localStorage.getItem("userPFP");
    const title = localStorage.getItem("title");
    const achievements = JSON.parse(localStorage.getItem("achievements"));
    const faveString = localStorage.getItem("faveString");
    const timesLoggedOn = localStorage.getItem("timesLoggedOn");
    const totalAdded = localStorage.getItem("totalAdded");
    const usercolor = localStorage.getItem("cardColor");

    const yourcardtext = document.getElementById("yourcardtext");
    const yourcard = document.getElementById("usercard");

    if (!currentUser || numStrings === null) {
        window.location.href = "index.html";
        return;
    }

    const pfpelement = document.getElementById("pfp");
    if (!(userpfp.trim().length === 0)){
        pfpelement.src = `${userpfp}?t=${Date.now()}`;
        pfpelement.onload = function() {
            pfpelement.style.opacity = "1";
        };
    }
    else {
        pfpelement.style.opacity = "1";
    }

    yourcardtext.innerHTML = `${currentUser} - <i>${title}</i><br>
    <hr class="cardhr">
    Favorite String: <i>${faveString}</i><br>
    Total Strings Added: <i>${totalAdded}</i><br>
    Times Logged On: <i>${timesLoggedOn}</i><br>
    Achievements: `;

    yourcard.style.backgroundColor = usercolor;

    if (!achievements || achievements.length === 0) {
        yourcardtext.innerHTML += "None...";
    }
    else {
        yourcardtext.innerHTML += "<i>" + achievements.length + "/20</i>";
        // for (let i = 0; i < achievements.length; i++) {
        //     yourcardtext.innerHTML += `<i>${achievements[i].title}</i>, `;
        // }
        // yourcardtext.innerHTML = yourcardtext.innerHTML.slice(0, -2);
    }
    jumpindex();

    //now that your card is made, fetch the latest data of yo friends and poopulate thine list
    await populateLists();

}

async function populateLists() {
    try {
        const username = localStorage.getItem("currentUser");

        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ username, action: "POPULATEFRIENDSANDPENDING" })
        });

        const data = await response.json();

        if (response.status === 200) {
            initializeFriendCards(data.user.friendList);
            initializeIncomingRequests(data.user.pendingRequests);
        }
        else {
            alert("Error fetching friend data: " + data.message);
        }

    } catch (error) {
        console.error("Network Error:", error);
    }
}

function initializeFriendCards(stuff) {
    const friendcardlist = document.getElementById("friendcardlist");
    const defaultPfp = "defaultpfp.jpg";
    if (!stuff || stuff.length === 0) {
        friendcardlist.innerHTML = "<p>No friends...</p>";
        return;
    }
    friendcardlist.innerHTML = "";

    let text = "";
    for (let i = 0; i < stuff.length; i++) {
        text += 
        `<div class="yourcard" style="background-color: ${stuff[i].cardColor || '#c4ffff'};">
            <img src="${stuff[i].pfpUrl || defaultPfp}?t=${Date.now()}" class="friendpfp" style="opacity: 1;">
            <div class="cardtext2">
                ${stuff[i].username} - <i>${stuff[i].title}</i><br>
                <hr class="cardhr">
                Favorite String: <i>${stuff[i].favoriteString}</i><br>
                Total Strings Added: <i>${stuff[i].totalAdded}</i><br>
                Times Logged On: <i>${stuff[i].timesLoggedOn}</i><br>
                Achievements: <i>${stuff[i].achievements.length}/20</i><br>
            </div>
        </div>`;
    }
    friendcardlist.innerHTML = text;

}

function initializeIncomingRequests(stuff) {
    const incomingRequestsList = document.getElementById("incomingRequestsList");
    const defaultPfp = "defaultpfp.jpg";
    if (!stuff || stuff.length === 0) {
        incomingRequestsList.innerHTML = "<p>No incoming friend requests!</p>";
        return;
    }
    incomingRequestsList.innerHTML = "";

    let text = "";
    for (let i = 0; i < stuff.length; i++) {
        text += 
        `<div class="yourcard" style="background-color: ${stuff[i].cardColor || '#c4ffff'};">
            <img src="${stuff[i].pfpUrl || defaultPfp}?t=${Date.now()}" class="friendpfp" style="opacity: 1;">
            <div class="cardtext2">
                ${stuff[i].username} - <i>${stuff[i].title}</i><br>
                <hr class="cardhr">
                <button onclick="handleFriendRequest('${stuff[i].username}', true)">Accept</button>
                <button onclick="handleFriendRequest('${stuff[i].username}', false)">Decline</button>
            </div>
        </div>`;
    }
    incomingRequestsList.innerHTML = text;
}

async function sendFriendRequest() {
    const statusMsg = document.getElementById("status");

    try {
        const username = localStorage.getItem("currentUser");
        const target = document.getElementById("targUser").value;

        if (!target || target.trim() === "") {
            statusMsg.innerHTML = "There ain't nobody named nothing on this darn app! Fah!";
            return;
        }

        statusMsg.innerHTML = "Sending a friend request to " + target + "..."

        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ username, target, action: "SENDFRIENDREQUEST" })
        });

        const data = await response.json();

        if (response.status === 200) {
            statusMsg.innerHTML = "Request successfully sent to " + target + "! Now we wait...";
        }
        
        else if (response.status === 404) {
            statusMsg.innerHTML = "Oh? That user doesn't exist...";
        }

        else if (response.status === 400) {
            statusMsg.innerHTML = "Are you a narcissist? You can't befriend yourself...";
        }

        else if (response.status === 401) {
            statusMsg.innerHTML = "Patience, my friend. You already sent a request to " + target + "...";
        }

        else if (response.status === 402) {
            statusMsg.innerHTML = target + " has already sent you a friend request! What are you waiting for?";
        }

        else if (response.status === 403) {
            statusMsg.innerHTML = "You're already friends with " + target + "! You two must be close...";
        }
        
        else {
            statusMsg.innerHTML = "some other error hapend";
        }

    } catch (error) {
        console.error("Network Error:", error);
        statusMsg.innerHTML = "some other error hapend";
    }
}

async function handleFriendRequest(name, accepting) {
    const statusMsg = document.getElementById("status");

    try {
        const username = localStorage.getItem("currentUser");
        if (accepting) {
            statusMsg.innerHTML = "Befriending " + name + "...!"
        }
        else {
            statusMsg.innerHTML = "Declining " + name + "'s friend request..."
        }

        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ username, target: name, accept: accepting, action: "ACCEPTDECLINEFRIENDREQUEST" })
        });

        const data = await response.json();

        if (response.status === 200) {
            if (accepting) {
                statusMsg.innerHTML = "You're now friends with " + name + "! Yay!";
            }
            else {
                statusMsg.innerHTML = "You have declined " + name + "'s friend request.";
            }
            await populateLists();
        }

        else if (response.status === 404) {
            statusMsg.innerHTML = "That user doesn't exist anymore... rest in peace, " + name + "...";
        }

        else {
            statusMsg.innerHTML = "no friend yes no either no";
        }

    } catch (error) {
        console.error("Network Error:", error);
        statusMsg.innerHTML = "no friend yes no either no";
    }
}

async function deleteFriend() {
    const statusMsg = document.getElementById("status");

    try {
        const username = localStorage.getItem("currentUser");
        const target = document.getElementById("targUser").value;

        if (!target || target.trim() === "") {
            statusMsg.innerHTML = "This button will delete the inputted user from your friend list. Beware!";
            return;
        }

        statusMsg.innerHTML = "Deleting " + target + "'s Friend Card...";

        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ username, target, action: "DELETEFRIEND" })
        });

        const data = await response.json();

        if (response.status === 200) {
            statusMsg.innerHTML = "You're no longer friends with " + target + ".";
            await populateLists();
        }

        else if (response.status === 401 && false) {
            statusMsg.innerHTML = "You don't have any friends to delete...";
        }

        else if (response.status === 402 || response.status === 401) {
            statusMsg.innerHTML = "You're not even friends with " + target + "!";
        }

        else if (response.status === 403) {
            statusMsg.innerHTML = target + " is just a pending request. Decline or accept it first!";
        }

        else if (response.status === 404) {
            statusMsg.innerHTML = "That's not even a real user...";
        }

        else if (response.status === 405) {
            statusMsg.innerHTML = "You still have an outgoing request to " + target + ". Wait for it to get resolved!";
        }

        else {
            statusMsg.innerHTML = "hnng? Could not eleminitate friend?";
        }

    } catch (error) {
        console.error("Network Error:", error);
        statusMsg.innerHTML = "hnng? Could not eleminitate friend?";
    }
}

function toggleCardColor() {
    const card = document.getElementById("usercard");
    i = (i + 1) % colorList.length;
    card.style.backgroundColor = colorList[i];
    const statusMsg = document.getElementById("status");
    
    switch (i){
        case 0:
            statusMsg.innerHTML = "This is Default Blue. Nothing like the basics, no?";
            break;
        case 1:
            statusMsg.innerHTML = "This is Chewy Red. You like? Be sure to set it so the world can see!";
            break;
        case 2:
            statusMsg.innerHTML = "This is Aged Orange. A bit of a dry flavor, I say";
            break;
        case 3:
            statusMsg.innerHTML = "This is Lovely Pink. The kind of color that would smell lovely!";
            break;
        case 4:
            statusMsg.innerHTML = "This is Zesty Green. One of the good greens in my book";
            break;
        case 5:
            statusMsg.innerHTML = "This is... a Purple? Or is it a Blue? Whatever. If you like it you can set it";
            break;
        case 6:
            statusMsg.innerHTML = "This is Deep Lavender. For those who love lavender and then some";
            break;
        case 7: 
            statusMsg.innerHTML = "This is Joyous Yellow. So bright, so sunny, so funny!";
            break;
        case 8:
            statusMsg.innerHTML = "This is Ashed Gray. The darkest option we offer. Hope it's enough!";
            break;
        case 9:
            statusMsg.innerHTML = "This is Ghosty White&trade;. The official color for my sheets!";
            break;
        case 10:
            statusMsg.innerHTML = "This is Tubular Turquiose. The CEO's favorite!";
            break;
        case 11:
            statusMsg.innerHTML = "This is Vintage Brown. We needed something for our older audience";
            break;
    }
}

async function setCardColor() {
    const statusMsg = document.getElementById("status");

    try {
        const username = localStorage.getItem("currentUser");
        statusMsg.innerHTML = "Updating card color...";

        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ username, hex: colorList[i], action: "SETCARDCOLOR" })
        });

        const data = await response.json();

        if (response.status === 200) {
            statusMsg.innerHTML = "Your card color is set for the world to see!";
            localStorage.setItem("cardColor", colorList[i]);
        }

        else if (response.status === 403) {
            statusMsg.innerHTML = "Don't worry, that color is already set.";
        }

        else {
            statusMsg.innerHTML = "Something went wrong... unrelated to your hue...";
        }

    } catch (error) {
        console.error("Network Error:", error);
        statusMsg.innerHTML = "color i HATE";
    }
}

async function toggleHideLists() {
    const currentUser = localStorage.getItem("currentUser");
    const theButton = document.getElementById("togglelists");
    const friendcardlist = document.getElementById("friendcardlist");
    const incomingRequestsList = document.getElementById("incomingRequestsList");
    const statusMsg = document.getElementById("status");

    if (!currentUser) {
        return
    }

    if (!hidingLists) {
        hidingLists = true;
    }
    else {
        hidingLists = false;
    }

    if (hidingLists) {
        theButton.innerHTML = "Reload Friend Cards"
        if (friendcardlist.querySelector(".yourcard")) {
            friendcardlist.innerHTML = "<p><i>Friend Cards Hidden...</i></p>";
        }
        if (incomingRequestsList.querySelector(".yourcard")) {
            incomingRequestsList.innerHTML = "<p><i>Friend Requests Hidden...</i></p>";
        }
    }
    else {
        await populateLists();
        theButton.innerHTML = "Hide Friend Cards"
    }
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

function jumpindex(){
    const userCol = localStorage.getItem("cardColor");
    for (let ind = 0; ind < colorList.length; ind++){
        if (colorList[ind] == userCol){
            break;
        }
        i += 1;
        if (i > colorList.length){
            i = 0;
        }
    }
}

window.onload = initalizeCard;