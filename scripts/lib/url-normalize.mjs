import fs from 'node:fs';

export function normalizeUrl(raw){
  const s = String(raw||'').trim();
  if(!s) return '';
  try{
    const u = new URL(s);
    u.hash='';
    // drop common tracking params
    for(const k of [...u.searchParams.keys()]){
      if(/^utm_/i.test(k) || ['fbclid','gclid','igshid','mc_cid','mc_eid'].includes(k.toLowerCase())) u.searchParams.delete(k);
    }
    let host = u.hostname.toLowerCase().replace(/^www\./,'');
    let path = u.pathname.replace(/\/+/g,'/').replace(/\/$/,'');
    // normalize getonbrd: /jobs/<cat>/<slug> or /empleos/<cat>/<slug> or /jobs/<slug>
    if(host==='getonbrd.com'){
      const parts = path.split('/').filter(Boolean);
      // keep last segment (slug) as canonical path
      const slug = parts[parts.length-1] || '';
      if(slug) path = '/job/' + slug.toLowerCase();
    }
    // computrabajo/portaltrabajo keep full path lowercased
    return (u.protocol.toLowerCase()+'//'+host+path + (u.search?('?'+u.searchParams.toString()):'')).toLowerCase();
  }catch{
    return s.toLowerCase().replace(/\/$/,'');
  }
}

export function urlKeys(raw){
  const out = new Set();
  const n = normalizeUrl(raw);
  if(n) out.add(n);
  const s = String(raw||'').trim();
  if(s){
    try{
      const u=new URL(s);
      const host=u.hostname.toLowerCase().replace(/^www\./,'');
      const parts=u.pathname.split('/').filter(Boolean);
      const slug=(parts[parts.length-1]||'').toLowerCase();
      if(slug) out.add(host+'|slug|'+slug);
    }catch{}
  }
  return [...out];
}
