const supabaseUrl = "https://jbvqgrhruisgwvkamlts.supabase.co";
const supabaseKey = "sb_publishable_zj1nwUqi1EhjqP7LxmalGQ_HfNltpbR";

const supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);

const firebaseConfig = {
    apiKey: "AIzaSyD5sBEZ5N_7V4znA98ZU-BMCt4L4VGVY_c",
    authDomain: "memorie-tree.firebaseapp.com",
    databaseURL: "https://memorie-tree-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "memorie-tree",
    storageBucket: "memorie-tree.firebasestorage.app",
    messagingSenderId: "850310546917",
    appId: "1:850310546917:web:23a9ae67bf7a1122e61b0c"
};

console.log("Supabase:", supabaseClient ? "Connected" : "Not connected");

supabaseClient.storage.listBuckets()
    .then(({ data, error }) => {
        if (error) {
            console.error("Supabase error:", error.message);
        } else {
            console.log("Supabase storage:", data);
        }
    });

firebase.initializeApp(firebaseConfig);

const database = firebase.database();
const auth = firebase.auth();

const notebook = database.ref("gifts");
const privateNotebook = database.ref("privateGifts");
const privateMarkers = database.ref("privateGiftMarkers");

const ADMIN_UID = "4ZUKdU9P9cRfZTWYVWS1aSb5SED3";

const trees = [
    document.getElementById("tree1"),
    document.getElementById("tree2"),
    document.getElementById("tree3"),
    document.getElementById("tree4")
];
const count = document.getElementById("count");
const hint = document.getElementById("hint");
const hangButton = document.getElementById("hangButton");
const cancelButton = document.getElementById("cancelButton");

const writeBox = document.getElementById("writeBox");
const form = document.getElementById("form");
const nameInput = document.getElementById("nameInput");
const messageInput = document.getElementById("messageInput");
const formCancel = document.getElementById("formCancel");
const privateMessage = document.getElementById("privateMessage");
const photoInput = document.getElementById("photoInput");
const musicLinkInput = document.getElementById("musicLinkInput");
const unlockDateInput = document.getElementById("unlockDateInput");

const readBox = document.getElementById("readBox");
const readGift = document.getElementById("readGift");
const readMessage = document.getElementById("readMessage");
const readName = document.getElementById("readName");
const readAdmin = document.getElementById("readAdmin");
const closeButton = document.getElementById("closeButton");
const deleteButton = document.getElementById("deleteButton");
const readPhoto = document.getElementById("readPhoto");
const readMusicLink = document.getElementById("readMusicLink");
const readUnlockDate = document.getElementById("readUnlockDate");
const editButton = document.getElementById("editButton");
const deleteMyGiftButton = document.getElementById("deleteMyGiftButton");

const loginButton = document.getElementById("loginButton");
const logoutButton = document.getElementById("logoutButton");
const loginBox = document.getElementById("loginBox");
const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("emailInput");
const passwordInput = document.getElementById("passwordInput");
const loginCancel = document.getElementById("loginCancel");
const loginError = document.getElementById("loginError");
const settingsButton = document.getElementById("settingsButton");
const settingsBox = document.getElementById("settingsBox");
const closeSettings = document.getElementById("closeSettings");
const saveSettings = document.getElementById("saveSettings");
const backgroundVideos = [
    document.getElementById("backgroundVideo1"),
    document.getElementById("backgroundVideo2")
];

const backgroundOptions = document.querySelectorAll("input[name='background']");
const treeOptions = document.querySelectorAll("input[name='tree']");

let tapX = 0;
let tapY = 0;
let giftCount = 0;
let placing = false;
let currentUser = null;
let currentGift = null;
let selectedTree = 0;
let editingGiftKey = null;

const displayedGifts = new Map();

function isAdmin() {
    return currentUser && currentUser.uid === ADMIN_UID;
}

function updateCount() {
    count.textContent = "gifts: " + giftCount;
}

function applySettings(background, treeIndex) {
    selectedTree = treeIndex;

    backgroundVideos.forEach((video, index) => {
        video.hidden = index !== Number(background);
    });

    trees.forEach((tree, index) => {
        tree.hidden = index !== selectedTree;
    });

    displayedGifts.forEach(image => {
        trees[selectedTree].appendChild(image);
    });
}



function showGift(gift, key, isPrivate = false) {
    const id = (isPrivate ? "private_" : "public_") + key;

    if (displayedGifts.has(id)) return;

    const image = document.createElement("img");
    image.src = gift.picture;
    image.className = "gift";
    image.style.left = gift.x + "%";
    image.style.top = gift.y + "%";

    image.addEventListener("click", async function (event) {
        event.stopPropagation();

        currentGift = {
            key: key,
            isPrivate: isPrivate,
            gift: gift
        };

        editButton.hidden = true;
        readGift.src = gift.picture;
        readAdmin.hidden = true;
        deleteButton.hidden = true;

        if (isPrivate && !isAdmin()) {
            readMessage.textContent = "🔒 This message is private!";
            readName.textContent = "";
            readBox.showModal();
            return;
        }

        if (isPrivate) {
            try {
                const snapshot = await privateNotebook.child(key).once("value");

                if (!snapshot.exists()) {
                    readMessage.textContent = "This message is no longer available.";
                    readName.textContent = "";
                    readBox.showModal();
                    return;
                }

                const fullGift = snapshot.val();

                readMessage.textContent = fullGift.message;
                readName.textContent = "from " + fullGift.name;
                readAdmin.hidden = fullGift.isAdmin !== true;
                deleteButton.hidden = false;
            } catch (error) {
                alert("Message could not be loaded.");
                return;
            }
        } else {
            readMessage.textContent = gift.message;
            readName.textContent = "from " + gift.name;
            readAdmin.hidden = gift.isAdmin !== true;
            deleteButton.hidden = !isAdmin();
            editButton.hidden = isPrivate || !currentUser || gift.senderUid !== currentUser.uid;
        }

        readBox.showModal();
    });

trees[selectedTree].appendChild(image);
displayedGifts.set(id,image);

    giftCount++;
    updateCount();
}

function removeGift(key, isPrivate = false) {
    const id = (isPrivate ? "private_" : "public_") + key;
    const image = displayedGifts.get(id);

    if (!image) return;

    image.remove();
    displayedGifts.delete(id);

    giftCount--;
    updateCount();
}

notebook.on("child_added", function (snapshot) {
    showGift(snapshot.val(), snapshot.key);
});

notebook.on("child_removed", function (snapshot) {
    removeGift(snapshot.key);
});

privateMarkers.on("child_added", function (snapshot) {
    showGift(snapshot.val(), snapshot.key, true);
});

privateMarkers.on("child_removed", function (snapshot) {
    removeGift(snapshot.key, true);
});

loginButton.addEventListener("click", function () {
    loginBox.showModal();
});

const savedBackground = localStorage.getItem("selectedBackground") || "0";
const savedTree = Number(localStorage.getItem("selectedTree") || "0");

applySettings(savedBackground, savedTree);

backgroundOptions[savedBackground].checked = true;
treeOptions[savedTree].checked = true;
settingsButton.addEventListener("click", function () {
    backgroundOptions[Number(localStorage.getItem("selectedBackground") || "0")].checked = true;
    treeOptions[Number(localStorage.getItem("selectedTree") || "0")].checked = true;

    settingsBox.showModal();
});

closeSettings.addEventListener("click", function(){
    settingsBox.close();
});

saveSettings.addEventListener("click", function () {
    const background = document.querySelector("input[name='background']:checked");
    const tree = document.querySelector("input[name='tree']:checked");

    if (!background || !tree) return;

    const backgroundIndex = background.value === "background1.mp4" ? 0 : 1;
    const treeIndex = Number(tree.value.replace("tree", "").replace(".png", "")) - 1;

    localStorage.setItem("selectedBackground", backgroundIndex);
    localStorage.setItem("selectedTree", treeIndex);

    applySettings(backgroundIndex, treeIndex);
    settingsBox.close();
});

loginCancel.addEventListener("click", function () {
    loginBox.close();
});

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    loginError.textContent = "";

    try {
        await auth.signInWithEmailAndPassword(
            emailInput.value,
            passwordInput.value
        );

        loginForm.reset();
        loginBox.close();
    } catch (error) {
        loginError.textContent = "Login failed. Check your email and password.";
    }
});

logoutButton.addEventListener("click", function () {
    auth.signOut();
});

auth.onAuthStateChanged(async function (user) {
    if (!user) {
        try {
            await auth.signInAnonymously();
        } catch (error) {
            console.error("Anonymous sign-in failed:", error);
        }
        return;
    }

    currentUser = user;

    const admin = user.uid === ADMIN_UID;

    loginButton.hidden = admin;
    logoutButton.hidden = !admin;
});

hangButton.addEventListener("click", function () {
    placing = true;
    trees[selectedTree].classList.add("placing");
    hint.hidden = false;
    hangButton.hidden = true;
    cancelButton.hidden = false;
});

function stopPlacing() {
    placing = false;
    trees[selectedTree].classList.remove("placing");
    hint.hidden = true;
    hangButton.hidden = false;
    cancelButton.hidden = true;
}

cancelButton.addEventListener("click", stopPlacing);

trees.forEach((tree, index) => {
    tree.addEventListener("click", function (event) {
        if (!placing || index !== selectedTree) return;

        const box = tree.getBoundingClientRect();

        tapX = Math.round((event.clientX - box.left) / box.width * 100);
        tapY = Math.round((event.clientY - box.top) / box.height * 100);

        stopPlacing();
        writeBox.showModal();
    });
});

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const selectedGift = form.querySelector("input[name='gift']:checked");
    if (!selectedGift) return;

    const admin = !!isAdmin();

    const gift = {
        name: nameInput.value.trim(),
        message: messageInput.value.trim(),
        picture: selectedGift.value,
        x: tapX,
        y: tapY,
        tree: selectedTree,
        isAdmin: admin,
        senderUid: currentUser.uid
    };

    try {
if (editingGiftKey) {
    await notebook.child(editingGiftKey).update({
        name: gift.name,
        message: gift.message,
        picture: gift.picture
    });

    editingGiftKey = null;
} else if (privateMessage.checked) {
    const key = privateNotebook.push().key;

    const updates = {};

    updates["privateGifts/" + key] = gift;
    updates["privateGiftMarkers/" + key] = {
        picture: gift.picture,
        x: gift.x,
        y: gift.y,
        isAdmin: gift.isAdmin,
        tree: gift.tree
    };

    await database.ref().update(updates);
} else {
    await notebook.push(gift);
}

        editingGiftKey = null;        
        form.reset();
        writeBox.close();
    } catch (error) {
        alert("Your gift could not be saved. Please try again.");
    }
});

formCancel.addEventListener("click", function () {
    writeBox.close();
});

editButton.addEventListener("click", function () {
    if (!currentGift || currentGift.isPrivate) return;
    if (currentGift.gift.senderUid !== currentUser?.uid) return;

    const gift = currentGift.gift;

    editingGiftKey = currentGift.key;
    deleteMyGiftButton.hidden = false;

    nameInput.value = gift.name;
    messageInput.value = gift.message;

    const giftOption = form.querySelector(
        `input[name="gift"][value="${gift.picture}"]`
    );

    if (giftOption) giftOption.checked = true;

    privateMessage.checked = false;

    readBox.close();
deleteMyGiftButton.hidden = false;
writeBox.showModal();
});

closeButton.addEventListener("click", function () {
    readBox.close();
});

deleteButton.addEventListener("click", async function () {
    if (!isAdmin() || !currentGift) return;

    if (!confirm("Are you sure you want to delete this message?")) return;

    try {
        const key = currentGift.key;

        if (currentGift.isPrivate) {
            const updates = {};

            updates["privateGifts/" + key] = null;
            updates["privateGiftMarkers/" + key] = null;

            await database.ref().update(updates);
        } else {
            await notebook.child(key).remove();
        }

        currentGift = null;
        readBox.close();
    } catch (error) {
        alert("Message could not be deleted.");
    }
    
});
deleteMyGiftButton.addEventListener("click", async function () {
    if (!editingGiftKey || !currentUser) return;

    if (!confirm("Are you sure you want to delete your gift?")) return;

    try {
        const snapshot = await notebook.child(editingGiftKey).once("value");

        if (!snapshot.exists() || snapshot.val().senderUid !== currentUser.uid) {
            alert("You cannot delete this gift.");
            return;
        }

        await notebook.child(editingGiftKey).remove();

        editingGiftKey = null;
        currentGift = null;

        form.reset();
        writeBox.close();
    } catch (error) {
        console.error(error);
        alert("Your gift could not be deleted.");
    }
});


const audioPlayer = document.getElementById("audioPlayer");
const musicTitle = document.getElementById("musicTitle");
const musicStatus = document.getElementById("musicStatus");
const playPause = document.getElementById("playPause");
const previousTrack = document.getElementById("previousTrack");
const nextTrack = document.getElementById("nextTrack");
const musicProgress = document.getElementById("musicProgress");

const tracks = [
    { name: "Christmas Night", src: "music/track1.mp3" },
    { name: "Winter Melody", src: "music/track2.mp3" },
    { name: "Christmas", src: "music/track3.mp3" }
];

let currentTrack = 0;
let history = [];

function loadTrack(index) {
    currentTrack = index;
    audioPlayer.src = tracks[index].src;
    musicTitle.textContent = tracks[index].name;
    musicProgress.value = 0;
}

function getRandomTrack() {
    if (tracks.length === 1) return currentTrack;

    let next;

    do {
        next = Math.floor(Math.random() * tracks.length);
    } while (next === currentTrack);

    return next;
}

async function playTrack(index) {
    if (index !== currentTrack) {
        history.push(currentTrack);
    }

    loadTrack(index);

    try {
        await audioPlayer.play();
        musicStatus.textContent = "Now playing";
    } catch (error) {
        musicStatus.textContent = "Music could not be played";
        console.error("Music error:", error);
    }
}

playPause.addEventListener("click", async function () {
    if (audioPlayer.paused) {
        try {
            await audioPlayer.play();
        } catch (error) {
            musicStatus.textContent = "Music could not be played";
            console.error(error);
        }
    } else {
        audioPlayer.pause();
    }
});

nextTrack.addEventListener("click", function () {
    playTrack(getRandomTrack());
});

previousTrack.addEventListener("click", function () {
    if (history.length > 0) {
        loadTrack(history.pop());
        audioPlayer.play().catch(console.error);
    } else {
        playTrack(getRandomTrack());
    }
});

audioPlayer.addEventListener("ended", function () {
    playTrack(getRandomTrack());
});

audioPlayer.addEventListener("play", function () {
    playPause.textContent = "⏸";
    musicStatus.textContent = "Now playing";
});

audioPlayer.addEventListener("pause", function () {
    playPause.textContent = "▶";
    musicStatus.textContent = "Paused";
});

audioPlayer.addEventListener("timeupdate", function () {
    if (audioPlayer.duration) {
        musicProgress.value =
            audioPlayer.currentTime / audioPlayer.duration * 100;
    }
});

musicProgress.addEventListener("input", function () {
    if (audioPlayer.duration) {
        audioPlayer.currentTime =
            musicProgress.value / 100 * audioPlayer.duration;
    }
});

audioPlayer.addEventListener("error", function () {
    musicStatus.textContent = "Audio file not found";
    console.error("Audio file error:", audioPlayer.error);
});

loadTrack(0);
console.log("music script loaded ")

const darkModeButton = document.getElementById("darkModeButton");

let darkMode = localStorage.getItem("darkMode") === "true";

function applyDarkMode() {
    document.body.classList.toggle("dark-mode", darkMode);
    darkModeButton.textContent = darkMode ? "☀ Light Mode" : "◐ Dark Mode";
}

darkModeButton.addEventListener("click", function () {
    darkMode = !darkMode;
    localStorage.setItem("darkMode", darkMode);
    applyDarkMode();
});

applyDarkMode();

const nebulaCanvas = document.getElementById("nebulaCanvas");
const nebulaCanvases = [nebulaCanvas];
const nebulaModeButton = document.getElementById("nebulaMode");
const discoModeButton = document.getElementById("discoMode");
const nebulaToggle = document.getElementById("nebulaToggle");

let audioContext;
let analyzer;
let audioData;

let dots = [];
let explosions = [];

let nebulaMode = "orb";
let moodColor = 260;
let discoHue = 0;
let discoPulse = 0;

let previousEnergy = 0;
let previousBass = 0;
let previousTreble = 0;

let explosionCooldown = 0;
let started = false;
let nebulaEnabled = true;

function setupNebula() {
    if (audioContext) {
        audioContext.resume();
        return;
    }

    audioContext = new AudioContext();

    const source = audioContext.createMediaElementSource(audioPlayer);

    analyzer = audioContext.createAnalyser();
    analyzer.fftSize = 256;
    analyzer.smoothingTimeConstant = 0.5;

    source.connect(analyzer);
    analyzer.connect(audioContext.destination);

    audioData = new Uint8Array(analyzer.frequencyBinCount);

    createDots(220);

    audioContext.resume();

    if (!started) {
        started = true;
        drawNebula();
    }
}

audioPlayer.addEventListener("play", setupNebula);

nebulaModeButton.addEventListener("click", function () {
    nebulaMode = "orb";
});

discoModeButton.addEventListener("click", function () {
    nebulaMode = "disco";
});

nebulaToggle.addEventListener("click", function () {
    nebulaEnabled = !nebulaEnabled;

    nebulaToggle.textContent = nebulaEnabled
        ? "NEBULA: ON"
        : "NEBULA: OFF";

    if (nebulaEnabled && audioPlayer.paused === false) {
        setupNebula();
    }

    if (!nebulaEnabled) {
        nebulaCanvases.forEach(canvas => {
            const ctx = canvas.getContext("2d");
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        });
    }
});

function createDots(count) {
    const oldDots = dots;
    dots = [];

    for (let i = 0; i < count; i++) {
        if (oldDots[i]) {
            dots.push(oldDots[i]);
            continue;
        }

        dots.push({
            angle: Math.random() * Math.PI * 2,
            radius: 125 + Math.random() * 55,
            size: 1 + Math.random() * 2.5,
            speed: (Math.random() - 0.5) * 0.012,
            phase: Math.random() * Math.PI * 2,
            frequency: Math.floor(Math.random() * audioData.length),
            drift: 2 + Math.random() * 9,
            response: 15 + Math.random() * 45,
            spread: 35 + Math.random() * 100,
            currentSpread: 0,
            discoSpeed: (Math.random() - 0.5) * 0.018,
            discoRadius: 15 + Math.random() * 300,
            currentRadius: 15 + Math.random() * 300,
            discoPhase: Math.random() * Math.PI * 2,
            discoDrift: 15 + Math.random() * 65,
            discoDirection: Math.random() * Math.PI * 2,
            discoResponse: 45 + Math.random() * 130
        });
    }
}

function getAudioEnergy() {
    analyzer.getByteFrequencyData(audioData);

    let total = 0;
    let bass = 0;
    let treble = 0;
    let weighted = 0;

    for (let i = 0; i < audioData.length; i++) {
        total += audioData[i];
        weighted += audioData[i] * i;

        if (i < 15) bass += audioData[i];
        if (i >= 40) treble += audioData[i];
    }

    return {
        energy: total / audioData.length / 255,
        bass: bass / 15 / 255,
        treble: treble / (audioData.length - 40) / 255,
        centroid: weighted / (total || 1) / audioData.length
    };
}

function drawOrb (ctx, width, height){
    const sound = getAudioEnergy();

    const centerX = width / 2;
    const centerY = height / 2;

    const warmth = Math.min(1, sound.energy * 0.8 + sound.centroid * 0.7);
    const targetColor = 260 - warmth * 240;

    moodColor += (targetColor - moodColor) * 0.025;

    checkExplosion(sound, width, height);

    drawNebulaPlanet(ctx, centerX, centerY, sound);

    for (const dot of dots) {
        const frequency = audioData[dot.frequency] / 255;

        dot.angle += dot.speed;

        const movement = Math.sin(dot.phase) * dot.drift;
        dot.phase += 0.015 + frequency * 0.04;

        const radius = dot.radius + frequency * dot.response + movement;

        const spread = sound.energy * dot.spread * 1.5 +
            frequency * dot.spread * 1.8;

        dot.currentSpread +=
            (spread - dot.currentSpread) * 0.09;

        const x = centerX +
            Math.cos(dot.angle) * radius +
            Math.cos(dot.angle) * dot.currentSpread;

        const y = centerY + Math.sin(dot.angle) * radius;

        ctx.beginPath();
        ctx.arc(x, y, dot.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsl(${moodColor + frequency * 25}, 85%, ${65 + frequency * 20}%)`;
        ctx.fill();
    }

    drawExplosions(ctx);
}

function drawDisco(ctx, width, height) {
    const sound = getAudioEnergy();

    const centerX = width / 2;
    const centerY = height / 2;

    const energy = Math.pow(sound.energy, 1.4);
    const bass = Math.pow(sound.bass, 1.3);

    const speed = 0.001 + energy * 0.12 + bass * 0.16;
    const expansion = energy * 260 + bass * 220;

    discoHue = (discoHue + 0.05 + energy * 2.5) % 360;
    discoPulse += speed;

    for (let ring = 0; ring < 5; ring++) {
        const radius = 90 + ring * 85 +
            Math.sin(discoPulse * 2 + ring) * (5 + energy * 35) +
            expansion * 0.15;

        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `hsla(${(discoHue + ring * 65) % 360}, 100%, 60%, ${0.04 + energy * 0.2})`;
        ctx.lineWidth = 1 + energy * 5;
        ctx.stroke();
    }

    for (const dot of dots) {
        const frequency = audioData[dot.frequency] / 255;
        const power = Math.pow(frequency, 1.2);

        dot.discoPhase += speed + power * 0.12;
        dot.discoDirection += dot.discoSpeed * (0.03 + energy * 9 + bass * 8);

        const wave = Math.sin(dot.discoPhase) *
            (dot.discoDrift * 0.15 + energy * 100);

        const randomMotion = Math.cos(dot.phase + discoPulse) *
            (5 + energy * 100);

        const targetRadius = dot.discoRadius +
            power * dot.discoResponse * 2.2 +
            expansion +
            wave +
            randomMotion;

        dot.currentRadius +=
            (targetRadius - dot.currentRadius) * (0.015 + energy * 0.18);

        const angle = dot.discoDirection + dot.angle + discoHue * Math.PI / 180;

        const x = centerX + Math.cos(angle) * dot.currentRadius;
        const y = centerY + Math.sin(angle) * dot.currentRadius;

        const hue = (discoHue + dot.angle * 55 + frequency * 180 + dot.phase * 25) % 360;
        const size = dot.size + power * 6 + energy * 4;

        ctx.beginPath();
        ctx.arc(x, y, size * (2 + energy * 2), 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${hue}, 100%, 60%, ${0.04 + energy * 0.18})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fillStyle = `hsl(${hue}, 100%, ${55 + power * 35}%)`;
        ctx.fill();

        dot.phase += speed * 2 + power * 0.08;
    }

    const glowRadius = 180 + expansion * 1.2;

    const glow = ctx.createRadialGradient(
        centerX, centerY, 5,
        centerX, centerY, glowRadius
    );

    glow.addColorStop(0, `hsla(${discoHue}, 100%, 55%, ${0.02 + energy * 0.25})`);
    glow.addColorStop(0.35, `hsla(${(discoHue + 100) % 360}, 100%, 50%, ${0.01 + energy * 0.15})`);
    glow.addColorStop(0.7, `hsla(${(discoHue + 200) % 360}, 100%, 50%, ${0.01 + energy * 0.08})`);
    glow.addColorStop(1, "transparent");

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
}

function drawNebulaPlanet(ctx, x, y, sound) {
    const glowSize = 115 + sound.energy * 35;
    const size = 43 + sound.energy * 5;

    const atmosphere = ctx.createRadialGradient(
        x, y, 5,
        x, y, glowSize
    );

    atmosphere.addColorStop(0, `hsla(${moodColor}, 90%, 55%, ${0.08 + sound.energy * 0.12})`);
    atmosphere.addColorStop(0.45, `hsla(${moodColor + 25}, 85%, 45%, ${0.045 + sound.energy * 0.08})`);
    atmosphere.addColorStop(1, "transparent");

    ctx.fillStyle = atmosphere;
    ctx.fillRect(x - glowSize, y - glowSize, glowSize * 2, glowSize * 2);

    const planet = ctx.createRadialGradient(
        x - size * 0.35, y - size * 0.4, 2,
        x, y, size
    );

    planet.addColorStop(0, `hsla(${moodColor + 20}, 65%, 30%, 0.18)`);
    planet.addColorStop(0.5, `hsla(${moodColor}, 70%, 16%, 0.22)`);
    planet.addColorStop(0.85, `hsla(${moodColor - 20}, 80%, 8%, 0.28)`);
    planet.addColorStop(1, "rgba(0, 0, 0, 0)");

    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fillStyle = planet;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, y, size + 3, 0, Math.PI * 2);
    ctx.strokeStyle = `hsla(${moodColor}, 90%, 65%, ${0.08 + sound.energy * 0.18})`;
    ctx.lineWidth = 2;
    ctx.stroke();
}


function checkExplosion(sound, width, height) {
    const energyRise = sound.energy - previousEnergy;
    const bassRise = sound.bass - previousBass;
    const trebleRise = sound.treble - previousTreble;

    if (
        explosionCooldown <= 0 &&
        explosions.length < 3 &&
        (
            energyRise > 0.12 ||
            bassRise > 0.16 ||
            trebleRise > 0.2
        )
    ) {
        createExplosion(width, height, sound);
        explosionCooldown = 45;
    }

    previousEnergy = sound.energy;
    previousBass = sound.bass;
    previousTreble = sound.treble;

    if (explosionCooldown > 0) {
        explosionCooldown--;
    }
}

function createExplosion(width, height, sound) {
    const particles = [];

    const x = width * (0.2 + Math.random() * 0.6);
    const y = height * (0.2 + Math.random() * 0.6);

    for (let i = 0; i < 45; i++) {
        particles.push({
            angle: Math.random() * Math.PI * 2,
            speed: 1 + Math.random() * 5 + sound.energy * 8,
            size: 1 + Math.random() * 3
        });
    }

    explosions.push({
        x,
        y,
        radius: 5,
        life: 1,
        particles,
        hue: moodColor
    });
}

function drawExplosions(ctx) {
    for (let i = explosions.length - 1; i >= 0; i--) {
        const explosion = explosions[i];

        explosion.radius += 2.5;
        explosion.life -= 0.012;

        for (const particle of explosion.particles) {
            const distance = explosion.radius * particle.speed * 0.15;

            const x = explosion.x +
                Math.cos(particle.angle) * distance;

            const y = explosion.y +
                Math.sin(particle.angle) * distance;

            ctx.beginPath();
            ctx.arc(
                x,
                y,
                particle.size * explosion.life,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = `hsla(${explosion.hue}, 100%, 70%, ${explosion.life})`;
            ctx.fill();
        }

        const glow = ctx.createRadialGradient(
            explosion.x,
            explosion.y,
            0,
            explosion.x,
            explosion.y,
            explosion.radius
        );

        glow.addColorStop(0, `hsla(${explosion.hue}, 100%, 70%, ${explosion.life * 0.25})`);
        glow.addColorStop(1, "transparent");

        ctx.fillStyle = glow;
        ctx.fillRect(
            explosion.x - explosion.radius,
            explosion.y - explosion.radius,
            explosion.radius * 2,
            explosion.radius * 2
        );

        if (explosion.life <= 0) {
            explosions.splice(i, 1);
        }
    }
}

function resizeNebulaCanvases() {
    nebulaCanvases.forEach(canvas => {
        const rect = canvas.getBoundingClientRect();

        if (!rect.width || !rect.height) return;

        const ratio = window.devicePixelRatio || 1;

        canvas.width = rect.width * ratio;
        canvas.height = rect.height * ratio;

        const ctx = canvas.getContext("2d");
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    });
}

function drawNebula() {
    if (!started) return;

    requestAnimationFrame(drawNebula);

    if (!nebulaEnabled || !analyzer) return;

    nebulaCanvases.forEach(canvas => {
        
        const ctx = canvas.getContext("2d");
        const rect = canvas.getBoundingClientRect();

        if (!rect.width || !rect.height) return;

        ctx.clearRect(0, 0, rect.width, rect.height);

        if (nebulaMode === "orb") {
            drawOrb(ctx, rect.width, rect.height);
        } else {
            drawDisco(ctx, rect.width, rect.height);
        }
    });
}

window.addEventListener("resize", resizeNebulaCanvases);
resizeNebulaCanvases();