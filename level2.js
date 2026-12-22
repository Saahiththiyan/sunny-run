/* Sunny Run — bonus level: THE DATE RAID.
 * This is a second Phaser Scene, not a replacement for Level 1.
 * Existing assets, input style and Phaser 3.80.1 are reused; no build step.
 * Customise the LOVE_MESSAGE below for your girlfriend!
 */
const DATE = {
  W: 960, H: 540, WORLD: 5100, GROUND: 470, GIRL_X: 4770,
  SPEED: 345, ACCEL: 2200, JUMP: -750,
  // Your private message at the end (keep it short enough for phones):
  LOVE_MESSAGE: 'Every road, every silly detour… I would still choose you. ♥',
  items: [
    { id: 'coffee', x: 640, y: 383, title: 'Coffee', line: 'Coffee secured! Romance is now 40% caffeine. ☕' },
    { id: 'mango', x: 1770, y: 378, title: 'Mango', line: 'Mango acquired. Sweet, but still not as sweet as you! 🥭' },
    { id: 'flower', x: 2990, y: 376, title: 'Gulmohar flowers', line: 'Gulmohar flowers! Acting cool… failing beautifully. 🌺' },
    { id: 'letter', x: 4100, y: 372, title: 'Love letter', line: 'Secret love letter found. Spoiler: I am obsessed with you. 💌' },
  ],
};

class DateRaidScene extends Phaser.Scene {
  constructor() { super('date-raid'); }

  create() {
    this.ready = false;
    this.finished = false;
    this.obstacleInvuln = false;
    this.collected = new Set();
    this.catTaxes = 0;
    this.isTouch = this.sys.game.device.input.touch || navigator.maxTouchPoints > 0;
    this.touch = { left: false, right: false, jump: false };
    this.touchButtons = null;

    // The first scene has already loaded the original four sheets and all trees.
    // New level art is also embedded, so opening index.html from disk still works.
    const manifest = [
      ['date-boy-run', window.DATE_ASSETS.boyRun, 'sprites'],
      ['date-sunset', window.DATE_ASSETS.ending, 'image'],
      ...['coffee', 'mango', 'flower', 'letter', 'cat', 'puddle', 'petal'].map(
        key => [`date-${key}`, window.DATE_ASSETS[key], 'image']),
    ];
    Promise.all(manifest.map(([key, data, type]) => new Promise(resolve => {
      if (this.textures.exists(key)) return resolve();
      const img = new Image();
      img.onload = () => {
        if (type === 'sprites') this.textures.addSpriteSheet(key, img, { frameWidth: 280, frameHeight: 368 });
        else this.textures.addImage(key, img);
        resolve();
      };
      img.onerror = () => { console.error('Could not load bonus asset:', key); resolve(); };
      img.src = data;
    }))).then(() => { if (this.sys.isActive()) this.build(); });
  }

  build() {
    this.physics.world.resume();
    this.makeSunsetTexture();
    this.buildScenery();
    this.buildGround();
    this.makeActors();
    this.makePickups();
    this.makeObstacles();
    this.makeHUD();
    this.addInputs();
    this.showIntro();
    this.ready = true;
  }

  makeSunsetTexture() {
    if (this.textures.exists('date-sky')) return;
    const tex = this.textures.createCanvas('date-sky', 1024, DATE.GROUND);
    const ctx = tex.getContext();
    const grad = ctx.createLinearGradient(0, 0, 0, DATE.GROUND);
    [[0,'#7552ae'],[0.19,'#cc77ae'],[0.48,'#ffad96'],[0.77,'#ffe0a9'],[1,'#c9d69b']].forEach(([at,c])=>grad.addColorStop(at,c));
    ctx.fillStyle=grad; ctx.fillRect(0,0,1024,DATE.GROUND);
    // Seamless, repeating far hills: endpoints are at equal heights.
    const hills = [
      {base:352, amp:21, period:1, phase:0, color:'#a486b5'},
      {base:389, amp:31, period:2, phase:0, color:'#7d9ba0'},
      {base:429, amp:27, period:2, phase:0, color:'#83a984'},
      {base:463, amp:18, period:3, phase:0, color:'#779d70'},
    ];
    for (const h of hills) {
      ctx.beginPath();ctx.moveTo(0,h.base);
      for(let x=0;x<=1024;x+=8){
        const theta=2*Math.PI*h.period*x/1024+h.phase;
        ctx.lineTo(x,h.base+Math.sin(theta)*h.amp+Math.sin(theta*2)*h.amp*.22);
      }
      ctx.lineTo(1024,DATE.GROUND);ctx.lineTo(0,DATE.GROUND);ctx.closePath();
      ctx.fillStyle=h.color;ctx.fill();
    }
    tex.refresh();
    if (!this.textures.exists('date-ground')) {
      const tile=this.textures.createCanvas('date-ground',256,100);
      const c=tile.getContext();
      c.fillStyle='#ac7160';c.fillRect(0,0,256,100);
      c.fillStyle='#8dbe6e';c.fillRect(0,0,256,16);
      c.fillStyle='#56884d';c.fillRect(0,14,256,6);
      c.fillStyle='#c88a75';
      for(let i=0;i<17;i++) {const x=(i*71+27)%256; const y=26+(i*31)%70;c.beginPath();c.ellipse(x,y,8+i%3,3+i%2,0,0,Math.PI*2);c.fill();}
      c.fillStyle='#e6ac86';
      for(let i=0;i<11;i++) { const x=(i*109+19)%256;const y=29+(i*17)%65;c.fillRect(x,y,3,3); }
      tile.refresh();
    }
  }

  buildScenery() {
    this.sky=this.add.tileSprite(0,0,DATE.W,DATE.GROUND,'date-sky').setOrigin(0,0).setScrollFactor(0).setDepth(0);
    const sun=this.add.circle(795,133,51,0xffe3a4,0.95).setScrollFactor(0).setDepth(.1);
    this.tweens.add({ targets:sun,alpha:0.77,scale:1.15,duration:2500,repeat:-1,yoyo:true,ease:'Sine.inOut' });
    this.add.circle(795,133,77,0xffcbb0,0.11).setScrollFactor(0).setDepth(.1);
    // cloud sprites, reused from the original level
    this.clouds=[];
    for (let i=0;i<7;i++) {
      const cloud=this.add.image((i*189)%1140,47+(i%3)*53,`cloud-${i%8}`)
        .setScrollFactor(0).setScale(.40+(i%3)*.13).setTint(0xffd5df).setAlpha(.75).setDepth(.2);
      cloud.baseX=(i*197)%1200;cloud.drift=4+(i%4)*3;cloud.px=.07+(i%3)*.06;
      this.clouds.push(cloud);
    }
    // Distant trees scroll slower than our characters.
    const kinds=['gulmohar','mango','pine'];
    for(let x=120,i=0;x<DATE.WORLD+300;x+=375,i++){
      this.add.image(x,DATE.GROUND+1,`tree-${kinds[i%3]}`).setScale(.31+(i%2)*.035)
        .setOrigin(.5,1).setTint(0xdabbba).setAlpha(.78).setScrollFactor(.52).setDepth(.7);
    }
    // Real, nearby trees with recognizable flowers and fruit.
    const trees=[
      [860,'gulmohar',.64],[1515,'mango',.69],[2280,'pine',.66],
      [2670,'gulmohar',.68],[3330,'mango',.65],[3820,'pine',.74],
      [4930,'gulmohar',.95],
    ];
    for (const [x,k,scale] of trees){
      this.add.image(x,DATE.GROUND+7,`tree-${k}`).setOrigin(.5,1).setScale(scale).setDepth(1.2);
    }
    // Occasional romantic/funny wooden signs in the world.
    const signs=[
      [410,'LOVE DELIVERY SERVICE →'],
      [1280,'CAT TOLL BOOTH AHEAD'],
      [2475,'WARNING: HUGE CRUSH'],
      [3670,'ALMOST AT THE HUG!'],
    ];
    for(const [x,label] of signs){
      this.add.rectangle(x,DATE.GROUND-42,230,49,0xffe6c7,.97).setStrokeStyle(4,0x915d54).setDepth(2);
      this.add.text(x,DATE.GROUND-43,label,{fontFamily:'system-ui,sans-serif',fontSize:'15px',color:'#7a3a47',fontStyle:'bold'})
        .setOrigin(.5).setDepth(2.1);
    }
    // Gentle falling flower petals, not physics objects.
    this.add.particles(DATE.W/2,-15,'date-petal',{
      x:{min:-DATE.W/2-40,max:DATE.W/2+40},speedY:{min:22,max:57},speedX:{min:-12,max:23},
      angle:{min:0,max:360},rotate:{min:-25,max:25},scale:{start:.095,end:.04},alpha:{start:.8,end:0},
      lifespan:{min:4500,max:8000},frequency:320,quantity:1,
    }).setScrollFactor(0).setDepth(3.8);
  }

  buildGround() {
    this.add.tileSprite(0,DATE.GROUND,DATE.WORLD,DATE.H-DATE.GROUND,'date-ground')
      .setOrigin(0,0).setDepth(3);
    const floor=this.add.zone(DATE.WORLD/2,DATE.GROUND+42,DATE.WORLD,84);
    this.physics.add.existing(floor,true);
    this.floor=floor;
    this.physics.world.setBounds(0,0,DATE.WORLD,DATE.H);
    this.cameras.main.setBounds(0,0,DATE.WORLD,DATE.H);
  }

  makeActors() {
    if (!this.anims.exists('date-boy-walk')) this.anims.create({
      key:'date-boy-walk',frames:this.anims.generateFrameNumbers('date-boy-run',{start:0,end:5}),frameRate:12,repeat:-1,
    });
    if (!this.anims.exists('date-boy-idle')) this.anims.create({
      key:'date-boy-idle',frames:[0,1,2,1,0,3,4,5,4,3].map((frame,i)=>({key:'boy',frame,duration:i===5?1200:240})),repeat:-1,
    });
    if (!this.anims.exists('date-girl-idle')) this.anims.create({
      key:'date-girl-idle',frames:[0,1,2,1,0,3,4,5,4,3].map((frame,i)=>({key:'idle',frame,duration:i===7?1200:330})),repeat:-1,
    });
    this.boy=this.physics.add.sprite(175,DATE.GROUND,'boy',0).setOrigin(.5,1).setScale(.55).setDepth(6);
    this.boy.setCollideWorldBounds(true).setMaxVelocity(DATE.SPEED,1300).setDragX(2600);
    this.physics.add.collider(this.boy,this.floor);
    this.boy.play('date-boy-idle');
    this.setBoyHitbox('boy');
    this.cameras.main.startFollow(this.boy,true,.12,.12,-65,60);
    this.girl=this.add.sprite(DATE.GIRL_X,DATE.GROUND+5,'idle',0).setOrigin(.5,1)
      .setScale(.58).setDepth(5.9).play('date-girl-idle');
    this.add.text(DATE.GIRL_X,DATE.GROUND-250,'♥ HERE SHE IS ♥',{
      fontFamily:'system-ui,sans-serif',fontSize:'20px',fontStyle:'bold',color:'#fbefeb',
      stroke:'#9d416a',strokeThickness:5,
    }).setOrigin(.5).setDepth(6);
  }

  setBoyHitbox(texture) {
    const sourceWidth=texture==='date-boy-run'?280:240;
    this.boy.body.setSize(112,255).setOffset((sourceWidth-112)/2,368-255-12);
  }

  makePickups() {
    this.pickups=this.physics.add.staticGroup();
    for(const info of DATE.items){
      const img=this.pickups.create(info.x,info.y,`date-${info.id}`);
      img.itemInfo=info;
      img.setScale(.34).refreshBody();
      img.setDepth(5);
      this.tweens.add({targets:img,y:info.y-12,repeat:-1,yoyo:true,duration:950+(info.x%350),ease:'Sine.inOut'});
    }
    this.physics.add.overlap(this.boy,this.pickups,(_,item)=>this.onPickup(item),null,this);
  }

  makeObstacles() {
    this.obstacles=this.physics.add.staticGroup();
    const locations=[
      [1100,'cat','Meow! Pay the cuddle tax!'],
      [2240,'puddle','You slipped… very gracefully. (Not.)'],
      [3480,'cat','The cat would also like a girlfriend.'],
      [4420,'puddle','Even puddles cannot stop true love!'],
    ];
    for(const [x,type,message] of locations){
      const y=type==='cat'?DATE.GROUND-43:DATE.GROUND-12;
      const img=this.obstacles.create(x,y,`date-${type}`).setDepth(4);
      img.setScale(type==='cat'?.36:.44).refreshBody();
      img.type=type; img.message=message;
      // Only collide on the middle, not the transparent padding of the image.
      const bodyW=type==='cat'?100:140, bodyH=type==='cat'?95:32;
      img.body.setSize(bodyW,bodyH,true);
    }
    this.physics.add.overlap(this.boy,this.obstacles,(_,obj)=>this.onObstacle(obj),null,this);
  }

  makeHUD() {
    const common={fontFamily:'system-ui,sans-serif',fontStyle:'bold',color:'#ffffff',stroke:'#703c62',strokeThickness:4};
    this.hud=this.add.text(22,17,'DATE KIT 0 / 4',{...common,fontSize:'24px'}).setScrollFactor(0).setDepth(45);
    this.hint=this.add.text(DATE.W-20,18,'← → run    ↑ / Space jump',{
      ...common,fontSize:'17px',strokeThickness:3,
    }).setOrigin(1,0).setScrollFactor(0).setDepth(45);
    this.slots=[];
    DATE.items.forEach((info,i)=>{
      const x=38+i*66;
      const icon=this.add.image(x,73,`date-${info.id}`).setScrollFactor(0).setScale(.20)
        .setAlpha(.45).setTint(0xdac5cc).setDepth(45);
      this.slots.push(icon);
    });
    this.noticeText=this.add.text(DATE.W/2,55,'',{
      fontFamily:'system-ui,sans-serif',fontSize:'21px',fontStyle:'bold',color:'#723b51',
      backgroundColor:'#fff6e9',padding:{x:18,y:10},align:'center',
      wordWrap:{width:700},
    }).setScrollFactor(0).setOrigin(.5,0).setDepth(46).setAlpha(0);
  }

  addInputs() {
    this.keys=this.input.keyboard.addKeys({left:'LEFT',right:'RIGHT',up:'UP',space:'SPACE',a:'A',d:'D',w:'W'});
    this.input.keyboard.on('keydown-R',()=>this.scene.restart());
    if(this.isTouch) this.addTouchButtons();
    else this.input.on('pointerdown',p=>{if(p.wasTouch&&!this.touchButtons)this.addTouchButtons();});
    if (this.scale.fullscreen.available){
      const button=this.add.text(DATE.W-18,51,'⛶',{fontSize:'34px',color:'#fff',backgroundColor:'rgba(96,45,75,.4)',padding:{x:8,y:2}})
        .setScrollFactor(0).setOrigin(1,0).setDepth(52).setInteractive({useHandCursor:true});
      button.on('pointerup',()=>this.scale.isFullscreen?this.scale.stopFullscreen():this.scale.startFullscreen());
    }
  }

  addTouchButtons() {
    const y=DATE.H-76;
    this.touchButtons=[
      {prop:'left',x:92,y,r:68,label:'◀'},
      {prop:'right',x:240,y,r:68,label:'▶'},
      {prop:'jump',x:DATE.W-105,y,r:75,label:'▲'},
    ];
    this.touchButtons.forEach(b=>{
      b.img=this.add.image(b.x,b.y,'btn').setDisplaySize(b.r*2,b.r*2).setScrollFactor(0).setDepth(47);
      this.add.text(b.x,b.y,b.label,{fontSize:'39px',color:'#ffffff',fontFamily:'system-ui,sans-serif'})
        .setScrollFactor(0).setOrigin(.5).setDepth(48);
    });
    if(this.input.manager.pointersTotal<4)this.input.addPointer(4-this.input.manager.pointersTotal);
    this.hint.setText('◀ ▶ run   ▲ jump');
  }

  readTouch() {
    if(!this.touchButtons)return;
    const t={left:false,right:false,jump:false};
    for(const ptr of this.input.manager.pointers){
      if(!ptr||!ptr.isDown)continue;
      for(const b of this.touchButtons){
        if(Phaser.Math.Distance.Between(ptr.x,ptr.y,b.x,b.y)<b.r*1.18)t[b.prop]=true;
      }
    }
    this.touch=t;
    this.touchButtons.forEach(b=>b.img.setAlpha(t[b.prop]?.5:1));
  }

  notice(msg,ms=2300) {
    this.tweens.killTweensOf(this.noticeText);
    this.noticeText.setText(msg).setAlpha(1);
    this.tweens.add({targets:this.noticeText,alpha:0,delay:ms,duration:430});
  }

  showIntro() {
    const panel=this.add.rectangle(DATE.W/2,DATE.H/2-26,660,224,0x603a65,.88)
      .setScrollFactor(0).setDepth(49).setStrokeStyle(3,0xffd3bf);
    const title=this.add.text(DATE.W/2,DATE.H/2-79,'LEVEL 2 · THE DATE RAID ♥',{
      fontFamily:'system-ui,sans-serif',fontSize:'35px',fontStyle:'bold',color:'#ffe3bc',
    }).setOrigin(.5).setScrollFactor(0).setDepth(50);
    const sub=this.add.text(DATE.W/2,DATE.H/2-11,
      'This time HE runs for HER!\nFind 4 gifts. Dodge the cat. Deliver one spectacular hug.',{
      fontFamily:'system-ui,sans-serif',fontSize:'21px',color:'#fff7f6',align:'center',lineSpacing:6,
    }).setOrigin(.5).setScrollFactor(0).setDepth(50);
    this.tweens.add({targets:[panel,title,sub],alpha:0,delay:4000,duration:900,onComplete:()=>{panel.destroy();title.destroy();sub.destroy();}});
  }

  onPickup(obj) {
    if(this.collected.has(obj.itemInfo.id))return;
    this.collected.add(obj.itemInfo.id);
    this.pickups.remove(obj);
    this.tweens.killTweensOf(obj);
    this.tweens.add({targets:obj,y:obj.y-55,scale:1.0,alpha:0,duration:400,
      onComplete:()=>obj.destroy()});
    this.notice(obj.itemInfo.line,2650);
    this.hud.setText(`DATE KIT ${this.collected.size} / ${DATE.items.length}`);
    const slot=DATE.items.findIndex(i=>i.id===obj.itemInfo.id);
    if(slot>=0){
      this.slots[slot].clearTint().setAlpha(1);
      this.tweens.add({targets:this.slots[slot],scale:.27,duration:170,yoyo:true,ease:'Back.out'});
    }
    if(this.collected.size===DATE.items.length){
      this.time.delayedCall(2800,()=>{if(!this.finished)this.notice('Date kit complete! Time to go get that hug! →',3000);});
    }
  }

  onObstacle(obj) {
    if(this.obstacleInvuln||this.finished)return;
    this.obstacleInvuln=true;
    this.catTaxes++;
    this.notice(obj.message,1850);
    this.boy.setVelocityX(-180).setVelocityY(-250).setTint(0xffd0d9);
    this.tweens.add({targets:this.boy,alpha:.55,duration:130,yoyo:true,repeat:5,
      onComplete:()=>{if(this.boy.active){this.boy.clearTint().setAlpha(1);this.obstacleInvuln=false;}}});
  }

  updateBackdrop() {
    const cx=this.cameras.main.scrollX;
    this.sky.tilePositionX=cx*.15;
    const now=this.time.now/1000;
    this.clouds.forEach(c=>{c.x=Phaser.Math.Wrap(c.baseX-cx*c.px+now*c.drift,0,DATE.W+360)-180;});
  }

  tryFinish() {
    if(this.collected.size<DATE.items.length){
      if(!this.finishNag || this.time.now-this.finishNag>2800){
        const missing=DATE.items.filter(i=>!this.collected.has(i.id)).map(i=>i.title).join(', ');
        this.notice(`Wait! You forgot: ${missing}. Go back!`,2600);
        this.finishNag=this.time.now;
      }
      return;
    }
    this.finishLevel();
  }

  makeButton(x,y,width,text,handler,color=0xff527e) {
    const bg=this.add.rectangle(x,y,width,52,color,1).setStrokeStyle(3,0xffffff,1)
      .setScrollFactor(0).setDepth(88).setInteractive({useHandCursor:true});
    const label=this.add.text(x,y,text,{fontFamily:'system-ui,sans-serif',fontSize:'19px',
      fontStyle:'bold',color:'#ffffff'}).setOrigin(.5).setScrollFactor(0).setDepth(89);
    bg.on('pointerover',()=>bg.setScale(1.04));
    bg.on('pointerout',()=>bg.setScale(1));
    bg.on('pointerdown',handler);
    return {bg,label};
  }

  finishLevel() {
    if(this.finished)return;
    this.finished=true;
    this.boy.setAcceleration(0).setVelocity(0).setVisible(false);
    this.girl.setVisible(false);
    this.physics.world.pause();
    this.cameras.main.stopFollow();
    // Custom rendered sunset-reunion illustration generated for this level.
    const art=this.add.image(DATE.W/2,DATE.H/2,'date-sunset').setDisplaySize(DATE.W,DATE.H)
      .setScrollFactor(0).setDepth(60).setAlpha(0);
    this.tweens.add({targets:art,alpha:1,duration:900});
    const top=this.add.rectangle(DATE.W/2,68,DATE.W,136,0x572b53,.78).setDepth(61).setScrollFactor(0).setAlpha(0);
    const bottom=this.add.rectangle(DATE.W/2,DATE.H-91,DATE.W,182,0x572b53,.82).setDepth(61).setScrollFactor(0).setAlpha(0);
    const trophy=this.add.text(DATE.W/2,47,'♥  TOGETHER AT LAST… AGAIN!  ♥',{
      fontFamily:'Georgia,serif',fontStyle:'bold italic',fontSize:'35px',color:'#fff0cb',
      stroke:'#9f4163',strokeThickness:5,
    }).setScrollFactor(0).setOrigin(.5).setDepth(64).setAlpha(0);
    const oneLiner=this.add.text(DATE.W/2,99,'Achievement unlocked: Professional Hug Collector.',{
      fontFamily:'system-ui,sans-serif',fontSize:'19px',color:'#ffffff',fontStyle:'bold',
    }).setOrigin(.5).setScrollFactor(0).setDepth(64).setAlpha(0);
    const message=this.add.text(DATE.W/2,DATE.H-145,DATE.LOVE_MESSAGE,{
      fontFamily:'Georgia,serif',fontSize:'23px',fontStyle:'italic',color:'#fff4eb',
      align:'center',wordWrap:{width:850},
    }).setOrigin(.5).setScrollFactor(0).setDepth(64).setAlpha(0);
    this.tweens.add({targets:[top,bottom,trophy,oneLiner,message],alpha:1,duration:800,delay:650});
    this.time.delayedCall(1350,()=>{
      this.makeButton(380,DATE.H-53,225,'↻  Play again',()=>this.scene.restart());
      this.makeButton(630,DATE.H-53,235,'♥  Level 1',()=>this.scene.start('main'),0xd99176);
      this.input.keyboard.once('keydown-ENTER',()=>this.scene.restart());
    });
    this.add.particles(DATE.W/2,DATE.H/2,'heart',{
      speed:{min:60,max:190},angle:{min:195,max:345},gravityY:-45,
      scale:{start:.65,end:0},alpha:{start:1,end:0},lifespan:2000,frequency:220,quantity:2,
    }).setScrollFactor(0).setDepth(63);
  }

  update() {
    if(!this.ready)return;
    this.updateBackdrop();
    if(this.finished)return;
    this.readTouch();
    const k=this.keys,p=this.boy;
    const left=k.left.isDown||k.a.isDown||this.touch.left;
    const right=k.right.isDown||k.d.isDown||this.touch.right;
    const jump=k.up.isDown||k.w.isDown||k.space.isDown||this.touch.jump;
    const onGround=p.body.blocked.down;
    if(left&&!right){p.setAccelerationX(-DATE.ACCEL);p.setFlipX(true);}
    else if(right&&!left){p.setAccelerationX(DATE.ACCEL);p.setFlipX(false);}
    else p.setAccelerationX(0);
    if(jump&&onGround)p.setVelocityY(DATE.JUMP);
    // Keep him at her side until the gifts are complete.
    if(p.x>DATE.GIRL_X-105){
      p.x=DATE.GIRL_X-105;
      if(p.body.velocity.x>0)p.setVelocityX(0);
      if(onGround)this.tryFinish();
    }
    const speed=Math.abs(p.body.velocity.x);
    if(!onGround){
      if(p.texture.key!=='date-boy-run'){p.setTexture('date-boy-run',0);this.setBoyHitbox('date-boy-run');}
      p.anims.stop();p.setFrame(2);
    }else if(speed>24){
      if(!p.anims.isPlaying||p.anims.currentAnim.key!=='date-boy-walk'){
        p.play('date-boy-walk',true);this.setBoyHitbox('date-boy-run');
      }
      p.anims.timeScale=Phaser.Math.Clamp(speed/DATE.SPEED,.4,1);
    }else{
      if(!p.anims.isPlaying||p.anims.currentAnim.key!=='date-boy-idle'){
        p.play('date-boy-idle',true);this.setBoyHitbox('boy');
      }
      p.anims.timeScale=1;
    }
  }
}
