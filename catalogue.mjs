export const CATEGORIES = ['All','Applied ML','Systems & IoT','Backend & QA','Data engineering','Optimization'];
const base='https://github.com/bsse23-060/';
const pages='https://bsse23-060.github.io/';
const isText=x=>typeof x==='string'&&x.trim().length>0&&x.length<=1400;
export function validateProjects(input) {
  if(!Array.isArray(input)||input.length===0||input.length>100) throw Error('Invalid project list');
  const ids=new Set();
  for(const p of input){
    if(!p||typeof p!=='object'||!(/^[a-z][a-z0-9-]+$/).test(p.slug)||ids.has(p.slug))throw Error('Invalid or duplicate slug');
    ids.add(p.slug);
    if(!CATEGORIES.slice(1).includes(p.category)||!['title','summary','scope','result','update','try'].every(k=>isText(p[k]))||!Array.isArray(p.tech)||p.tech.length<2||p.tech.length>12||!p.tech.every(isText))throw Error('Incomplete project');
    if(p.repo!==base+p.slug+'/'||p.demo!==pages+p.slug+'/'||p.thumbnail!=='./assets/'+p.slug+'.png'||!(/^[a-f0-9]{40}$/).test(p.revision))throw Error('Untrusted or invalid project link');
  }
  return input;
}
export function readEarlierFilter(href){return (new URL(href).searchParams.get('earlier')||'').slice(0,200);}
export function writeEarlierFilter(href,query){const u=new URL(href),q=query.trim().slice(0,200);if(q)u.searchParams.set('earlier',q);else u.searchParams.delete('earlier');return u;}
export function readFilters(href) {
  const u=new URL(href);
  const cat=u.searchParams.get('category');
  return {category:CATEGORIES.includes(cat)?cat:'All',query:(u.searchParams.get('q')||'').slice(0,200)};
}
// Search each word independently so reversed word order and punctuation work.
const normalized=value=>String(value).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function matchesQuery(parts,query) {
  const words=normalized(query).split(/\s+/).filter(Boolean);
  const haystack=normalized(parts.join(' '));
  return words.every(word=>haystack.includes(word));
}
export function filterProjects(projects,category,query) {
  return projects.filter(p=>(category==='All'||p.category===category)&&matchesQuery([p.title,p.slug,p.category,p.summary,p.result,p.scope,p.update,p.try,...p.tech],query));
}
