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

let W=0,H=0,dpr=1,started=false,raf=0,activeSlot=null,liveWishes=[];
const dots=[];
const sparklePalette=['#e6d59f','#8dc3a1','#fff3cb','#c3dcbf','#dbbd7b'];
function rand(min,max){return min+Math.random()*(max-min)}
function resize(){const b=scene.getBoundingClientRect();W=b.width;H=b.height;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.floor(W*dpr);canvas.height=Math.floor(H*dpr);canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0);makeDots();draw()}
function treePoint(u,v){const top=H*.12,base=H*.87;const yy=top+v*(base-top);const taper=.04+v*.4;const spread=(u-.5)*W*taper*1.38;return{x:W*.5+spread,y:yy}}
function makeDots(){dots.length=0;const count=Math.max(380,Math.min(950,Math.round(W*H/470)));for(let i=0;i<count;i++){const u=Math.random(),v=Math.sqrt(Math.random());const target=treePoint(u,v);const angle=rand(0,Math.PI*2),radius=rand(Math.max(W,H)*.42,Math.max(W,H)*.9);dots.push({x:W/2+Math.cos(angle)*radius,y:H/2+Math.sin(angle)*radius,tx:target.x,ty:target.y,r:rand(.65,2),phase:rand(0,7),speed:rand(.008,.025),color:sparklePalette[Math.floor(Math.random()*sparklePalette.length)],alpha:rand(.2,.85),settled:false})}}
function draw(){ctx.clearRect(0,0,W,H);const now=performance.now()*.001;for(const p of dots){if(started){p.x+=(p.tx-p.x)*.035;p.y+=(p.ty-p.y)*.035;if(Math.abs(p.tx-p.x)<.6&&Math.abs(p.ty-p.y)<.6)p.settled=true}else{p.x+=(W/2-p.x)*.00015;p.y+=(H/2-p.y)*.00015}const twinkle=.48+.52*Math.sin(now*2.5+p.phase);ctx.globalAlpha=p.alpha*twinkle*(started?.82:1);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r*(.65+twinkle*.4),0,Math.PI*2);ctx.fill();if(p.r>1.6&&twinkle>.82){ctx.globalAlpha*=.65;ctx.fillRect(p.x-3,p.y-.35,6,.7);ctx.fillRect(p.x-.35,p.y-3,.7,6)}}ctx.globalAlpha=1;if(!started&&Math.random()<.45){ctx.globalAlpha=.5;ctx.fillStyle='#f4e5b7';const x=rand(0,W),y=rand(0,H);ctx.fillRect(x,y,1,1);ctx.globalAlpha=1}raf=requestAnimationFrame(draw)}
function start(){if(started)return;started=true;scene.classList.add('is-started');document.querySelector('#startButton').innerHTML='<span>✦</span> 树已点亮';document.querySelector('#startButton').disabled=true;}
document.querySelector('#startButton').addEventListener('click',start);
function makeSlots(){layer.replaceChildren();const positions=[];const bands=6;for(let row=0;row<bands;row++){const v=.14+row*.135;const cols= row<2?3:row<4?4:5;for(let c=0;c<cols;c++){const u=cols===1?.5:.5+(c-(cols-1)/2)*(.65/(cols-1));positions.push({x:u*100,y:(v*100)});}}
 positions.forEach((p,i)=>{const input=document.createElement('textarea');input.className='wish-slot';input.rows=1;input.maxLength=30;input.placeholder='✧';input.setAttribute('aria-label',`在圣诞树留言位置 ${i+1} 写下祝福`);input.style.left=p.x+'%';input.style.top=p.y+'%';input.dataset.index=i;input.addEventListener('click',()=>{if(!started)start();activeSlot=input;const prior=liveWishes.find(w=>Number(w.slot_index)===i);if(prior){showFeedback('这片小灯已经有祝福啦，审核通过后会显示。');return}messageField.value='';nameField.value='';feedback.textContent='';feedback.className='form-feedback';dialog.showModal();messageField.focus()});input.addEventListener('input',()=>input.classList.toggle('edited',!!input.value));layer.append(input);});}
function showFeedback(s,error=false){feedback.textContent=s;feedback.className='form-feedback'+(error?' error':'')}
messageField.addEventListener('input',()=>document.querySelector('#charCount').textContent=`${messageField.value.length} / 100`);
document.querySelector('#closeDialog').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
function renderWishes(wishes){liveWishes=wishes;const slots=[...layer.children];for(const el of slots){el.value='';el.classList.remove('has-wish','pending');el.style.color='';el.removeAttribute('title')};for(const w of wishes){const el=slots[Number(w.slot_index)];if(!el)continue;el.value=w.message;el.classList.add('has-wish');el.style.color=w.color||colors[0];el.title=`${w.display_name||'匿名'}：${w.message}`;el.setAttribute('aria-label',`${w.display_name||'匿名'}的祝福：${w.message}`)} }
async function loadWishes(){if(!supabase){status.textContent='留言墙尚未连接共享数据库';return}const {data,error}=await supabase.from('wishes').select('id,display_name,message,color,slot_index,created_at').eq('status','approved').order('created_at',{ascending:false}).limit(32);if(error){status.textContent='暂时无法读取留言';console.error(error);return}renderWishes(data||[]);status.textContent=`已有 ${data.length} 份祝福点亮在树上`}
document.querySelector('#wishForm').addEventListener('submit',async e=>{e.preventDefault();const message=messageField.value.trim();const display_name=nameField.value.trim().slice(0,24)||'匿名';if(!message){showFeedback('写一句祝福再送出吧。',true);return}if(!supabase){showFeedback('留言功能还在连接共享服务，稍后就可以使用。',true);return}const slot_index=Number(activeSlot?.dataset.index);document.querySelector('#submitWish').disabled=true;showFeedback('正在送出这份祝福……');const {error}=await supabase.from('wishes').insert({display_name,message,slot_index,color:colors[Math.floor(Math.random()*colors.length)]});document.querySelector('#submitWish').disabled=false;if(error){showFeedback(error.code==='23505'?'这个位置已经被选啦，换一个空白位置试试。':'送出暂时没有成功，请稍后重试。',true);return}showFeedback('收到啦！通过审核后，它就会点亮在树上。');setTimeout(()=>dialog.close(),1100);setTimeout(loadWishes,1300)});
makeSlots();resize();window.addEventListener('resize',resize);loadWishes();
if(supabase)supabase.channel('public-wishes').on('postgres_changes',{event:'*',schema:'public',table:'wishes',filter:'status=eq.approved'},()=>loadWishes()).subscribe();
window.addEventListener('beforeunload',()=>cancelAnimationFrame(raf));
