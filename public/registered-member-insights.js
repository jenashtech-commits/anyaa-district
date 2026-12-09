/* Admin-only member registration insights for Anyaa District. */
(function () {
  'use strict';
  const css = `
    .member-insights{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:14px 0 18px}
    .member-insight{background:#f5f8ff;border:1px solid #dce6f7;border-radius:13px;padding:14px}
    .member-insight strong{display:block;color:#123b82;font-size:25px;line-height:1.1}
    .member-insight span{display:block;color:#53627d;font-size:12px;margin-top:5px}
    .member-assembly-counts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:10px 0 18px}
    .member-assembly-count{display:flex;justify-content:space-between;align-items:center;gap:10px;background:#fff;border:1px solid #e2e8f2;border-radius:10px;padding:10px 12px;color:#243653;font-size:12px}
    .member-assembly-count b{color:#123b82;font-size:16px}
    .member-tools{display:grid;grid-template-columns:1fr 190px;gap:9px;margin:14px 0}
    .member-tools input,.member-tools select{width:100%;min-width:0;padding:11px 12px;border:1px solid #d7dfec;border-radius:10px;background:#fff;color:#243653;font:13px Mulish,Arial,sans-serif}
    .member-list{display:grid;gap:8px;max-height:48vh;overflow:auto}
    .member-row{display:grid;grid-template-columns:34px minmax(0,1fr) auto;align-items:center;gap:10px;padding:10px;border:1px solid #e5eaf2;border-radius:11px;background:#fff}
    .member-avatar{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:#e8efff;color:#123b82;font-weight:800}
    .member-row strong{display:block;color:#1c2e4c;font-size:13px}
    .member-row small{display:block;color:#65738b;font-size:11px;margin-top:3px}
    .member-row time{font-size:10px;color:#7c8799;white-space:nowrap}
    .member-empty{padding:20px;text-align:center;color:#65738b;background:#f7f9fc;border-radius:12px;font-size:13px}
    @media(max-width:560px){.member-assembly-counts{grid-template-columns:1fr}.member-tools{grid-template-columns:1fr}.member-row{grid-template-columns:34px minmax(0,1fr)}.member-row time{grid-column:2}}
  `;
  const style=document.createElement('style'); style.id='registered-member-insights-css'; style.textContent=css; document.head.appendChild(style);
  let records=[];
  const escapeHtml=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmtDate=v=>{if(!v)return 'Date unavailable';const d=new Date(v);return Number.isNaN(d.getTime())?'Date unavailable':d.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});};
  function draw(){
    const q=(document.getElementById('memberSearch')?.value||'').trim().toLowerCase();
    const asm=document.getElementById('memberAssemblyFilter')?.value||'';
    const filtered=records.filter(m=>(!asm||m.assembly===asm)&&(!q||String(m.name||'').toLowerCase().includes(q)||String(m.assembly||'').toLowerCase().includes(q)));
    const wrap=document.getElementById('registeredMemberRows'); if(!wrap)return;
    wrap.innerHTML=filtered.length?filtered.map(m=>'<div class="member-row"><span class="member-avatar">'+escapeHtml((m.name||'?').trim().charAt(0).toUpperCase())+'</span><div><strong>'+escapeHtml(m.name||'Name not provided')+'</strong><small>'+escapeHtml(m.assembly||'Assembly not selected')+'</small></div><time>'+escapeHtml(fmtDate(m.created_at))+'</time></div>').join(''):'<div class="member-empty">No registrations match this search.</div>';
    const count=document.getElementById('memberFilteredCount'); if(count)count.textContent=filtered.length+' member'+(filtered.length===1?'':'s')+' shown';
  }
  window.filterRegisteredMembers=draw;
  window.viewMembers=async function(){
    if(typeof requireAdmin!=='function'||!requireAdmin())return;
    let errorText='';
    try{
      if(typeof MODE!=='undefined'&&MODE==='supabase'){
        if(typeof sb==='undefined'||!sb) throw new Error('The secure member database is not available. Please sign in again.');
        const {data,error}=await sb.from('profiles').select('name,assembly,created_at').order('created_at',{ascending:false});
        if(error)throw error;
        records=(data||[]).map(x=>({name:x.name||'',assembly:x.assembly||'',created_at:x.created_at||''}));
      }else{
        records=((typeof members!=='undefined'&&members)||[]).map(x=>({name:x.name||'',assembly:x.asm||'',created_at:x.joined||''}));
      }
    }catch(e){errorText=e&&e.message?e.message:'Could not load member registrations.';records=[];}
    const counts=new Map();
    const assemblies=(typeof content!=='undefined'&&Array.isArray(content.assemblies)?content.assemblies:[]).map(a=>a.name).filter(Boolean);
    assemblies.forEach(a=>counts.set(a,0));
    records.forEach(m=>{const key=m.assembly||'Assembly not selected';counts.set(key,(counts.get(key)||0)+1);});
    const countHtml=Array.from(counts.entries()).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([name,n])=>'<div class="member-assembly-count"><span>'+escapeHtml(name)+'</span><b>'+n+'</b></div>').join('');
    const options=assemblies.map(a=>'<option value="'+escapeHtml(a)+'">'+escapeHtml(a)+'</option>').join('');
    const html='<div class="modal-head"><h3>Registered Members</h3><button class="x" onclick="closeModal()" aria-label="Close">✕</button></div><div class="modal-body">'+
      (errorText?'<div class="member-empty" role="alert">Unable to load registrations: '+escapeHtml(errorText)+'</div>':'')+
      '<div class="member-insights"><div class="member-insight"><strong>'+records.length+'</strong><span>Total registered members</span></div><div class="member-insight"><strong>'+counts.size+'</strong><span>Assemblies represented / listed</span></div></div>'+
      '<h4 style="color:#123b82;font-size:16px;margin:4px 0 8px">Registrations by Assembly</h4>'+
      '<div class="member-assembly-counts">'+(countHtml||'<div class="member-empty">No assembly profiles are configured.</div>')+'</div>'+
      '<h4 style="color:#123b82;font-size:16px;margin:4px 0 8px">Member Register</h4>'+
      '<div class="member-tools"><input id="memberSearch" type="search" placeholder="Search by member name or assembly" oninput="filterRegisteredMembers()"><select id="memberAssemblyFilter" onchange="filterRegisteredMembers()"><option value="">All assemblies</option>'+options+'</select></div>'+
      '<p id="memberFilteredCount" style="color:#65738b;font-size:11px;margin:0 0 9px">'+records.length+' members shown</p><div class="member-list" id="registeredMemberRows"></div>'+
      '<p style="font-size:10px;color:#8490a4;margin-top:12px">Registration details are visible to district administrators only. This register displays names, assemblies and registration dates; contact details are not displayed.</p></div>';
    if(typeof modal==='function')modal(html,true);
    draw();
  };
})();