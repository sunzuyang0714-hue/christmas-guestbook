import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';
const canvas = document.querySelector('#particles');
const ctx = canvas.getContext('2d');
const scene = document.querySelector('#treeScene');
const layer = document.querySelector('#wishLayer');
const dialog = document.querySelector('#wishDialog');
const messageField = document.querySelector('#guestMessage');
const nameField = document.querySelector('#guestName');
const feedback = document.querySelector('#formFeedback');
const status = document.querySelector('#footerStatus');
const colors = ['#f2d98e','#b7d8bc','#e9b7a6','#d1d8ef','#f5e9c8'];
let supabase = null;
if (SUPABASE_URL && SUPABASE_ANON_KEY) {
  try { const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2'); supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY); }
  catch (error) { console.error(error); status.textContent = '留言服务暂时无法连接'; }
}
let W=0,H=0,dpr=1,started=false,raf=0,activeSlot=null,startedAt=0;
const dots=[];
const sparklePalette=['#52785e','#78a17a','#a7c894','#e6d59f','#fff3cb','#c3dcbf','#dbbd7b'];
function rand(min,max){return min+Math.random()*(max-min)}
function resize(){cancelAnimationFrame(raf);const b=scene.getBoundingClientRect();W=b.width;H=b.height;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.floor(W*dpr);canvas.height=Math.floor(H*dpr);canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0);makeDots();draw()}
function treePoint(u,v){const top=H*.12,base=H*.86;const yy=top+v*(base-top);const tier=Math.min(5,Math.floor(v*6));const phase=v*6-tier;const spread=W*(.035+.345*Math.pow(v,.82))*(.77+.23*Math.sin(Math.PI*phase));const scallop=1-.12*Math.abs(Math.sin((u*12+tier*.43)*Math.PI));return{x:W*.5+(u-.5)*2*spread*scallop,y:yy}}
function addDot(target,type='leaf'){const angle=rand(0,Math.PI*2),radius=rand(Math.max(W,H)*.48,Math.max(W,H)*.96);const palette=type==='light'?['#fff2c4','#f5d985','#f9e9b6']:type==='ornament'?['#f2d98e','#e7c978','#e9b7a6']:sparklePalette;dots.push({sx:W/2+Math.cos(angle)*radius,sy:H/2+Math.sin(angle)*radius,x:0,y:0,tx:target.x,ty:target.y,type,r:type==='leaf'?rand(1,2.15):type==='light'?rand(1.6,2.7):rand(2.2,3.3),phase:rand(0,7),delay:rand(0,420),color:palette[Math.floor(Math.random()*palette.length)],alpha:type==='leaf'?rand(.52,.9):type==='light'?rand(.75,1):rand(.8,1),lean:rand(-2,2)})}
function makeDots(){dots.length=0;const count=Math.max(1250,Math.min(2100,Math.round(W*H/185)));for(let i=0;i<count;i++){const v=.025+Math.sqrt(Math.random())*.83;const tier=Math.min(5,Math.floor(v*6));const local=v*6-tier;const u=rand(.03,.97);const target=treePoint(u,v);target.x+=Math.sign(u-.5)*local*W*.018;target.y+=rand(-2,2);addDot(target,'leaf')}
  for(let i=0;i<600;i++){const v=.035+i/600*.81;const phase=v*6-Math.floor(v*6);const u=.5+.43*Math.sin(v*Math.PI*15)*(.78+.22*phase)*Math.sqrt(v);const target=treePoint(Math.max(.015,Math.min(.985,u)),v);if(i%2===0)addDot(target,'light')}
  for(let i=0;i<54;i++){const v=rand(.13,.74),u=rand(.10,.90);addDot(treePoint(u,v),'ornament')}
}
function draw(){ctx.clearRect(0,0,W,H);const now=performance.now();for(const p of dots){if(started){const t=Math.max(0,Math.min(1,(now-startedAt-p.delay)/1050));const ease=1-Math.pow(1-t,3);p.x=p.sx+(p.tx-p.sx)*ease;p.y=p.sy+(p.ty-p.sy)*ease}else{p.x=p.sx+(W*.5-p.sx)*.04;p.y=p.sy+(H*.48-p.sy)*.04}const twinkle=.56+.44*Math.sin(now*.0024+p.phase);ctx.globalAlpha=p.alpha*(p.type==='leaf'?.56+.44*twinkle:.55+.45*twinkle);ctx.fillStyle=p.color;if(p.type==='leaf'){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.lean*.035);ctx.fillRect(-p.r*.8,-p.r*.35,p.r*1.8,p.r*.7);ctx.restore()}else{ctx.beginPath();ctx.arc(p.x,p.y,p.r*(.78+twinkle*.38),0,Math.PI*2);ctx.fill();if(p.type==='light'&&twinkle>.82){ctx.globalAlpha*=.55;ctx.fillRect(p.x-3.8,p.y-.35,7.6,.7);ctx.fillRect(p.x-.35,p.y-3.8,.7,7.6)}}}ctx.globalAlpha=1;raf=requestAnimationFrame(draw)}
function start(){if(started)return;started=true;startedAt=performance.now();scene.classList.add('is-started');document.querySelector('#startButton').innerHTML='<span>✦</span> 树已点亮';document.querySelector('#startButton').disabled=true;}
document.querySelector('#startButton').addEventListener('click',start);
function makeSlots(){layer.replaceChildren();const positions=[];const bands=6;for(let row=0;row<bands;row++){const v=.14+row*.135;const cols=row<2?3:row<4?4:5;for(let c=0;c<cols;c++){const u=.5+(c-(cols-1)/2)*(.65/(cols-1));positions.push({x:u*100,y:v*100});}}
 positions.forEach((p,i)=>{const input=document.createElement('textarea');input.className='wish-slot';input.rows=1;input.maxLength=30;input.placeholder='✧';input.setAttribute('aria-label',`在新年祝福树留言位置 ${i+1} 写下祝福`);input.style.left=p.x+'%';input.style.top=p.y+'%';input.dataset.index=i;input.addEventListener('click',()=>{if(!started)start();activeSlot=input;messageField.value='';nameField.value='';feedback.textContent='';feedback.className='form-feedback';dialog.showModal();messageField.focus()});input.addEventListener('input',()=>input.classList.toggle('edited',!!input.value));layer.append(input);});}
function showFeedback(s,error=false){feedback.textContent=s;feedback.className='form-feedback'+(error?' error':'')}
messageField.addEventListener('input',()=>document.querySelector('#charCount').textContent=`${messageField.value.length} / 100`);
document.querySelector('#closeDialog').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
document.querySelector('#wishForm').addEventListener('submit',async e=>{e.preventDefault();const message=messageField.value.trim();const display_name=nameField.value.trim().slice(0,24)||'匿名';if(!message){showFeedback('写一句祝福再送出吧。',true);return}if(!supabase){showFeedback('留言功能还在连接共享服务，稍后就可以使用。',true);return}const slot_index=Number(activeSlot?.dataset.index);document.querySelector('#submitWish').disabled=true;showFeedback('正在送出这份祝福……');const {error}=await supabase.from('wishes').insert({display_name,message,slot_index,color:colors[Math.floor(Math.random()*colors.length)]});document.querySelector('#submitWish').disabled=false;if(error){showFeedback(error.code==='23505'?'这个位置已经被选啦，换一个空白位置试试。':'送出暂时没有成功，请稍后重试。',true);return}showFeedback('收到啦！祝福已提交，只有主人可以在后台查看。');setTimeout(()=>dialog.close(),1100)});
makeSlots();resize();window.addEventListener('resize',resize);
status.textContent='留言只给主人查看，访客看不到其他人的内容';
window.addEventListener('beforeunload',()=>cancelAnimationFrame(raf));

