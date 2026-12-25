const $ = id => document.getElementById(id);
const screen = $("screen");
const explanations = {
    device: "Your device creates a request when you open a website. It breaks that request into small packets of data that can travel across the internet.",
    router: "Your router connects your device to your local network. It forwards data towards the correct destination.",
    isp: "Your Internet Service Provider connects your local network to other networks. It helps your data travel across the internet.",
    server: "A server is a computer that stores websites and online content. It receives your request and sends the requested information back."
};

document.querySelectorAll(".node").forEach(node => {
    node.addEventListener("click", () => {
        const type = node.dataset.info;
        const output = $(`${type}-info`);

        if (output) {
            output.textContent = explanations[type];
        }
    });
});

$("brightness-button").addEventListener("click", () => {
    screen.classList.toggle("dimmed");
});

$("theme-button").addEventListener("click", () => {
    screen.classList.toggle("alternate-theme");
});

const speedSlider = $("speed");
const speedValue = $("speed-value");

speedSlider.addEventListener("input", () => {
    speedValue.textContent = speedSlider.value;
});

const packet = $("packet");
const network = $("network");
const sendButton = $("send");
const resetButton = $("reset");
const experimentInfo = $("experiment-info");

let packetAnimation = null;

function resetPacket() {
    if (packetAnimation) {
        packetAnimation.cancel();
        packetAnimation = null;
    }

    packet.style.display = "none";
    sendButton.disabled = false;
    experimentInfo.textContent = "Ready. Press Send Data to begin.";
}

sendButton.addEventListener("click", () => {
    if (packetAnimation) {
        packetAnimation.cancel();
        packetAnimation = null;
    }

    const nodes = network.querySelectorAll(".network-node");

    if (nodes.length < 2) return;

    const networkRect = network.getBoundingClientRect();
    const firstRect = nodes[0].getBoundingClientRect();
    const lastRect = nodes[nodes.length - 1].getBoundingClientRect();

    const startY = firstRect.top + firstRect.height / 2 - networkRect.top;
    const endY = lastRect.top + lastRect.height / 2 - networkRect.top;
    const distance = endY - startY;

    const speed = Number(speedSlider.value);
    const duration = 6000 / speed;

    packet.style.display = "block";
    packet.style.top = `${startY}px`;
    packet.style.transform = "translate(-50%, -50%)";

    sendButton.disabled = true;
    experimentInfo.textContent = "Your data packet is leaving your device...";

    packetAnimation = packet.animate(
        [
            { transform: "translate(-50%, -50%) translateY(0px)" },
            { transform: `translate(-50%, -50%) translateY(${distance}px)` }
        ],
        {
            duration,
            easing: "linear",
            fill: "forwards"
        }
    );

    packetAnimation.onfinish = () => {
        packet.style.display = "none";
        packetAnimation = null;
        sendButton.disabled = false;
        experimentInfo.textContent =
            "Success! Your data reached the server. The server can now send a response back to your device.";
    };
});

resetButton.addEventListener("click", resetPacket);

const roller = document.querySelector(".internet-roller");
const rollerImage = roller.querySelector("img");

let rotation = 0;
let startX = 0;
let startRotation = 0;
let dragging = false;

const MIN_ROTATION = -135;
const MAX_ROTATION = 135;
const SENSITIVITY = 1.5;

function updateRoller() {
    rollerImage.style.transform = `rotate(${rotation}deg)`;

    const level =
        (rotation - MIN_ROTATION) / (MAX_ROTATION - MIN_ROTATION);

    window.internetSignal = level;

    window.dispatchEvent(
        new CustomEvent("internet-signal-change", {
            detail: { level }
        })
    );
}

roller.addEventListener("pointerdown", event => {
    event.preventDefault();

    dragging = true;
    startX = event.clientX;
    startRotation = rotation;

    roller.setPointerCapture(event.pointerId);
});

roller.addEventListener("pointermove", event => {
    if (!dragging) return;

    const movement = event.clientX - startX;

    rotation = Math.max(
        MIN_ROTATION,
        Math.min(
            MAX_ROTATION,
            startRotation + movement * SENSITIVITY
        )
    );

    updateRoller();
});

function stopDragging() {
    dragging = false;
}

roller.addEventListener("pointerup", stopDragging);
roller.addEventListener("pointercancel", stopDragging);

updateRoller();