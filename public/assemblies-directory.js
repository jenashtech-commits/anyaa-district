(function(){
'use strict';
var style=document.createElement('style');
style.textContent='.asm-tools{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 20px}.asm-tools input,.asm-tools select{padding:12px;border:1px solid #dce2ee;border-radius:11px;background:#fff;color:#182452}.asm-tools input{flex:1;min-width:220px}.asm-tools button{padding:12px 15px;border:0;border-radius:10px;background:#f2c64b;color:#182452;font-weight:800;cursor:pointer}.asm-directory{display:grid;grid-template-columns:repeat(auto-fit,minmax(245px,1fr));gap:18px}.asm-card{overflow:hidden;background:#fff;border:1px solid #e7eaf1;border-radius:17px;box-shadow:0 10px 28px #17234b12}.asm-photo{height:165px;background:linear-gradient(135deg,#17275e,#5266a5);background-size:cover;background-position:center;display:grid;place-items:center;color:#f4cf63;font-size:40px}.asm-card-body{padding:17px}.asm-card h3{margin:5px 0 12px;color:#1c2b65;font-size:21px}.asm-card p{margin:7px 0;color:#56617a;font-size:13px;line-height:1.5}.asm-card button,.asm-card a{display:inline-block;margin:7px 6px 0 0;padding:9px 12px;border:0;border-radius:9px;background:#202e72;color:white;text-decoration:none;font-size:12px;font-weight:800;cursor:pointer}.asm-empty{padding:25px;text-align:center;background:#f7f8fc;border:1px dashed #cbd2e2;border-radius:14px;color:#65708a}.asm-form-row{margin:10px 0}.asm-form-row label{display:block;font-size:12px;font-weight:700;margin-bottom:5px}.asm-form-row input,.asm-form-row textarea{width:100%;padding:10px;border:1px solid #dce2ee;border-radius:9px}.asm-manage-row{display:flex;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid #edf0f5}.asm-manage-row span{flex:1;font-weight:700;color:#26345f}.asm-manage-row button{border:0;border-radius:8px;padding:8px;background:#eaf0ff;color:#253a7c;font-weight:700}.asm-manage-row button:last-child{background:#fff0ef;color:#a53232}@media(max-width:600px){.asm-tools input,.asm-tools select{width:100%}}';
document.head.appendChild(style);
var search='',filter='all';
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function data(){try{return content&&content.assemblies?content.assemblies:[]}catch(e){return []}}
function admin(){try{return session&&session.type==='admin'&&typeof requireAdmin==='function'}catch(e){return false}}
function url(v){try{var u=new URL(v);return /^https?:$/.test(u.protocol)?u.href:''}catch(e){return ''}}
function render(){
 var section=document.getElementById('assemblies'),grid=document.getElementById('asmGrid');if(!section||!grid)return;
 var tools=document.getElementById('asmDirectoryTools');
 if(!tools){tools=document.createElement('div');tools.id='asmDirectoryTools';tools.className='asm-tools';tools.innerHTML='<input id="asmSearch" type="search" placeholder="Search assembly, leader or location"><select id="asmFilter"><option value="all">All assemblies</option><option value="seat">District seat</option></select><button id="asmManage" type="button">Manage assemblies</button>';grid.parentNode.insertBefore(tools,grid)}
 document.getElementById('asmManage').style.display=admin()?'inline-block':'none';
 var results=data().map(function(a,i){return {a:a,i:i}}).filter(function(x){var a=x.a,t=[a.name,a.pe,a.location,a.address].join(' ').toLowerCase();return (!search||t.indexOf(search.toLowerCase())>=0)&&(filter==='all'||/district seat/i.test(a.tag||''))});
 var target=document.getElementById('asmDirectoryResults');if(!target){target=document.createElement('div');target.id='asmDirectoryResults';grid.parentNode.insertBefore(target,grid)}
 target.innerHTML=results.length?'<div class="asm-directory">'+results.map(function(x){var a=x.a,img=url(a.image||a.photo),phone=String(a.phone||'').replace(/[^\d+]/g,'');return '<article class="asm-card"><div class="asm-photo" '+(img?'style="background-image:url('+JSON.stringify(img)+')"':'')+'>'+(img?'':'⛪')+'</div><div class="asm-card-body"><small>'+esc(a.tag||'Local Assembly')+' · Est. '+esc(a.est||'—')+'</small><h3>'+esc(a.name)+'</h3><p><b>Presiding Elder:</b> '+esc(a.pe||'Not listed')+'</p>'+(a.location?'<p>⌖ '+esc(a.location)+'</p>':'')+'<p>◷ '+esc(a.serviceTimes||'Sunday Worship · 9:00 AM')+'</p>'+(a.status?'<p>'+esc(a.status)+'</p>':'')+'<button onclick="viewAssemblyProfile('+x.i+')">View profile</button>'+(phone?'<a href="tel:'+esc(phone)+'">Call</a>':'')+(url(a.mapLink)?'<a href="'+esc(url(a.mapLink))+'" target="_blank" rel="noopener">Directions</a>':'')+'</div></article>'}).join('')+'</div>':'<div class="asm-empty">No assemblies match your search.</div>';
 grid.style.display='none';
 var input=document.getElementById('asmSearch'),select=document.getElementById('asmFilter'),manage=document.getElementById('asmManage');
 if(!input.dataset.bound){input.dataset.bound='1';input.addEventListener('input',function(){search=input.value;render()})}
 if(!select.dataset.bound){select.dataset.bound='1';select.addEventListener('change',function(){filter=select.value;render()})}
 if(!manage.dataset.bound){manage.dataset.bound='1';manage.addEventListener('click',window.manageAssemblies)}
}
window.viewAssemblyProfile=function(i){
 var a=data()[i];if(!a)return;
 var map=url(a.mapLink),phone=String(a.phone||'').replace(/[^\d+]/g,'');
 modal('<div class="modal-head"><h3>'+esc(a.name)+' Assembly</h3><button class="x" onclick="closeModal()">✕</button></div><div class="modal-body"><h3>Assembly profile</h3><p><b>Established:</b> '+esc(a.est||'—')+'</p><p><b>Presiding Elder:</b> '+esc(a.pe||'—')+'</p><p><b>Location:</b> '+esc(a.location||a.address||'Not yet provided')+'</p><p><b>Service times:</b> '+esc(a.serviceTimes||'Sunday Worship · 9:00 AM')+'</p><p><b>Building status:</b> '+esc(a.status||'—')+'</p><p><b>Membership:</b> '+(Number(a.adults)||0)+' adults · '+(Number(a.children)||0)+' children · '+(Number(a.presbyters)||0)+' presbyters</p><p>'+esc(a.hist||'Assembly history will be added soon.')+'</p>'+(phone?'<a class="btn btn-blue" href="tel:'+esc(phone)+'">Call</a>':'')+(map?' <a class="btn btn-gold" href="'+esc(map)+'" target="_blank" rel="noopener">Get directions</a>':'')+'</div>',true);
};
window.manageAssemblies=function(){
 if(!requireAdmin())return;
 modal('<div class="modal-head"><h3>Manage Assemblies ('+data().length+')</h3><button class="x" onclick="closeModal()">✕</button></div><div class="modal-body"><div>'+data().map(function(a,i){return '<div class="asm-manage-row"><span>'+esc(a.name)+'</span><button onclick="editDirectoryAssembly('+i+')">Edit</button><button onclick="deleteDirectoryAssembly('+i+')">Delete</button></div>'}).join('')+'</div><button class="btn btn-gold full-btn" onclick="editDirectoryAssembly(-1)">＋ Add assembly</button></div>',true);
};
window.editDirectoryAssembly=function(i){
 if(!requireAdmin())return;
 var a=i<0?{}:data()[i]||{};
 function f(k,label){return '<div class="asm-form-row"><label>'+label+'</label><input id="asm_'+k+'" value="'+esc(a[k]||'')+'"></div>'}
 modal('<div class="modal-head"><h3>'+(i<0?'Add':'Edit')+' Assembly</h3><button class="x" onclick="manageAssemblies()">✕</button></div><div class="modal-body">'+f('name','Assembly name')+f('tag','Category / label')+f('est','Established')+f('pe','Presiding Elder')+f('phone','Phone')+f('email','Email')+f('location','Locality / area')+f('address','Full address / landmark')+f('serviceTimes','Service days and times')+f('status','Building status')+f('mapLink','Google Maps link')+f('facebook','Facebook link')+f('image','Assembly photo URL')+'<div class="asm-form-row"><label>Upload assembly photo</label><input id="asm_imagefile" type="file" accept="image/*" onchange="uploadImageField(&quot;asm_imagefile&quot;,&quot;asm_image&quot;,&quot;asm_imageinfo&quot;,&quot;assemblies&quot;)"><small id="asm_imageinfo"></small></div><div class="asm-form-row"><label>Adults</label><input id="asm_adults" type="number" min="0" value="'+(Number(a.adults)||0)+'"></div><div class="asm-form-row"><label>Children</label><input id="asm_children" type="number" min="0" value="'+(Number(a.children)||0)+'"></div><div class="asm-form-row"><label>Presbyters</label><input id="asm_presbyters" type="number" min="0" value="'+(Number(a.presbyters)||0)+'"></div><div class="asm-form-row"><label>History / profile</label><textarea id="asm_hist" rows="4">'+esc(a.hist||'')+'</textarea></div><button class="btn btn-blue full-btn" onclick="saveDirectoryAssembly('+i+')">Save assembly profile</button></div>');
};
window.saveDirectoryAssembly=async function(i){
 if(!requireAdmin())return;
 var get=function(k){var e=document.getElementById('asm_'+k);return e?e.value.trim():''},name=get('name');if(!name){alert('Enter the assembly name.');return}
 var obj={name:name,tag:get('tag')||'Assembly',est:get('est'),pe:get('pe'),phone:get('phone'),email:get('email'),location:get('location'),address:get('address'),serviceTimes:get('serviceTimes'),status:get('status'),mapLink:get('mapLink'),facebook:get('facebook'),image:get('image'),adults:Number(get('adults'))||0,children:Number(get('children'))||0,presbyters:Number(get('presbyters'))||0,hist:get('hist')};
 if(i<0)content.assemblies.push(obj);else content.assemblies[i]=Object.assign({},content.assemblies[i],obj);
 await save();if(typeof renderAll==='function')renderAll();render();manageAssemblies();
};
window.deleteDirectoryAssembly=async function(i){
 if(!requireAdmin())return;if(!confirm('Delete this assembly from the public directory?'))return;
 content.assemblies.splice(i,1);await save();if(typeof renderAll==='function')renderAll();render();manageAssemblies();
};
function boot(){var section=document.getElementById('assemblies');if(!section)return;var p=section.querySelector('.sec-head p');if(p)p.textContent='Explore our local assemblies, meet their leaders, find service times and contact each assembly.';render();var bar=document.getElementById('adminBar');if(bar&&window.MutationObserver)new MutationObserver(render).observe(bar,{attributes:true,attributeFilter:['class']})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(boot,500)});else setTimeout(boot,500);
})();