(function(){
'use strict';
var css=document.createElement('style');
css.textContent=[
'.lm-wrap{display:grid;gap:28px}',
'.lm-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 14px}',
'.lm-heading h3{font:700 23px Mulish,Arial,sans-serif;color:#17245b}',
'.lm-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}',
'.lm-card{background:#fff;border:1px solid #e8ebf2;border-radius:17px;overflow:hidden;box-shadow:0 10px 28px rgba(24,39,88,.07)}',
'.lm-card .lm-photo{height:155px;background:linear-gradient(135deg,#17245b,#334b9a);background-size:cover;background-position:center;display:grid;place-items:center;color:#fff;font-size:42px}',
'.lm-card .lm-body{padding:17px}.lm-card h4{font:800 16px Mulish,Arial,sans-serif;color:#1c2b65;margin:0 0 4px}',
'.lm-card .lm-role{color:#d92c36;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.7px}',
'.lm-card p{font-size:13px;color:#65708a;line-height:1.6;margin:8px 0}',
'.lm-card a{display:inline-block;color:#263b82;font-weight:800;font-size:12px;margin-top:5px}',
'.lm-empty{padding:22px;border:1px dashed #cbd2e2;border-radius:14px;color:#69748f;background:#fff;text-align:center}',
'.lm-admin-row{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #edf0f5}',
'.lm-admin-row span{flex:1;color:#26345f;font-weight:700;font-size:13px}',
'.lm-admin-row button{border:0;border-radius:8px;padding:8px 10px;background:#eaf0ff;color:#253a7c;font-weight:700;cursor:pointer}',
'.lm-admin-row button:last-child{background:#fff0ef;color:#a53232}',
'@media(max-width:560px){.lm-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.lm-card .lm-photo{height:120px}.lm-card .lm-body{padding:12px}}'
].join('');
document.head.appendChild(css);
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function records(){try{return Array.isArray(content.executives)?content.executives:[]}catch(e){return []}}
function ministries(){try{content.ministries=Array.isArray(content.ministries)?content.ministries:[];return content.ministries}catch(e){return []}}
function admin(){try{return !!(session&&session.type==='admin'&&typeof requireAdmin==='function')}catch(e){return false}}
function safeUrl(v){try{var u=new URL(v);return /^https?:$/.test(u.protocol)?u.href:''}catch(e){return ''}}
function card(item,kind){
 var image=safeUrl(item.img||item.image), phone=String(item.phone||'').replace(/[^\d+]/g,'');
 return '<article class="lm-card"><div class="lm-photo" '+(image?'style="background-image:url('+JSON.stringify(image)+')"':'')+'>'+(image?'':'✦')+'</div><div class="lm-body"><span class="lm-role">'+esc(kind==='ministry'?(item.category||'Ministry'): (item.role||'District Leadership'))+'</span><h4>'+esc(item.name||item.title||'')+'</h4>'+(kind==='ministry'&&item.leader?'<p><b>Leader:</b> '+esc(item.leader)+(item.leaderRole?' · '+esc(item.leaderRole):'')+'</p>':'')+(item.description?'<p>'+esc(item.description)+'</p>':'')+(kind!=='ministry'&&item.role?'<p>'+esc(item.role)+'</p>':'')+(phone?'<a href="tel:'+esc(phone)+'">☎ '+esc(item.phone)+'</a>':'')+'</div></article>';
}
function render(){
 var root=document.getElementById('leadershipDirectory');if(!root)return;
 var execs=records().filter(function(e){return e.name&&!/^\[add name\]$/i.test(e.name.trim())});
 var ms=ministries().filter(function(m){return m.name||m.title});
 root.innerHTML='<div class="lm-wrap"><div><div class="lm-heading"><h3>District Leadership</h3></div>'+(execs.length?'<div class="lm-grid">'+execs.map(function(e){return card(e,'leader')}).join('')+'</div>':'<div class="lm-empty">Leadership profiles will be published here.</div>')+'</div><div><div class="lm-heading"><h3>Our Ministries</h3>'+(admin()?'<button class="btn btn-blue btn-sm" type="button" onclick="manageMinistries()">Manage</button>':'')+'</div>'+(ms.length?'<div class="lm-grid">'+ms.map(function(m){return card(m,'ministry')}).join('')+'</div>':'<div class="lm-empty">Ministry information will be added soon.</div>')+'</div></div>';
 var manage=document.getElementById('ministriesAdmin');if(manage)manage.style.display=admin()?'block':'none';
}
window.manageMinistries=function(){
 if(!requireAdmin())return;
 var rows=ministries().map(function(m,i){return '<div class="lm-admin-row"><span>'+esc(m.name||m.title)+' · '+esc(m.category||'Ministry')+'</span><button onclick="editMinistry('+i+')">Edit</button><button onclick="deleteMinistry('+i+')">Delete</button></div>'}).join('');
 modal('<div class="modal-head"><h3>Manage Ministries</h3><button class="x" onclick="closeModal()">✕</button></div><div class="modal-body">'+(rows||'<p>No ministry profiles have been added yet.</p>')+'<button class="btn btn-gold full-btn" onclick="editMinistry(-1)">＋ Add Ministry</button><p class="hint">Leadership profiles are managed separately under Manage leadership.</p></div>',true);
};
window.editMinistry=function(i){
 if(!requireAdmin())return;
 var m=i<0?{category:'Youth Ministry',name:'',leader:'',leaderRole:'Ministry Leader',phone:'',description:'',image:''}:ministries()[i]||{};
 var cats=['Youth Ministry','Women’s Ministry','Men’s Ministry','Children’s Ministry','Evangelism Ministry','Music Ministry','Other'];
 var options=cats.map(function(c){return '<option '+(m.category===c?'selected':'')+'>'+esc(c)+'</option>'}).join('');
 modal('<div class="modal-head"><h3>'+(i<0?'Add':'Edit')+' Ministry</h3><button class="x" onclick="manageMinistries()">✕</button></div><div class="modal-body">'+
 '<div class="field"><label>Ministry category</label><select id="lm_category">'+options+'</select></div>'+
 '<div class="field"><label>Ministry / group name</label><input id="lm_name" value="'+esc(m.name||m.title||'')+'" placeholder="e.g. Youth Ministry"></div>'+
 '<div class="field"><label>Leader’s full name</label><input id="lm_leader" value="'+esc(m.leader||'')+'"></div>'+
 '<div class="field"><label>Leader’s position</label><input id="lm_leaderRole" value="'+esc(m.leaderRole||'Ministry Leader')+'"></div>'+
 '<div class="field"><label>Contact phone (optional)</label><input id="lm_phone" value="'+esc(m.phone||'')+'"></div>'+
 '<div class="field"><label>About this ministry</label><textarea id="lm_description">'+esc(m.description||'')+'</textarea></div>'+
 '<div class="field"><label>Photo URL (optional)</label><input id="lm_image" value="'+esc(m.image||m.img||'')+'"><input id="lm_imagefile" type="file" accept="image/*" style="margin-top:8px" onchange="uploadImageField(\\'lm_imagefile\\',\\'lm_image\\',\\'lm_imageinfo\\',\\'ministries\\')"><div class="hint" id="lm_imageinfo"></div></div>'+
 '<button class="btn btn-blue full-btn" onclick="saveMinistry('+i+')">Save Ministry</button></div>',true);
};
window.saveMinistry=async function(i){
 if(!requireAdmin())return;
 var name=document.getElementById('lm_name').value.trim();if(!name){alert('Enter the ministry name.');return}
 var obj={category:document.getElementById('lm_category').value,name:name,leader:document.getElementById('lm_leader').value.trim(),leaderRole:document.getElementById('lm_leaderRole').value.trim(),phone:document.getElementById('lm_phone').value.trim(),description:document.getElementById('lm_description').value.trim(),image:document.getElementById('lm_image').value.trim()};
 var list=ministries();if(i<0)list.push(obj);else list[i]=Object.assign({},list[i],obj);
 await save();render();manageMinistries();
};
window.deleteMinistry=async function(i){
 if(!requireAdmin())return;if(!confirm('Delete this ministry profile?'))return;
 ministries().splice(i,1);await save();render();manageMinistries();
};
function boot(){render();var bar=document.getElementById('adminBar');if(bar&&window.MutationObserver)new MutationObserver(render).observe(bar,{attributes:true,attributeFilter:['class']});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(boot,650)});else setTimeout(boot,650);
window.addEventListener('load',function(){setTimeout(render,900)});
})();
