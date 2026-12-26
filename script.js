const message = document.getElementById("message");
const packetSize = document.getElementById("packet-size");
const packetSizeValue = document.getElementById("packet-size-value");
const packetStream = document.getElementById("packet-stream");
const packetCount = document.getElementById("packet-count");
const packetStatus = document.getElementById("packet-status");

packetSize.addEventListener("input", () => {
    packetSizeValue.textContent = packetSize.value;
});

document.getElementById("split-message").addEventListener("click", () => {
    const value = message.value.trim();
    const size = Number(packetSize.value);

    if (!value) {
        packetStatus.textContent = "Enter a message first!";
        return;
    }

    packetStream.innerHTML = "";

    const packets = [];

    for (let i = 0; i < value.length; i += size) {
        packets.push(value.slice(i, i + size));
    }

    packets.forEach((part, index) => {
        const packet = document.createElement("span");
        packet.className = "packet";
        packet.textContent = part;
        packet.style.animationDelay = `${index * 0.08}s`;
        packetStream.appendChild(packet);
    });

    packetCount.textContent = `${packets.length} packets created.`;
    packetStatus.textContent = "Your message has been split into packets";
});

document.getElementById("reset-packets").addEventListener("click", () => {
    packetStream.textContent = "Your packets will appear here.";
    packetCount.textContent = "No packets created yet";
    packetStatus.textContent = "Enter a message and split it into packets.";
    message.value = "HELLO INTERNET!";
});

const signalSlider = document.getElementById("signal-slider");
const signalValue = document.getElementById("signal-value");
const wifiWall = document.getElementById("wifi-wall");
const wifiWaves = document.getElementById("wifi-waves");
const wifiStatus = document.getElementById("wifi-status");
const wifi = document.querySelector(".wifi");

let wallActive = false;
let baseSignal = 100;

function updateSignal(value) {
    baseSignal = Math.max(0, Math.min(100, value));

    const actualSignal = Math.max(
        0,
        baseSignal - (wallActive ? 35 : 0)
    );

    signalSlider.value = baseSignal;
    signalValue.textContent = `${actualSignal}%`;

    window.internetSignal = actualSignal / 100;

    wifiWaves.style.opacity = actualSignal / 100;
    wifiWaves.style.transform = `scale(${0.5 + actualSignal / 100})`;

    wifi.classList.toggle("wifi-weak", actualSignal < 40);

    if (actualSignal >= 70) {
        wifiStatus.textContent = "Your Wi-Fi signal is strong";
    } else if (actualSignal >= 35) {
        wifiStatus.textContent = "Your signal is getting weaker.";
    } else {
        wifiStatus.textContent = "⚠️ Your connection is very weak!";
    }

    document.dispatchEvent(
        new CustomEvent("internet-signal-change", {
            detail: { level: actualSignal / 100 }
        })
    );
}

signalSlider.addEventListener("input", () => {
    updateSignal(Number(signalSlider.value));
});

document.getElementById("toggle-obstacle").addEventListener("click", () => {
    wallActive = !wallActive;
    wifiWall.classList.toggle("show", wallActive);

    document.getElementById("toggle-obstacle").textContent =
        wallActive ? "Remove the wall" : "Add a wall";

    updateSignal(baseSignal);
});

document.getElementById("boost-signal").addEventListener("click", () => {
    updateSignal(100);
    wifiStatus.textContent = "⚡ Signal boosted to maximum!";
});

const roller = document.querySelector(".internet-roller");
const rollerImage = roller.querySelector("img");

let rollerDragging = false;
let rollerStartY = 0;
let rollerRotation = 0;

roller.addEventListener("pointerdown", event => {
    rollerDragging = true;
    rollerStartY = event.clientY;
    roller.setPointerCapture(event.pointerId);
});

roller.addEventListener("pointermove", event => {
    if (!rollerDragging) return;

    const movement = rollerStartY - event.clientY;
    rollerStartY = event.clientY;

    rollerRotation += movement * 2;
    rollerImage.style.transform = `rotate(${rollerRotation}deg)`;

    const nextSignal = Math.max(
        0,
        Math.min(100, baseSignal + movement * 1.5)
    );

    updateSignal(nextSignal);
});

roller.addEventListener("pointerup", () => {
    rollerDragging = false;
});

roller.addEventListener("pointercancel", () => {
    rollerDragging = false;
});

let selectedRoute = "a";

document.querySelectorAll("[data-route]").forEach(button => {
    button.addEventListener("click", () => {
        selectedRoute = button.dataset.route;

        document.querySelectorAll("[data-route]").forEach(item => {
            item.classList.toggle(
                "selected",
                item.dataset.route === selectedRoute
            );
        });

        document.getElementById("route-result").textContent =
            `Route ${selectedRoute.toUpperCase()} selected. Ready to send`;
    });
});

const routeTimes = {
    a: 40,
    b: 120,
    c: 80
};

document.getElementById("send-route").addEventListener("click", () => {
    const packet = document.getElementById("route-packet");
    const result = document.getElementById("route-result");

    packet.style.display = "block";
    packet.style.transition = "none";
    packet.style.left = "10%";
    packet.style.top = selectedRoute === "a" ? "15%" :
        selectedRoute === "b" ? "45%" : "75%";

    packet.offsetHeight;

    packet.style.transition =
        `left ${routeTimes[selectedRoute] / 100}s linear`;

    packet.style.left = "85%";

    result.textContent =
        `📦 Packet travelling through route ${selectedRoute.toUpperCase()}...`;

    setTimeout(() => {
        result.textContent =
            `✅ Packet arrived! Journey time: ${routeTimes[selectedRoute]} ms.`;
        packet.style.display = "none";
    }, routeTimes[selectedRoute] * 10);
});

const domain = document.getElementById("domain");
const dnsAnswer = document.getElementById("answer");
const dnsProgress = document.getElementById("dns-progress");

let dnsTimer;

const demoAddresses = {
    "example.com": "93.184.216.34",
    "google.com": "142.250.190.14",
    "wikipedia.org": "208.80.154.224",
    "youtube.com": "142.250.190.46",
    "github.com": "140.82.112.4"
};

document.getElementById("lookup").addEventListener("click", () => {
    clearTimeout(dnsTimer);

    const name = domain.value.trim().toLowerCase();
    const steps = [
        document.getElementById("dns-browser"),
        document.getElementById("dns-resolver"),
        document.getElementById("dns-server")
    ];

    if (!name) {
        dnsAnswer.textContent = "Enter a website name first.";
        return;
    }

    steps.forEach(step => step.classList.remove("active"));

    dnsAnswer.textContent = "Starting DNS lookup...";
    dnsProgress.textContent = "Contacting the browser...";

    let currentStep = 0;

    function nextStep() {
        steps.forEach(step => step.classList.remove("active"));

        if (currentStep < steps.length) {
            steps[currentStep].classList.add("active");

            const messages = [
                "Browser requests an address...",
                "DNS resolver searches for the IP...",
                "The destination server is found!"
            ];

            dnsProgress.textContent = messages[currentStep];
            currentStep++;

            dnsTimer = setTimeout(nextStep, 900);
            return;
        }

        const address = demoAddresses[name];

        if (address) {
            dnsAnswer.textContent =
                `✅ ${name} resolves to ${address} in this demonstration.`;
        } else {
            dnsAnswer.textContent =
                `🔎 No demo address is available for ${name}. Try example.com, google.com, youtube.com, wikipedia.org or github.com.`;
        }

        dnsProgress.textContent =
            "This is a simulated lookup, not a live DNS query. If you wanna see a real live DNS query then search up, there are tons across the web.";
    }

    nextStep();
});

let requests = 0;

const requestCount = document.getElementById("request-count");
const serverLoad = document.getElementById("server-load");
const responseTime = document.getElementById("response-time");
const loadFill = document.getElementById("load-fill");
const serverMachine = document.getElementById("server-machine");
const serverStatus = document.getElementById("server-status");

function updateServer() {
    const load = Math.min(100, requests / 2);
    const response = 20 + requests * 3;

    requestCount.textContent = requests;
    serverLoad.textContent = `${load}%`;
    responseTime.textContent = `${response} ms`;
    loadFill.style.width = `${load}%`;

    serverMachine.classList.toggle("overloaded", load >= 80);

    loadFill.style.background =
        load >= 80 ? "#d95757" :
        load >= 50 ? "#e8b84d" : "#65b77d";

    if (load >= 80) {
        serverStatus.textContent =
            "🚨 Dang, Server overloaded! Requests are piling up.";
    } else if (load >= 50) {
        serverStatus.textContent =
            "⚠️ The server is getting busy.";
    } else {
        serverStatus.textContent =
            "The server is handling requests normally.";
    }
}

document.getElementById("add-requests").addEventListener("click", () => {
    requests += 10;
    updateServer();
});

document.getElementById("remove-requests").addEventListener("click", () => {
    requests = Math.max(0, requests - 10);
    updateServer();
});

document.getElementById("reset-server").addEventListener("click", () => {
    requests = 0;
    updateServer();
});

let rebuildOrder = 1;
let missingReceived = false;
let rebuiltWords = [];

const rebuildMessage = document.getElementById("rebuilt-message");
const rebuildStatus = document.getElementById("rebuild-status");
const rebuildPackets = document.querySelectorAll(".rebuild-packet");

function updateRebuild() {
    rebuildMessage.textContent =
        rebuiltWords.length ? rebuiltWords.join(" ") : "_ _ _ _";
}

rebuildPackets.forEach(packet => {
    packet.addEventListener("click", () => {
        const order = Number(packet.dataset.order);

        if (packet.disabled) return;

        if (order === 2 && !missingReceived) {
            rebuildStatus.textContent =
                "⚠️ This packet is missing. Request it first";
            packet.classList.add("wrong");
            return;
        }

        if (order !== rebuildOrder) {
            rebuildStatus.textContent =
                "Wrong order bub, Try another packet.";
            packet.classList.add("wrong");

            setTimeout(() => {
                packet.classList.remove("wrong");
            }, 500);

            return;
        }

        const words = {
            1: "HELLO",
            2: "INTERNET",
            3: "WORLD",
            4: "!"
        };

        rebuiltWords.push(words[order]);
        packet.disabled = true;
        packet.classList.add("correct");

        rebuildOrder++;
        updateRebuild();

        if (rebuildOrder > 4) {
            rebuildStatus.textContent =
                "W, Message successfully rebuilt";
        } else {
            rebuildStatus.textContent =
                "Correct packet! Find the next one";
        }
    });
});

document.getElementById("request-packet").addEventListener("click", () => {
    if (missingReceived) {
        rebuildStatus.textContent = "You already received that packet!";
        return;
    }

    missingReceived = true;

    const missing = document.querySelector(".missing-packet");
    missing.textContent = "INTERNET";
    missing.classList.remove("missing-packet");

    rebuildStatus.textContent =
        "📨 Missing packet received! Now rebuild your message.";
});

document.getElementById("reset-rebuild").addEventListener("click", () => {
    rebuildOrder = 1;
    missingReceived = false;
    rebuiltWords = [];

    rebuildPackets.forEach(packet => {
        packet.disabled = false;
        packet.classList.remove("correct", "wrong");
    });

    const missing = document.querySelector(".rebuild-packet[data-order='2']");
    missing.textContent = "MISSING";
    missing.classList.add("missing-packet");

    updateRebuild();
    rebuildStatus.textContent =
        "Click the packets in the correct order.";
});

const journeyIds = [
    "journey-device",
    "journey-router",
    "journey-isp",
    "journey-network",
    "journey-dns",
    "journey-server"
];

const journeyMessages = [
    "💻 Your device creates a request and prepares the data.",
    "📡 Your router connects your device to the local network.",
    "🌐 Your ISP carries the request towards other networks.",
    "🌍 Routers move your packets across the wider internet.",
    "🔎 DNS helps find the server's IP address.",
    "🖥️ The server receives the request and sends a response."
];

let journeyStep = -1;
let journeyTimer = null;
let journeyRunning = false;

const journeyExplanation =
    document.getElementById("journey-explanation");

const journeyStatus =
    document.getElementById("journey-status");

const journeyPacket =
    document.getElementById("journey-packet");

function showJourneyStep() {
    journeyIds.forEach((id, index) => {
        const element = document.getElementById(id);

        element.classList.toggle("active", index === journeyStep);
        element.classList.toggle("done", index < journeyStep);
    });

    if (journeyStep >= 0 && journeyStep < journeyIds.length) {
        journeyExplanation.textContent =
            journeyMessages[journeyStep];

        journeyPacket.style.display = "block";
        journeyStatus.textContent =
            `Journey step ${journeyStep + 1} of ${journeyIds.length}`;
    }

    if (journeyStep >= journeyIds.length) {
        journeyPacket.style.display = "none";
        journeyExplanation.textContent =
            "Your request reached the server, The response can now travel back to your device.";
        journeyStatus.textContent =
            "Journey complete! You made it across the internet.";
        stopJourney();
    }
}

function nextJourneyStep() {
    if (journeyStep >= journeyIds.length) return;

    journeyStep++;
    showJourneyStep();
}

function stopJourney() {
    clearInterval(journeyTimer);
    journeyTimer = null;
    journeyRunning = false;
}

function startJourney() {
    if (journeyRunning) return;

    if (journeyStep >= journeyIds.length) {
        resetJourney();
    }

    journeyRunning = true;
    journeyStatus.textContent = "Your packet is travelling...";

    journeyTimer = setInterval(() => {
        nextJourneyStep();
    }, 1500);
}

function resetJourney() {
    stopJourney();
    journeyStep = -1;

    journeyIds.forEach(id => {
        const element = document.getElementById(id);
        element.classList.remove("active", "done");
    });

    journeyPacket.style.display = "none";
    journeyExplanation.textContent =
        "Your device is ready. Start the journey to see what happens.";
    journeyStatus.textContent = "Waiting to begin.";
}

document.getElementById("start-journey").addEventListener("click", () => {
    if (journeyStep === -1) nextJourneyStep();
    startJourney();
});

document.getElementById("pause-journey").addEventListener("click", () => {
    if (journeyRunning) {
        stopJourney();
        journeyStatus.textContent = "⏸️ Journey paused.";
    } else if (journeyStep >= 0 && journeyStep < journeyIds.length) {
        startJourney();
    }
});

document.getElementById("step-journey").addEventListener("click", () => {
    stopJourney();
    nextJourneyStep();
});

document.getElementById("reset-journey").addEventListener("click", () => {
    resetJourney();
});

updateSignal(100);
updateServer();
updateRebuild();
resetJourney();