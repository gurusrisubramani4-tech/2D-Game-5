export class UI {
  constructor(){
    this.el={
      time:document.querySelector("#time"),timeBar:document.querySelector("#timeBar"),
      health:document.querySelector("#health"),healthBar:document.querySelector("#healthBar"),
      stopped:document.querySelector("#stopped"),materials:document.querySelector("#materials"),
      steel:document.querySelector("#steelCount"),foam:document.querySelector("#foamCount"),
      level:document.querySelector("#levelName"),phase:document.querySelector("#phase"),
      mission:document.querySelector("#missionText"),overlay:document.querySelector("#overlay"),
      title:document.querySelector("#overlayTitle"),eyebrow:document.querySelector("#overlayEyebrow"),
      text:document.querySelector("#overlayText"),start:document.querySelector("#startBtn"),
      pause:document.querySelector("#pauseBtn"),restart:document.querySelector("#restartBtn")
    };
  }
  bind(a){
    this.el.start.addEventListener("click",a.start);
    this.el.restart.addEventListener("click",a.restart);
    this.el.pause.addEventListener("click",a.pause);
    document.querySelectorAll(".material").forEach(b=>b.addEventListener("click",()=>{
      document.querySelectorAll(".material").forEach(x=>x.classList.remove("selected"));
      b.classList.add("selected");a.material(b.dataset.material);
    }));
  }
  update(s){
    const t=Math.max(0,Math.ceil(s.time));
    this.el.time.innerHTML=`${String(t).padStart(2,"0")}<span>s</span>`;
    this.el.timeBar.style.width=`${Math.max(0,s.time/60*100)}%`;
    this.el.health.innerHTML=`${Math.max(0,Math.round(s.health))}<span>%</span>`;
    this.el.healthBar.style.width=`${Math.max(0,s.health)}%`;
    this.el.stopped.textContent=String(s.stopped).padStart(2,"0");
    this.el.steel.textContent=String(s.materials.steel).padStart(2,"0");
    this.el.foam.textContent=String(s.materials.foam).padStart(2,"0");
    this.el.materials.textContent=String(s.materials.steel+s.materials.foam).padStart(2,"0");
    this.el.phase.textContent=s.paused?"SYSTEM PAUSED":s.running?"METEOR ACTIVITY DETECTED":"DEFENCE SYSTEM STANDBY";
    this.el.pause.disabled=!s.running;
    this.el.pause.textContent=s.paused?"▶ RESUME":"Ⅱ PAUSE";
  }
  showOverlay(title,text,button="START MISSION",eyebrow="SURVIVAL MISSION"){
    this.el.title.textContent=title;this.el.text.textContent=text;this.el.start.innerHTML=`${button} <span>→</span>`;
    this.el.eyebrow.textContent=eyebrow;this.el.overlay.classList.remove("hidden");
  }
  hideOverlay(){this.el.overlay.classList.add("hidden")}
  level(level){this.el.level.textContent=level.name;this.el.mission.textContent=level.text}
}