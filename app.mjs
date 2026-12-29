import {CATEGORIES as cats, validateProjects, readFilters, filterProjects, matchesQuery, readEarlierFilter, writeEarlierFilter} from './catalogue.mjs';
const $=id=>document.getElementById(id);const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};let projects=[],category='All',state='loading';
function card(p,i){const a=make('article',undefined,'project'),head=make('div',undefined,'cardhead'),tag=make('span',p.category,'tag'),num=make('span',('0'+(i+1)).slice(-2),'num');head.append(tag,num);const fig=make('figure',undefined,'thumbnail'),img=make('img');img.src=p.thumbnail;img.alt=p.title+' interface screenshot';img.loading='lazy';fig.append(img);const body=make('div',undefined,'cardbody');body.append(make('h3',p.title),make('p',p.summary));const tech=make('ul',undefined,'tech');p.tech.forEach(t=>tech.append(make('li',t)));body.append(tech);const task=make('div',undefined,'try');task.append(make('strong','Try this'),make('p',p.try));body.append(task);const result=make('div',undefined,'result');result.append(make('strong',p.result),make('span',p.scope));body.append(result);const update=make('div',undefined,'project-update'),caption=make('strong','Verified improvement'),text=make('p',p.update),revision=make('a','View tested revision');revision.href=p.repo+'commit/'+p.revision;revision.setAttribute('aria-label','View '+p.title+' tested revision');update.append(caption,text,revision);body.append(update);const links=make('div',undefined,'cardlinks'),demo=make('a','Open live demo ↗','primary'),repo=make('a','Source & methods ↗');demo.href=p.demo;repo.href=p.repo;demo.setAttribute('aria-label','Open '+p.title+' live demo');repo.setAttribute('aria-label','Read '+p.title+' source and methods');links.append(demo,repo);body.append(links);a.append(head,fig,body);return a;}
const initial=readFilters(location.href);category=initial.category;$('search').value=initial.query;
function render(){if(state!=='ready')return;const q=$('search').value.trim();const visible=filterProjects(projects,category,q);$('grid').replaceChildren(...visible.map((p)=>card(p,projects.indexOf(p))));$('shown').textContent=visible.length+' of '+projects.length+' projects';$('empty').hidden=visible.length!==0;for(const b of $('filters').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.textContent===category));const next=new URL(location.href);if(category==='All')next.searchParams.delete('category');else next.searchParams.set('category',category);if(q)next.searchParams.set('q',$('search').value.trim());else next.searchParams.delete('q');history.replaceState(null,'',next);}
const paths=[['01','Can a model be trusted?','Classification, forecasting and monitoring.','Applied ML'],['02','What happens when systems fail?','Routing and sensor failure experiments.','Systems & IoT'],['03','How do we prevent regressions?','API compatibility and durable queue behavior.','Backend & QA']];
for(const [number,title,desc,cat] of paths){const b=make('button',undefined,'path');b.type='button';b.disabled=true;b.append(make('span',number,'path-num'),make('strong',title),make('span',desc,'path-desc'),make('span','Explore '+cat+' \u2192','path-go'));b.addEventListener('click',()=>{category=cat;$('search').value='';render();$('projects').focus({preventScroll:true});$('projects').scrollIntoView({block:'start'});});$('paths').append(b);}
for(const cat of cats){const button=make('button',cat);button.type='button';button.disabled=true;button.addEventListener('click',()=>{category=cat;render()});button.setAttribute('aria-pressed',String(cat===category));$('filters').append(button);}
$('search').addEventListener('input',render);$('reset').addEventListener('click',()=>{category='All';$('search').value='';render();$('search').focus();});
function setControls(active){
  $('search').disabled=!active;
  for(const button of document.querySelectorAll('#filters button,#paths button'))button.disabled=!active;
}
async function loadProjects(){
  state='loading';setControls(false);$('grid').setAttribute('aria-busy','true');$('load-error').hidden=true;$('empty').hidden=true;$('shown').textContent='Loading catalogue.';
  try{
    const res=await fetch('./projects.json',{cache:'no-cache'});
    if(!res.ok)throw Error('Catalogue unavailable');
    projects=validateProjects(await res.json());state='ready';$('count').textContent=projects.length;setControls(true);render();
  }catch{
    state='error';$('shown').textContent='Catalogue could not be loaded.';$('load-error').hidden=false;setControls(false);
  }finally{$('grid').setAttribute('aria-busy','false');}
}
$('retry').addEventListener('click',async()=>{await loadProjects();if(state==='ready')$('search').focus();else $('retry').focus();});
// The earlier projects stay available even if featured JSON fails or JS is disabled.
const earlierCards=[...document.querySelectorAll('.earlier-card')];
const earlierSearch=$('earlier-search');
earlierSearch.value=readEarlierFilter(location.href);
function renderEarlier(){
  const q=earlierSearch.value.trim();let visible=0;
  history.replaceState(null,'',writeEarlierFilter(location.href,q));
  for(const card of earlierCards){
    card.hidden=!matchesQuery([card.querySelector('h3').textContent,card.querySelector('p').textContent,card.querySelector('.label').textContent,...[...card.querySelectorAll('a')].map(a=>a.getAttribute('href'))],q);
    if(!card.hidden)visible++;
  }
  $('earlier-shown').textContent=visible+' of '+earlierCards.length+' earlier projects';
  $('earlier-empty').hidden=visible!==0;$('earlier-reset').hidden=!q;
}
earlierSearch.addEventListener('input',renderEarlier);
$('earlier-reset').addEventListener('click',()=>{earlierSearch.value='';renderEarlier();earlierSearch.focus();});
$('earlier-controls').hidden=false;renderEarlier();
loadProjects();
