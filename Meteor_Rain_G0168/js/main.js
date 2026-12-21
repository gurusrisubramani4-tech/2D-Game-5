
import { Game } from "./game.js";
import { UI } from "./ui.js";

const canvas = document.querySelector("#game");

const ui = new UI();

const game = new Game(canvas, ui);

// Connect buttons
ui.bind({

    start: () => {
        game.start();
    },

    restart: () => {
        game.restart();
    },

    pause: () => {
        game.togglePause();
    },

    material: (material) => {
        game.setMaterial(material);
    }

});

// Mouse controls
canvas.addEventListener("pointerdown", event => {

    const rect = canvas.getBoundingClientRect();

    const x =
        (event.clientX - rect.left) *
        canvas.width / rect.width;

    const y =
        (event.clientY - rect.top) *
        canvas.height / rect.height;

    game.placeShield(x, y);
});

// Keyboard controls
window.addEventListener("keydown", event => {

    if (event.key.toLowerCase() === "r") {
        game.restart();
    }

    if (event.code === "Space") {

        event.preventDefault();

        game.togglePause();
    }

});

// Initial render
game.draw();
