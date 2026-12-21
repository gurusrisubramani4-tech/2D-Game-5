export class Meteor {
  constructor(x,y,r,speed,heavy=false){this.x=x;this.y=y;this.r=r;this.speed=speed;this.heavy=heavy;this.vx=(Math.random()-.5)*35;this.spin=Math.random()*6;this.dead=false}
  update(dt,wind){this.x+=(this.vx+wind)*dt;this.y+=this.speed*dt;this.spin+=dt*2}
  draw(ctx){
    ctx.save();ctx.translate(this.x,this.y);ctx.rotate(this.spin);
    const g=ctx.createRadialGradient(-this.r*.3,-this.r*.3,1,0,0,this.r*1.5);
    g.addColorStop(0,"#fff2c5");g.addColorStop(.35,"#ffad62");g.addColorStop(1,"#9b3d43");
    ctx.fillStyle=g;ctx.shadowColor="#ff8048";ctx.shadowBlur=18;
    ctx.beginPath();ctx.arc(0,0,this.r,0,Math.PI*2);ctx.fill();
    ctx.shadowBlur=0;ctx.strokeStyle="#ffd08a";ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(-this.r*.5,0);ctx.lineTo(this.r*.3,-this.r*.35);ctx.stroke();ctx.restore();
  }
}
export class Shield {
  constructor(x,y,type){this.x=x;this.y=y;this.type=type;this.hp=type==="steel"?2:1;this.w=type==="steel"?92:78;this.h=17;this.flash=0}
  draw(ctx){
    ctx.save();ctx.shadowBlur=12;ctx.shadowColor=this.type==="steel"?"#72c9e8":"#f5c56c";
    ctx.fillStyle=this.type==="steel"?"#6c9bb5":"#d6a957";ctx.strokeStyle=this.type==="steel"?"#c4efff":"#ffe1a0";ctx.lineWidth=2;
    ctx.fillRect(this.x-this.w/2,this.y-this.h/2,this.w,this.h);ctx.strokeRect(this.x-this.w/2,this.y-this.h/2,this.w,this.h);
    ctx.fillStyle="#14253a";for(let i=-1;i<=1;i++)ctx.fillRect(this.x+i*25-3,this.y-3,6,6);
    ctx.restore();
  }
}