import { Game } from "./game.js";
import { UI } from "./ui.js";
const canvas=document.querySelector("#game");
const ui=new UI();
const game=new Game(canvas,ui);
ui.bind({
  start:()=>game.start(),
  restart:()=>game.restart(),
  pause:()=>game.togglePause(),
  material:m=>game.setMaterial(m)
});
canvas.addEventListener("pointerdown",e=>{
  const r=canvas.getBoundingClientRect();
  game.placeShield((e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height);
});
window.addEventListener("keydown",e=>{
  if(e.key.toLowerCase()==="r") game.restart();
  if(e.code==="Space"){e.preventDefault();game.togglePause();}
});
game.draw();