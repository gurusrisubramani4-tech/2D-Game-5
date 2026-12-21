
export class UI {

    constructor() {
        this.el = {
            time: document.querySelector("#time"),
            timeBar: document.querySelector("#timeBar"),

            health: document.querySelector("#health"),
            healthBar: document.querySelector("#healthBar"),

            stopped: document.querySelector("#stopped"),
            materials: document.querySelector("#materials"),

            steel: document.querySelector("#steelCount"),
            foam: document.querySelector("#foamCount"),

            level: document.querySelector("#levelName"),
            phase: document.querySelector("#phase"),

            mission: document.querySelector("#missionText"),

            overlay: document.querySelector("#overlay"),
            title: document.querySelector("#overlayTitle"),
            text: document.querySelector("#overlayText"),
            eyebrow: document.querySelector("#overlayEyebrow"),

            start: document.querySelector("#startBtn"),
            pause: document.querySelector("#pauseBtn"),
            restart: document.querySelector("#restartBtn")
        };
    }

    bind(actions) {

        this.el.start.addEventListener("click", actions.start);

        this.el.restart.addEventListener("click", actions.restart);

        this.el.pause.addEventListener("click", actions.pause);

        document.querySelectorAll(".material").forEach(button => {

            button.addEventListener("click", () => {

                document.querySelectorAll(".material")
                    .forEach(item => item.classList.remove("selected"));

                button.classList.add("selected");

                actions.material(button.dataset.material);
            });
        });
    }

    update(state) {

        const time = Math.max(0, Math.ceil(state.time));

        this.el.time.textContent = time + "s";

        this.el.timeBar.style.width =
            Math.max(0, state.time / 60 * 100) + "%";

        this.el.health.textContent =
            Math.max(0, Math.round(state.health)) + "%";

        this.el.healthBar.style.width =
            Math.max(0, state.health) + "%";

        this.el.stopped.textContent =
            String(state.stopped).padStart(2, "0");

        this.el.steel.textContent =
            String(state.materials.steel).padStart(2, "0");

        this.el.foam.textContent =
            String(state.materials.foam).padStart(2, "0");

        this.el.materials.textContent =
            String(state.materials.steel + state.materials.foam)
                .padStart(2, "0");

        this.el.phase.textContent = state.paused
            ? "SYSTEM PAUSED"
            : state.running
                ? "METEOR ACTIVITY DETECTED"
                : "DEFENCE SYSTEM STANDBY";

        this.el.pause.disabled = !state.running;

        this.el.pause.textContent =
            state.paused ? "▶ RESUME" : "Ⅱ PAUSE";
    }

    showOverlay(title, message, buttonText = "START MISSION") {

        this.el.title.textContent = title;
        this.el.text.textContent = message;

        this.el.start.textContent = buttonText + " →";

        this.el.overlay.classList.remove("hidden");
    }

    hideOverlay() {
        this.el.overlay.classList.add("hidden");
    }

    level(level) {
        this.el.level.textContent = level.name;
        this.el.mission.textContent = level.text;
    }
}
