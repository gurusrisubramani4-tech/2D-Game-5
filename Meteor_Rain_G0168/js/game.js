import {CONFIG,COLORS} from "./config.js";
import {Meteor,Shield} from "./entities.js";
export class Game{
  constructor(canvas,ui){
    this.canvas=canvas;this.ctx=canvas.getContext("2d");this.ui=ui;this.levelIndex=0;this.material="steel";this.last=0;this.resetState();
    this.loop=this.loop.bind(this);requestAnimationFrame(this.loop);
  }
  resetState(){
    const l=CONFIG.levels[this.levelIndex];
    this.s={time:CONFIG.duration,health:100,stopped:0,materials:{...l.materials},meteors:[],shields:[],running:false,paused:false,ended:false,spawn:0,wind:0,windTimer:0};
    this.ui?.level(l);this.ui?.update(this.s);
  }
  start(){if(this.s.ended)return;this.s.running=true;this.s.paused=false;this.ui.hideOverlay();this.ui.update(this.s)}
  restart(){this.resetState();this.ui.showOverlay("READY YOUR DEFENCE","Build shields between the falling meteors and your shelter. You have limited materials.");}
  togglePause(){if(!this.s.running||this.s.ended)return;this.s.paused=!this.s.paused;this.ui.update(this.s)}
  setMaterial(m){this.material=m}
  placeShield(x,y){
    if(!this.s.running||this.s.paused||this.s.ended)return;
    if(y<150||y>430||x<55||x>905)return;
    if(this.s.materials[this.material]<=0)return;
    if(this.s.shields.some(b=>Math.abs(b.x-x)<b.w*.72&&Math.abs(b.y-y)<35))return;
    this.s.materials[this.material]--;this.s.shields.push(new Shield(x,y,this.material));this.ui.update(this.s);
  }
  spawnMeteor(){
    const x=55+Math.random()*850,r=10+Math.random()*10;
    this.s.meteors.push(new Meteor(x,-25,r,125+Math.random()*95,this.levelIndex===1&&Math.random()>.7));
  }
  update(dt){
    const s=this.s,l=CONFIG.levels[this.levelIndex];if(!s.running||s.paused||s.ended)return;
    s.time-=dt;s.spawn-=dt;s.windTimer-=dt;
    if(s.spawn<=0){this.spawnMeteor();s.spawn=l.spawn*(.65+Math.random()*.75)}
    if(l.wind){if(s.windTimer<=0){s.wind=(Math.random()-.5)*105;s.windTimer=2+Math.random()*3}}
    else s.wind=0;
    for(const m of s.meteors){
      m.update(dt,s.wind);
      for(const b of s.shields){
        if(m.y+m.r>b.y-b.h/2&&m.y-m.r<b.y+b.h/2&&Math.abs(m.x-b.x)<b.w/2+m.r&& !m.dead){
          b.hp--;m.dead=true;s.stopped++;if(b.hp<=0)b.broken=true;break;
        }
      }
      if(!m.dead&&m.y>405){
        const targets=l.shelters===1?[480]:[315,645];
        if(targets.some(x=>Math.abs(m.x-x)<85)){s.health-=l.shelters===1?13:10;m.dead=true}
      }
      if(m.y>570)m.dead=true;
    }
    s.meteors=s.meteors.filter(m=>!m.dead);s.shields=s.shields.filter(b=>!b.broken);
    if(s.time<=0){s.time=0;this.finish(true)}
    if(s.health<=0){s.health=0;this.finish(false)}
    this.ui.update(s);
  }
  finish(win){
    this.s.running=false;this.s.ended=true;this.ui.update(this.s);
    if(win&&this.levelIndex===0){
      this.ui.showOverlay("SECTOR SECURED","First shelter protected. The next mission has two targets, faster meteors and shifting wind.","DEPLOY TO LEVEL 02","LEVEL 01 COMPLETE");
      this.ui.el.start.onclick=()=>{this.levelIndex=1;this.resetState();this.start();this.ui.el.start.onclick=null};
    }else if(win){
      this.ui.showOverlay("YOU SURVIVED","Both shelters are still standing. You have beaten the Meteor Rain survival protocol.","PLAY AGAIN","MISSION COMPLETE");
      this.ui.el.start.onclick=()=>{this.levelIndex=0;this.restart();this.ui.el.start.onclick=null};
    }else{
      this.ui.showOverlay("SHELTER LOST","The meteor storm overwhelmed your defence. Rebuild your shield layout and try again.","RETRY MISSION","MISSION FAILED");
      this.ui.el.start.onclick=()=>{this.restart();this.ui.el.start.onclick=null};
    }
  }
  loop(now){const dt=Math.min((now-this.last)/1000||0,.04);this.last=now;this.update(dt);this.draw();requestAnimationFrame(this.loop)}
  draw(){
    const c=this.ctx,w=this.canvas.width,h=this.canvas.height,s=this.s,l=CONFIG.levels[this.levelIndex];
    c.clearRect(0,0,w,h);
    const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,"#101d36");sky.addColorStop(1,"#080f1d");c.fillStyle=sky;c.fillRect(0,0,w,h);
    // stars
    for(let i=0;i<75;i++){const x=(i*137)%w,y=(i*71)%390;c.fillStyle=i%5===0?"#8ddde9":"#516887";c.globalAlpha=.25+(i%4)*.13;c.fillRect(x,y,2,2)}c.globalAlpha=1;
    // distant ridge
    c.fillStyle="#15243a";c.beginPath();c.moveTo(0,385);for(let x=0;x<=w;x+=80)c.lineTo(x,365+Math.sin(x*.017)*20);c.lineTo(w,h);c.lineTo(0,h);c.fill();
    // static obstacles level 1
    if(l.static){c.fillStyle="#34445a";c.beginPath();c.moveTo(130,390);c.lineTo(165,330);c.lineTo(205,390);c.fill();c.beginPath();c.moveTo(745,390);c.lineTo(790,320);c.lineTo(835,390);c.fill()}
    // ground
    c.fillStyle="#263b4d";c.fillRect(0,423,w,117);c.fillStyle="#4b7182";c.fillRect(0,423,w,3);
    const targets=l.shelters===1?[480]:[315,645];
    targets.forEach((x,i)=>this.drawShelter(c,x,i));
    // build guides
    if(s.running&&!s.paused){c.strokeStyle="#54e5f233";c.setLineDash([5,8]);c.strokeRect(35,145,890,270);c.setLineDash([])}
    s.shields.forEach(b=>b.draw(c));s.meteors.forEach(m=>m.draw(c));
    if(l.wind&&s.running){c.fillStyle="#54e5f2";c.font="12px monospace";c.fillText("WIND "+(s.wind>0?"→":"←"),25,30)}
    if(s.paused){c.fillStyle="#080d18aa";c.fillRect(0,0,w,h);c.fillStyle="#eaf7ff";c.font="bold 32px sans-serif";c.textAlign="center";c.fillText("SYSTEM PAUSED",w/2,h/2);c.textAlign="left"}
  }
  drawShelter(c,x,i){
    c.save();c.translate(x,0);c.fillStyle="#1a2c43";c.strokeStyle="#70d9e7";c.lineWidth=2;
    c.fillRect(-63,377,126,48);c.strokeRect(-63,377,126,48);
    c.fillStyle="#54e5f2";c.fillRect(-48,389,96,4);c.fillStyle="#8ca8bd";c.fillRect(-17,398,34,27);
    c.fillStyle="#b6d5e8";c.font="10px monospace";c.textAlign="center";c.fillText("SHELTER "+(i+1),0,369);
    c.restore();
  }
}