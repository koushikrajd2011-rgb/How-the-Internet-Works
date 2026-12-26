const $ = id => document.getElementById(id);
const screen = $("screen");
const roller = document.querySelector(".internet-roller");
const rollerImage = roller.querySelector("img");

let signal = 100;
let wall = false;
let rotation = 0;
let dragging = false;
let previousAngle = 0;

function updateSignal(value) {
    signal = Math.max(0, Math.min(100, value));

    const actual = Math.max(0, signal - (wall ? 35 : 0));

    $("signal-slider").value = signal;
    $("signal-value").textContent = actual + "%";
    $("wifi-waves").style.opacity = actual / 100;
    $("wifi-waves").style.transform = `scale(${0.5 + actual / 100})`;

    screen.classList.toggle("offline", actual === 0);

    $("wifi-status").textContent =
        actual >= 70 ? "Your Wi-Fi signal is strong." :
        actual >= 35 ? "Your signal is getting weaker." :
        actual > 0 ? "Your connection is weak." :
        "No signal. You're offline.";

    window.internetSignal = actual / 100;

    document.dispatchEvent(
        new CustomEvent("internet-signal-change", {
            detail: { level: actual / 100 }
        })
    );
}

function turnRoller(value) {
    rotation = Math.max(0, Math.min(720, value));

    rollerImage.style.transform = `rotate(${rotation}deg)`;

    updateSignal(100 - rotation / 7.2);
}

function pointerAngle(e) {
    const rect = roller.getBoundingClientRect();

    return Math.atan2(
        e.clientY - rect.top - rect.height / 2,
        e.clientX - rect.left - rect.width / 2
    ) * 180 / Math.PI;
}

roller.addEventListener("pointerdown", e => {
    e.preventDefault();

    dragging = true;
    previousAngle = pointerAngle(e);

    roller.setPointerCapture(e.pointerId);
});

roller.addEventListener("pointermove", e => {
    if (!dragging) return;

    const currentAngle = pointerAngle(e);
    let delta = currentAngle - previousAngle;

    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;

    previousAngle = currentAngle;

    turnRoller(rotation - delta);
});

function stopDragging(e) {
    dragging = false;

    if (roller.hasPointerCapture(e.pointerId)) {
        roller.releasePointerCapture(e.pointerId);
    }
}

roller.addEventListener("pointerup", stopDragging);
roller.addEventListener("pointercancel", stopDragging);

roller.addEventListener("keydown", e => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        turnRoller(rotation + 12);
    }

    if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        turnRoller(rotation - 12);
    }
});

$("signal-slider").addEventListener("input", e => {
    turnRoller((100 - Number(e.target.value)) * 7.2);
});

$("toggle-obstacle").addEventListener("click", e => {
    wall = !wall;

    $("wifi-wall").classList.toggle("show", wall);
    e.currentTarget.textContent = wall ? "Remove the wall" : "Add a wall";

    updateSignal(signal);
});

$("boost-signal").addEventListener("click", () => {
    wall = false;

    $("wifi-wall").classList.remove("show");
    $("toggle-obstacle").textContent = "Add a wall";

    turnRoller(0);
});

$("packet-size").addEventListener("input", e => {
    $("packet-size-value").textContent = e.target.value;
});

$("split-message").addEventListener("click", () => {
    const message = $("message").value;
    const size = Number($("packet-size").value);
    const stream = $("packet-stream");

    stream.replaceChildren();

    if (!message.trim()) {
        $("packet-count").textContent = "No packets created.";
        $("packet-status").textContent = "Type a message first.";
        return;
    }

    let count = 0;

    for (let i = 0; i < message.length; i += size) {
        const item = document.createElement("span");

        item.className = "packet";
        item.textContent = message.slice(i, i + size);

        stream.appendChild(item);
        count++;
    }

    $("packet-count").textContent = `${count} packets created.`;
    $("packet-status").textContent = "Your message has been split into packets.";
});

$("reset-packets").addEventListener("click", () => {
    $("message").value = "HELLO INTERNET!";
    $("packet-size").value = 3;
    $("packet-size-value").textContent = "3";
    $("packet-stream").textContent = "Your packets will appear here.";
    $("packet-count").textContent = "No packets created yet.";
    $("packet-status").textContent = "Enter a message and split it into packets.";
});

let selectedRoute = "a";
let routeAnimation = null;

document.querySelectorAll(".route-choice").forEach(button => {
    button.addEventListener("click", () => {
        selectedRoute = button.dataset.route;

        document.querySelectorAll(".route-choice").forEach(item => {
            item.classList.toggle("selected", item === button);
        });

        $("route-result").textContent = `Route ${selectedRoute.toUpperCase()} selected.`;
    });
});

$("send-route").addEventListener("click", () => {
    const network = document.querySelector(".network");
    const packet = $("route-packet");
    const stops = network.querySelectorAll(".network-stop");

    if (routeAnimation) routeAnimation.cancel();

    const box = network.getBoundingClientRect();
    const start = stops[0].getBoundingClientRect();
    const end = stops[1].getBoundingClientRect();

    const x1 = start.left + start.width / 2 - box.left - 16;
    const y1 = start.top + start.height / 2 - box.top - 16;
    const x2 = end.left + end.width / 2 - box.left - 16;
    const y2 = end.top + end.height / 2 - box.top - 16;

    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;

    const curve = {
        a: midY,
        b: midY - 65,
        c: midY + 65
    };

    const duration = {
        a: 900,
        b: 1800,
        c: 1300
    }[selectedRoute];

    packet.style.display = "block";
    packet.style.position = "absolute";
    packet.style.left = "0";
    packet.style.top = "0";
    packet.style.zIndex = "10";
    packet.textContent = "📦";

    $("route-result").textContent = `Packet travelling through Route ${selectedRoute.toUpperCase()}...`;

    routeAnimation = packet.animate([
        { left: `${x1}px`, top: `${y1}px` },
        { left: `${midX}px`, top: `${curve[selectedRoute]}px` },
        { left: `${x2}px`, top: `${y2}px` }
    ], {
        duration,
        easing: "ease-in-out",
        fill: "forwards"
    });

    routeAnimation.onfinish = () => {
        packet.style.left = `${x2}px`;
        packet.style.top = `${y2}px`;

        $("route-result").textContent = "Packet reached its destination.";
    };
});

const dnsAddresses = {
    "example.com": "93.184.216.34",
    "google.com": "142.250.72.14",
    "wikipedia.org": "208.80.154.224",
    "youtube.com": "142.250.72.206",
    "github.com": "140.82.112.4"
};

let dnsTimer;

$("lookup").addEventListener("click", () => {
    clearTimeout(dnsTimer);

    const domain = $("domain").value.trim().toLowerCase();
    const steps = ["dns-browser", "dns-resolver", "dns-server"];

    steps.forEach(id => $(id).classList.remove("active"));

    $("answer").textContent = "Looking up address...";
    $("dns-progress").textContent = "Contacting the DNS resolver...";

    steps.forEach((id, i) => {
        setTimeout(() => $(id).classList.add("active"), i * 450);
    });

    dnsTimer = setTimeout(() => {
        const address = dnsAddresses[domain];

        $("answer").textContent = address
            ? `${domain} → ${address}`
            : "No saved demo result. Try example.com, google.com, wikipedia.org, youtube.com or github.com.";

        $("dns-progress").textContent = "Demo lookup complete. These are example results, not a live DNS query.";
    }, 1400);
});

let requests = 0;

function updateServer() {
    const load = requests;

    $("request-count").textContent = requests;
    $("server-load").textContent = load + "%";
    $("load-fill").style.width = load + "%";
    $("response-time").textContent = (20 + load * 4) + " ms";

    $("server-machine").classList.toggle("overloaded", load >= 80);

    $("server-status").textContent =
        load >= 100 ? "The server is overloaded!" :
        load >= 80 ? "The server is struggling with all these requests." :
        load >= 40 ? "The server is getting busy." :
        "The server is handling requests.";
}

$("add-requests").addEventListener("click", () => {
    requests = Math.min(100, requests + 10);
    updateServer();
});

$("remove-requests").addEventListener("click", () => {
    requests = Math.max(0, requests - 10);
    updateServer();
});

$("reset-server").addEventListener("click", () => {
    requests = 0;
    updateServer();
});

let missingRequested = false;
let rebuildOrder = [];

function resetRebuild() {
    missingRequested = false;
    rebuildOrder = [];

    $("rebuilt-message").textContent = "_ _ _ _";
    $("rebuild-status").textContent = "Click the packets in the correct order.";
    $("request-packet").disabled = false;

    document.querySelectorAll(".rebuild-packet").forEach(button => {
        button.disabled = button.dataset.order === "2";
        button.classList.remove("selected");

        button.textContent = ({
            1: "HELLO",
            2: "MISSING",
            3: "WORLD",
            4: "!"
        })[button.dataset.order];
    });
}

$("request-packet").addEventListener("click", () => {
    if (missingRequested) return;

    missingRequested = true;

    const button = document.querySelector('.rebuild-packet[data-order="2"]');

    button.disabled = false;
    button.textContent = "INTERNET";

    $("request-packet").disabled = true;
    $("rebuild-status").textContent = "Missing packet received. Put them in order.";
});

document.querySelectorAll(".rebuild-packet").forEach(button => {
    button.addEventListener("click", () => {
        if (button.disabled) return;

        const order = Number(button.dataset.order);

        if (order === 2 && !missingRequested) return;

        if (order !== rebuildOrder.length + 1) {
            $("rebuild-status").textContent = "Not quite. Try the next packet in order.";
            return;
        }

        rebuildOrder.push(button.textContent);

        button.classList.add("selected");
        button.disabled = true;

        $("rebuilt-message").textContent = rebuildOrder.join(" ");

        $("rebuild-status").textContent =
            rebuildOrder.length === 4
                ? "Message successfully rebuilt!"
                : "Correct! Find the next packet.";
    });
});

$("reset-rebuild").addEventListener("click", resetRebuild);

const journeySteps = [
    ["journey-device", "Your device creates a request."],
    ["journey-router", "Your router passes the request onwards."],
    ["journey-isp", "Your ISP connects your network to others."],
    ["journey-network", "The packets travel through the internet."],
    ["journey-dns", "DNS helps find the server's address."],
    ["journey-server", "The server receives the request and sends information back."]
];

let journeyIndex = -1;
let journeyTimer = null;

function showJourneyStep() {
    journeySteps.forEach(([id]) => $(id).classList.remove("active"));

    if (journeyIndex < 0) {
        $("journey-explanation").textContent = "Ready to trace a request through the network.";
        $("journey-status").textContent = "Waiting to begin.";
        $("journey-packet").textContent = "📦";
        return;
    }

    const [id, description] = journeySteps[journeyIndex];

    $(id).classList.add("active");

    $("journey-explanation").textContent = description;

    $("journey-status").textContent =
        journeyIndex === 5
            ? "Journey complete!"
            : `Step ${journeyIndex + 1} of 6.`;

    $("journey-packet").textContent = journeyIndex === 5 ? "📨" : "📦";
}

function nextJourneyStep() {
    if (journeyIndex < 5) {
        journeyIndex++;
        showJourneyStep();
    }

    if (journeyIndex === 5) {
        clearInterval(journeyTimer);
        journeyTimer = null;
    }
}

$("start-journey").addEventListener("click", () => {
    clearInterval(journeyTimer);

    if (journeyIndex >= 5) journeyIndex = -1;

    nextJourneyStep();

    journeyTimer = setInterval(nextJourneyStep, 1300);
});

$("pause-journey").addEventListener("click", () => {
    clearInterval(journeyTimer);
    journeyTimer = null;

    $("journey-status").textContent = "Journey paused.";
});

$("step-journey").addEventListener("click", () => {
    clearInterval(journeyTimer);
    journeyTimer = null;

    nextJourneyStep();
});

$("reset-journey").addEventListener("click", () => {
    clearInterval(journeyTimer);
    journeyTimer = null;
    journeyIndex = -1;

    showJourneyStep();
});

updateSignal(100);
updateServer();
resetRebuild();