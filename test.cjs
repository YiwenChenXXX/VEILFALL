const assert = require('node:assert/strict')
const Game = require('node:vm').runInNewContext(require('node:fs').readFileSync(__dirname+'/engine.js','utf8')+';Game')
const game=new Game()
assert.ok(game.build(1,0))
assert.equal(game.build(1,1),false)
game.upgrade(game.at(1))
assert.equal(game.gold,74)
game.sell(game.at(1))
assert.equal(game.gold,168)
function simulate(defend,land=0,seed=2,legacy,mode=0){
 const g=new Game(legacy,()=>((seed=seed*16807%2147483647)/2147483647),land,mode)
 while(g.state==='ready'){
  if(defend){
   for(const i of [1,4,6,8,5,9,7,10,2,11,3,0,12])g.build(i,i%3)
   for(const t of g.towers)g.upgrade(t,t.k===0?1:0)
  }
  g.start()
  for(let i=0;i<15000&&g.state==='fight';i++){if(g.foes.some(f=>f.k===3&&f.s>300))g.cast();g.tick(1/60)}
  if(g.state==='perk')g.choose(Math.max(0,g.options.findIndex(id=>[1,2,7,8,11,13,16].includes(id))))
 }
 return g.state
}
for(let i=0;i<5;i++)assert.equal(simulate(true,i),'won')
assert.equal(simulate(false),'lost')
console.log('建造、升级、出售、通关与失败测试通过')
const Legacy=require('node:vm').runInNewContext(require('node:fs').readFileSync(__dirname+'/engine.js','utf8')+';Legacy')
const save=new Legacy({ink:3})
assert.ok(save.buy(0))
assert.equal(save.ink,0)
assert.equal(new Game(new Legacy(JSON.parse(JSON.stringify(save)))).gold,215)
const draft=new Game()
for(let i=0;i<6;i++){
 draft.state='perk'
 draft.draft()
 assert.equal(new Set(draft.options).size,3)
 assert.ok(draft.options.every(id=>!draft.owned.has(id)))
 draft.choose(i%3)
}
assert.equal(draft.owned.size,6)
console.log('五地图、修行存档和随机抽签通过')
const regions=Array.from({length:7},(_,i)=>new Game(undefined,Math.random,i))
assert.equal(new Set(regions.map(g=>JSON.stringify(g.path))).size,7)
const [china,japan,egypt,norway]=regions
const dragon=china.spawn(3)
dragon.hp=dragon.max/2;dragon.frozen=dragon.slow=1
china.bossSkill(dragon)
assert.equal(dragon.frozen+dragon.slow,0)
assert.equal(dragon.aura,3)
const snake=japan.spawn(3,300)
snake.hp=snake.max*.7
japan.bossSkill(snake);japan.bossSkill(snake)
assert.equal(japan.foes.length,5)
snake.hp=snake.max*.3
japan.bossSkill(snake)
assert.equal(japan.foes.length,9)
egypt.n=4;egypt.start()
assert.equal(egypt.queue.at(-4),3)
const ammit=egypt.spawn(3,250)
ammit.hp=ammit.max/2
for(let i=0;i<4;i++)egypt.spawn(2,240)
egypt.bossSkill(ammit)
assert.equal(egypt.foes.filter(f=>f.consumed).length,3)
assert.ok(Math.abs(ammit.hp/ammit.max-.74)<1e-6)
const wolf=norway.spawn(3,100)
wolf.hp=wolf.max*.39
norway.bossSkill(wolf)
norway.owned.add(12)
norway.attack({id:0,k:0,level:1,hits:3},wolf)
assert.equal(wolf.s,100)
console.log('五地路线与首领技能测试通过')
const usa=regions[4]
const moth=usa.spawn(3,100)
moth.hp=moth.max/2
usa.bossSkill(moth);usa.bossSkill(moth)
assert.equal(moth.s,280)
const old=new Legacy({stars:[3,0,0,0],ink:30})
assert.equal(old.stars[4],0)
assert.ok(old.open(4)&&old.open(1)&&old.souls[0])
assert.equal(old.construct(1,0),false)
for(let k=0;k<3;k++)assert.ok(old.construct(0,k,k))
const boosted=new Game(old)
assert.equal(boosted.gold,205)
assert.equal(boosted.armor,1)
assert.equal(boosted.power,1.02)
usa.n=5;usa.earned=3;usa.bossSlain=true
assert.ok(old.settle(usa).soul)
assert.equal(old.stars[4],1)
assert.equal(old.ink,25)
assert.equal(old.settle(usa).soul,false)
old.equipped=4
const next=new Game(new Legacy(JSON.parse(JSON.stringify(old))))
next.start();next.cast()
assert.equal(next.cool,18);assert.equal(next.freeze,4)
for(let i=0;i<4;i++){
 const game=new Game(new Legacy({souls:[true,true,true,true],equipped:i}))
 const foe=game.spawn(3)
 const tower={k:0,level:1,id:1,hits:i===0?3:5}
 game.kills=150;game.hp=4
 game.attack(tower,foe)
 if(i===0)assert.ok(foe.slow>0)
 if(i===1)assert.equal(game.shots.length,9)
 if(i===2)assert.equal(game.damage(tower),18)
 if(i===3)assert.ok(tower.cd<.4)
}
console.log('赤岩峡、旧档迁移、建筑与五种妖魂测试通过')

// Existing three-slot towns migrate without losing levels.
const migrated=new Legacy({stars:[3],towns:[[2,1,3]],ink:3})
assert.equal(migrated.towns[0].join(','),'2,1,3,0,0,0')
assert.equal(migrated.construct(0,4),false)
assert.equal(migrated.ink,3)
const empire=new Legacy({stars:[3,3,3,3,3],ink:700})
const beforeConstruction=new Game(empire)
for(let land=0;land<5;land++){
 for(let k=0;k<6;k++){
  for(let n=1;n<=3;n++){
   const balance=empire.ink
   assert.ok(empire.construct(land,k,k))
   assert.equal(empire.ink,balance-(n===1&&k===0?0:4*n))
   assert.equal(empire.towns[land][k],n)
  }
  assert.equal(empire.construct(land,k),false)
 }
}
assert.equal(empire.ink,0)
assert.equal(beforeConstruction.settlement[1],0)
assert.equal(beforeConstruction.waveIncome,35)
const rebuilt=new Game(new Legacy(JSON.parse(JSON.stringify(empire))))
assert.equal(rebuilt.gold,275)
assert.equal(rebuilt.armor,15)
assert.equal(rebuilt.power,1.3)
assert.equal(rebuilt.price({k:0,level:1}),48)
rebuilt.start();rebuilt.cast()
assert.equal(rebuilt.cool,18)
rebuilt.queue=[];rebuilt.tick(1/60)
assert.equal(rebuilt.interest,15);assert.equal(rebuilt.gold,340)
console.log('五国 90 次建设、满级限制、存档迁移与全境收益通过')
const journey=new Legacy()
const frontierOf=save=>[0,1,2,3,4].filter(i=>save.open(i)&&save.stars[i]<3)
assert.deepEqual(frontierOf(journey),[0])
assert.equal(journey.arrange(1,0,3),false)
journey.stars[0]=2
assert.deepEqual(frontierOf(journey),[0])
journey.stars[0]=3
assert.deepEqual(frontierOf(journey),[1,4])
journey.stars[1]=3
assert.deepEqual(frontierOf(journey),[2,4])
journey.stars[4]=3
assert.deepEqual(frontierOf(journey),[2,3])
assert.ok(journey.layouts[0].plots.every(cell=>cell===null))
assert.equal(journey.construct(0,0),false)
assert.equal(journey.construct(0,0,35),false)
assert.ok(journey.construct(0,0,8))
assert.equal(journey.ink,0)
assert.equal(journey.construct(0,1,10),false)
journey.ink=4
assert.equal(journey.construct(0,1,8),false)
assert.ok(journey.construct(0,1,10))
assert.equal(journey.ink,0)
assert.ok(journey.arrange(0,0,10))
assert.equal(journey.layouts[0].plots[1],8)
assert.ok(journey.arrange(0,1,0))
assert.ok(journey.arrange(0,'tree',8))
assert.equal(journey.arrange(0,1,8),false)
assert.equal(journey.arrange(0,'wall',0),false)
assert.ok(journey.arrange(0,'road',9))
assert.ok(journey.arrange(0,'wall',11))
assert.ok(journey.arrange(0,'erase',8))
assert.equal(journey.arrange(0,0,35),false)
const reloaded=new Legacy(JSON.parse(JSON.stringify(journey)))
assert.equal(reloaded.layouts[0].decor[9],'road')
assert.equal(reloaded.layouts[0].plots[1],0)
assert.equal(reloaded.layouts[1].plots[1],null)
console.log('单起点、双分支、建筑移动、装饰与布局存档通过')

const route=require('node:vm').runInNewContext(require('node:fs').readFileSync(__dirname+'/engine.js','utf8')+';walkingRoute')
const site={plots:[2],decor:{1:'wall',8:'road'}}
assert.equal(route(site,0,3).join(','),'7,8,9,10,3')
site.decor[7]='tree'
assert.equal(route(site,0,3),null)
const former=new Legacy({towns:[[2,0,1]],layouts:[{plots:[4,5,6,7,8,9],decor:{15:'road'}}]})
assert.equal(former.layouts[0].plots.join(','),'4,,6,,,')
assert.equal(former.layouts[0].decor[15],'road')
console.log('空地选择、首座免费、阻挡寻路及旧城镇迁移通过')

for(let k=0;k<3;k++)for(let branch=0;branch<2;branch++){
 const g=new Game()
 g.gold=1000;g.build(1,k)
 const t=g.at(1)
 assert.ok(g.upgrade(t))
 const balance=g.gold
 assert.equal(g.upgrade(t),false)
 assert.equal(g.gold,balance)
 assert.ok(g.upgrade(t,branch));assert.ok(g.upgrade(t))
 assert.equal(g.upgrade(t),false)
 assert.equal(t.branch,branch)
 g.n=9
 const pack=Array.from({length:5},(_,i)=>g.spawn(i===4?3:0,190+i*10))
 pack[2].hp=1
 t.priority=2;assert.equal(g.target(t),pack[2])
 t.priority=1;assert.equal(g.target(t),pack[4])
 g.attack(t,pack[4])
 if(!k)assert.equal(g.shots.length,branch?2:4)
 if(k===1)assert.equal(g.pools.length,branch)
 if(k===2)assert.equal(pack.filter(f=>f.slow>0).length,branch?1:4)
}
const run=new Game(undefined,()=>.3)
run.state='perk';run.draft()
const previous=run.options
run.reroll()
assert.ok(run.options.every(id=>!previous.includes(id)))
run.options=[0];run.choose(0)
run.state='perk';run.options=[1];run.choose(0)
assert.ok(run.resonant.has(0))
const trialsSeen=new Set()
let trialSeed=2
const challengeGame=new Game(undefined,()=>((trialSeed=trialSeed*16807%2147483647)/2147483647))
while(challengeGame.state==='ready'){
 const g=challengeGame
 for(const i of [1,4,6,8,5,9,7,10,2,11,3,0,12])g.build(i,i%3)
 for(const t of g.towers)g.upgrade(t,t.k===0?1:0)
 if(g.trial>=0){trialsSeen.add(g.trial);g.challenge=true}
 g.start()
 for(let step=0;step<15000&&g.state==='fight';step++){if(g.foes.some(f=>f.k===3&&f.s>300))g.cast();g.tick(1/60)}
 if(g.state==='perk')g.choose(0)
 if(g.state==='relic'){
  assert.equal(new Set(g.options).size,3)
  assert.ok(g.options.every(i=>!g.relics.has(i)))
  g.takeRelic(0)
 }
}
assert.equal(trialsSeen.size,3)
assert.equal(challengeGame.relics.size,3)
assert.equal(challengeGame.state,'won')
console.log('六种进化、优先目标、换签共鸣与全试炼通关通过')

for(const [n,expected] of [[8,'ready'],[12,'lost']]){
 const g=new Game()
 g.n=n
 g.start()
 g.queue=[]
 g.spawn(3,g.total-0.1)
 g.tick(1/60)
 assert.equal(g.state,expected)
}
const tiers=require('node:vm').runInNewContext(require('node:fs').readFileSync(__dirname+'/engine.js','utf8')+';rarity')
for(const [n,roll,expected] of [[2,.5,0],[2,.8,1],[2,.96,2],[2,.995,3],[10,.96,3]]){
 const g=new Game(undefined,()=>roll)
 g.n=n
 g.draft()
 assert.equal(tiers[g.options[0]],expected)
}
console.log('四档稀有度、后期权重与最终首领突破测试通过')

for(const [k,id,status,proc] of [[0,1,'slow','storm'],[1,11,'frozen','avalanche'],[2,8,'slow','pierce']]){
 const g=new Game()
 g.gold=999
 g.build(1,k)
 const tower=g.at(1)
 g.upgrade(tower);g.upgrade(tower,1);g.upgrade(tower)
 g.owned.add(id)
 const foe=g.spawn(3,160)
 g.attack(tower,foe)
 assert.equal(g.shots[0].proc,'')
 foe[status]=1
 g.attack(tower,foe)
 const shot=g.shots.at(-1)
 assert.equal(shot.proc,proc)
 assert.equal(shot.master,true)
 assert.equal(shot.branch,1)
}
console.log('满级塔与冰雷、冰火、破冰特效触发条件通过')

const seven=new Legacy({stars:[3,3,3,3,3]})
assert.ok(seven.open(5)&&seven.open(6))
assert.equal(seven.records.flat().filter(n=>n===12).length,5)
const mexican=regions[5],serpent=mexican.spawn(3)
for(const ratio of [.69,.29]){
 serpent.hp=serpent.max*ratio;mexican.bossSkill(serpent)
 assert.equal(mexican.eclipse,4);mexican.eclipse=0
}
const french=regions[6],beast=french.spawn(3,400)
beast.hp=beast.max/2;french.bossSkill(beast);french.bossSkill(beast)
assert.equal(french.foes.filter(f=>f.pack).length,4)
const bank=new Game()
for(let i=0;i<3;i++){
 bank.start();bank.queue=[];bank.tick(1/60)
 if(bank.state==='perk'&&i===0)bank.choose(0)
}
assert.equal(bank.rerolls,2)
bank.reroll();bank.reroll()
const money=bank.gold
bank.reroll();bank.reroll()
assert.equal(bank.gold,money-45)
bank.trade();bank.trade()
assert.equal(bank.gold,money+20)
const late=new Legacy({stars:Array(7).fill(3),equipped:2,levels:[3,3,3],towns:Array.from({length:7},()=>Array(6).fill(2))})
const fresh=new Legacy()
for(let i=0;i<7;i++)for(let d=0;d<3;d++){
 const run=new Game(fresh,Math.random,i,d)
 run.n=4
 assert.equal(run.forecast().length,17+(i===2?3:0)+d*2)
 assert.equal(simulate(true,i,2,late,d),'won')
 run.state='won';run.n=12
 assert.equal(fresh.settle(run).bonus,[6,12,20][d])
 assert.equal(fresh.settle(run).bonus,0)
}
assert.equal(new Legacy(JSON.parse(JSON.stringify(fresh))).records.flat().filter(n=>n===12).length,21)
console.log('七地三档通关、战印存档、首通奖励、换签与新首领测试通过')

const dailyApi=require('node:vm').runInNewContext(require('node:fs').readFileSync(__dirname+'/engine.js','utf8')+';({dailyRun,dailyScore,lands,modes})')
const dailyA=dailyApi.dailyRun('2026-01-01'),dailyB=dailyApi.dailyRun('2026-01-01')
assert.equal(new Set(Array.from({length:7},(_,i)=>dailyApi.dailyRun('2026-01-0'+(i+1)).land)).size,7)
dailyA.draft();dailyB.draft()
assert.deepEqual(dailyA.options,dailyB.options)
dailyB.draft()
for(let i=0;i<11;i++){
 for(const run of [dailyA,dailyB]){
  run.state='ready';run.start();run.queue=[];run.tick(1/60)
 }
 assert.equal(dailyA.elite,dailyB.elite)
 assert.equal(dailyA.trial,dailyB.trial)
}
assert.equal(dailyApi.dailyScore(dailyA),11320)
assert.equal(new Legacy({bestDay:{day:dailyA.day,score:11320}}).bestDay.score,11320)
console.log('每日轮换、选符和敌情的独立随机序列、计分与纪录读取通过')
const dailyUI={tr:text=>text,...dailyApi,$:()=>({}),g:dailyA,legacy:new Legacy(),saved:true,country:()=> '测试',inRun:true,save:()=>{},dialog:(name,body)=>{dailyUI.result={name,body}}}
require('node:vm').runInNewContext(require('node:fs').readFileSync(__dirname+'/title.js','utf8'),dailyUI)
dailyA.state='won'
dailyUI.finishDaily()
assert.equal(dailyUI.result.name,'十二波全破')
assert.equal(dailyUI.legacy.bestDay.score,12320)
dailyA.state='lost'
dailyUI.finishDaily()
assert.equal(dailyUI.result.name,'挑战结束')
assert.equal(dailyUI.legacy.bestDay.score,12320)
assert.equal(dailyUI.legacy.ink,0)

const fsVF=require('node:fs')
const readVF=file=>fsVF.readFileSync(__dirname+'/'+file,'utf8')
const translations=require('node:vm').runInNewContext(readVF('engine.js')+'\n'+readVF('locale.js')+"\nlanguage='en';({tr,translatedFields})")
for(const {value} of translations.translatedFields)assert.doesNotMatch(translations.tr(value),/[\u4e00-\u9fff]/,value)
for(const file of ['campaign.js','village.js','title.js','game.js']){
 for(const [,quote,s] of readVF(file).matchAll(/\btr\((['"])(.*?)\1\)/g)){
  assert.doesNotMatch(translations.tr(s),/[\u4e00-\u9fff]/,s)
 }
}
console.log('English game data and UI translation coverage passed')
