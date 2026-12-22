const TYPES={chassis:{n:'Chassis',h:'Chassis',st:false},trailer:{n:'Trailers',h:'Trailers',st:true},reefer:{n:'Reefers',h:'Reefers',st:true,r:true},container:{n:'Containers',h:'Containers',st:true}};
const KEY='yardInv.v4';const PFX={chassis:'PLHZ',container:'PLHU'};const SING={chassis:'Chassis',trailer:'Trailer',reefer:'Reefer',container:'Container'};const DEF=()=>[{id:1,name:'Dsquare'},{id:2,name:'TFI Lachine'},{id:3,name:'TFI Boucherville'},{id:4,name:'Dollarama Yard'}];let items=[],yards=[],cur=1,tab='chassis',editing=null,uid=0;
const yn=()=>(yards.find(y=>y.id===cur)||{name:''}).name;const p2=n=>String(n).padStart(2,'0');const ymd=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());const stamp=d=>ymd(d)+' '+p2(d.getHours())+':'+p2(d.getMinutes());
function load(){try{const r=localStorage.getItem(KEY);if(r){const d=JSON.parse(r);items=d.items;yards=d.yards;cur=d.cur}else{items=[];yards=DEF();cur=1;save()}}catch(e){items=[];yards=DEF();cur=1}items.forEach(i=>{if(!i.id)i.id=++uid;uid=Math.max(uid,i.id)});yards.forEach(y=>uid=Math.max(uid,y.id))}
function save(){try{localStorage.setItem(KEY,JSON.stringify({items,yards,cur}))}catch(e){}}
const $=id=>document.getElementById(id);
function toast(t){const e=$('toast');e.textContent=t;e.style.display='block';setTimeout(()=>e.style.display='none',1800)}
function line(i){let p=[];if(i.type==='reefer'){if(i.power)p.push(i.power);if(i.status)p.push(i.status);if(i.temp!=='')p.push(i.temp+'°F');if(i.fuel)p.push('Fuel '+i.fuel)}else if(i.status)p.push(i.status);let s=i.no+(p.length?' — '+p.join(', '):(TYPES[i.type].st?' — Status unlisted':''));if(i.notes)s+=' ('+i.notes+')';return '• '+s}
const ICON={chassis:'<svg class="ic" viewBox="0 0 48 48"><rect x="4" y="19" width="40" height="8" rx="2"/><circle cx="14" cy="36" r="5"/><circle cx="34" cy="36" r="5"/></svg>',trailer:'<svg class="ic" viewBox="0 0 48 48"><rect x="4" y="9" width="40" height="22" rx="3"/><circle cx="14" cy="38" r="4"/><circle cx="34" cy="38" r="4"/></svg>',reefer:'<svg class="ic" viewBox="0 0 48 48"><rect x="4" y="9" width="40" height="22" rx="3"/><path d="M24 13v14M18 16l12 8M30 16l-12 8"/><circle cx="14" cy="38" r="4"/><circle cx="34" cy="38" r="4"/></svg>',container:'<svg class="ic" viewBox="0 0 48 48"><rect x="4" y="12" width="40" height="24" rx="2"/><path d="M12 12v24M20 12v24M28 12v24M36 12v24"/></svg>'};
let view='home';
function render(){
const ys=$('yd');ys.innerHTML='';yards.forEach(y=>{const o=document.createElement('option');o.value=y.id;o.textContent=y.name+' ('+items.filter(i=>i.yard===y.id).length+')';if(y.id===cur)o.selected=true;ys.appendChild(o)});
const G=$('grid');G.innerHTML='';
Object.keys(TYPES).forEach(k=>{const c=items.filter(i=>i.yard===cur&&i.type===k).length;const b=document.createElement('button');b.className='tile t-'+k;b.innerHTML=ICON[k]+'<div><div class="cnt">'+c+'</div><div class="nm">'+TYPES[k].n+'</div></div>';b.onclick=()=>showCat(k);G.appendChild(b)});
if(view==='cat')renderList()}
function renderList(){
$('cat').className='app t-'+tab;$('add').textContent='+ Add '+SING[tab];$('cname').textContent=TYPES[tab].n+' · '+yn();
const q=$('q').value.trim().toLowerCase();const L=$('list');L.innerHTML='';
const rows=items.filter(i=>i.yard===cur&&i.type===tab&&(!q||line(i).toLowerCase().includes(q)));
if(!rows.length){L.innerHTML='<div class="emp">Nothing here yet. Tap + Add.</div>';return}
rows.forEach(i=>{const d=document.createElement('div');d.className='it';
let subs=[];if(i.type==='reefer'){if(i.temp!=='')subs.push(i.temp+'°F');if(i.fuel)subs.push('Fuel '+i.fuel)}if(i.notes)subs.push(i.notes);
let tags='';if(i.type==='reefer'&&i.power)tags+='<span class="tg '+i.power+'">'+i.power+'</span> ';
if(TYPES[i.type].st){const s=i.status||'Unlisted';tags+='<span class="tg '+s+'">'+s+'</span>'}
const m=document.createElement('div');m.className='m';const n=document.createElement('div');n.className='no';n.textContent=i.no;m.appendChild(n);
if(subs.length){const s=document.createElement('div');s.className='sub';s.textContent=subs.join(' · ');m.appendChild(s)}
d.appendChild(m);const t=document.createElement('div');t.innerHTML=tags;t.style.display='flex';t.style.gap='4px';d.appendChild(t);
d.onclick=()=>openForm(i);L.appendChild(d)})}
function showCat(k){tab=k;view='cat';$('q').value='';$('home').style.display='none';$('cat').style.display='flex';history.pushState({v:1},'');render();scrollTo(0,0)}
function showHome(){view='home';$('cat').style.display='none';$('home').style.display='flex';render()}
$('back').onclick=()=>history.back();
addEventListener('popstate',()=>{if(view==='cat')showHome()});
function fld(id,lab,html){return '<label for="'+id+'">'+lab+'</label>'+html}
function seg(id,opts,v){return '<div class="seg" id="'+id+'" data-v="'+v+'">'+opts.map(o=>'<button type="button" data-v="'+o[0]+'" class="'+(o[0]===v?'on':'')+'">'+o[1]+'</button>').join('')+'</div>'}
function openForm(i){editing=i||null;const t=i?i.type:tab,T=TYPES[t],v=i||{no:'',status:'',power:'',temp:'',fuel:'',notes:''};
$('ft').textContent=(i?'Edit ':'Add ')+SING[t];
let h=fld('f_no',SING[t]+' number','<input id="f_no" autocomplete="off" autocapitalize="characters" value="'+esc(i?v.no:(PFX[t]?PFX[t]+' ':''))+'">');
if(PFX[t])h+='<button type="button" id="f_px" style="margin-top:8px;min-height:44px;padding:6px 16px">+ '+PFX[t]+'</button>';
if(T.r)h+=fld('f_pw','Reefer power',seg('f_pw',[['On','On'],['Off','Off']],v.power||'Off'));
if(T.st)h+=fld('f_st','Status',seg('f_st',[['Loaded','Loaded'],['Empty','Empty'],['','Unlisted']],v.status));
if(T.r)h+='<div class="g2"><div>'+fld('f_tp','Temp (°F)','<input id="f_tp" type="text" inputmode="decimal" placeholder="0, -10, 68" value="'+esc(v.temp)+'">')+'</div><div>'+fld('f_fu','Fuel level','<input id="f_fu" list="fl" placeholder="Full, 3/4…" value="'+esc(v.fuel)+'"><datalist id="fl"><option>Full<option>3/4<option>1/2<option>1/4<option>Empty</datalist>')+'</div></div>';
h+=fld('f_nt','Notes / location (optional)','<textarea id="f_nt" rows="2">'+esc(v.notes)+'</textarea>');
$('ff').innerHTML=h;if(PFX[t])$('f_px').onclick=()=>{const el=$('f_no');el.value=PFX[t]+' '+el.value.replace(/^\s*PL[A-Z]{2}\s*/i,'');el.focus()};$('fdr').style.display=i?'flex':'none';$('fo').dataset.t=t;$('fo').classList.add('on');if(!i)setTimeout(()=>$('f_no').focus(),50)}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}
$('add').onclick=()=>openForm(null);
$('ff').onclick=e=>{const b=e.target.closest('.seg button');if(!b)return;const g=b.parentNode;g.dataset.v=b.dataset.v;[...g.children].forEach(x=>x.classList.toggle('on',x===b))};
$('fc').onclick=()=>$('fo').classList.remove('on');
$('fs').onclick=()=>{const t=$('fo').dataset.t,T=TYPES[t],no=$('f_no').value.trim();if(!no){toast('Enter a number');return}
const o={type:t,no,status:T.st?$('f_st').dataset.v:'',power:T.r?$('f_pw').dataset.v:'',temp:T.r?$('f_tp').value.trim():'',fuel:T.r?$('f_fu').value.trim():'',notes:$('f_nt').value.trim()};
if(T.r&&o.power==='Off'){o.temp='';}
if(editing){Object.assign(editing,o)}else{o.id=++uid;o.yard=cur;items.push(o)}
save();tab=t;$('fo').classList.remove('on');render()};
$('fd').onclick=()=>{if($('fd').dataset.c!=='1'){$('fd').dataset.c='1';$('fd').textContent='Tap again to confirm delete';setTimeout(()=>{$('fd').dataset.c='';$('fd').textContent='Delete this unit'},3000);return}
items=items.filter(x=>x!==editing);save();$('fd').dataset.c='';$('fd').textContent='Delete this unit';$('fo').classList.remove('on');render()};
function notes(){const d=new Date();let o='Yard: '+yn()+'\nDate: '+stamp(d)+'\n';
Object.keys(TYPES).forEach(k=>{o+='\n'+TYPES[k].h+'\n';items.filter(i=>i.yard===cur&&i.type===k).forEach(i=>o+=line(i)+'\n')});return o}
$('bx').onclick=()=>{$('ep').textContent=notes();$('eo').classList.add('on')};
$('ec').onclick=()=>$('eo').classList.remove('on');
$('ecp').onclick=async()=>{const t=notes();try{await navigator.clipboard.writeText(t);toast('Copied')}catch(e){const r=document.createRange();r.selectNodeContents($('ep'));const s=getSelection();s.removeAllRanges();s.addRange(r);toast('Select & copy the text')}};
$('edl').onclick=()=>{const f=(yn().replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'')||'yard')+'_'+ymd(new Date())+'.txt';const t=notes();
try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/plain'}));a.download=f;document.body.appendChild(a);a.click();a.remove();toast('Saved')}catch(e){toast('Save failed — use Copy')}};
$('q').oninput=render;
$('yd').onchange=()=>{cur=+$('yd').value;save();render()};
$('ym').onclick=()=>{$('mn').value='';$('mo').classList.add('on')};
$('mx').onclick=()=>$('mo').classList.remove('on');
$('ma').onclick=()=>{const n=$('mn').value.trim();if(!n){toast('Enter a yard name');return}const y={id:++uid,name:n};yards.push(y);cur=y.id;save();$('mo').classList.remove('on');render()};
$('mr').onclick=()=>{const n=$('mn').value.trim();if(!n){toast('Enter a new name');return}yards.find(y=>y.id===cur).name=n;save();$('mo').classList.remove('on');render()};
function twice(b,t,fn){b.onclick=()=>{if(b.dataset.c!=='1'){b.dataset.c='1';b.textContent='Tap again to confirm';setTimeout(()=>{b.dataset.c='';b.textContent=t},3000);return}b.dataset.c='';b.textContent=t;fn()}}
twice($('mc'),'Delete ALL units in this yard',()=>{items=items.filter(i=>i.yard!==cur);save();$('mo').classList.remove('on');render();toast('All units deleted')});
twice($('my'),'Delete this yard',()=>{if(yards.length<2){toast('Keep at least one yard');return}items=items.filter(i=>i.yard!==cur);yards=yards.filter(y=>y.id!==cur);cur=yards[0].id;save();$('mo').classList.remove('on');render()});
load();render();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
