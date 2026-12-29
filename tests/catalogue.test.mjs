import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';const p=JSON.parse(fs.readFileSync(new URL('../projects.json',import.meta.url),'utf8'));
test('unique complete projects with local screenshots and canonical GitHub URLs',()=>{assert.ok(p.length>=7);assert.equal(new Set(p.map(x=>x.slug)).size,p.length);for(const x of p){assert.ok(/^[a-z][a-z0-9-]+$/.test(x.slug));assert.equal(x.repo,'https://github.com/bsse23-060/'+x.slug+'/');assert.equal(x.demo,'https://bsse23-060.github.io/'+x.slug+'/');assert.ok(x.title&&x.result&&x.scope&&x.tech.length>=2&&x.summary);assert.equal(x.thumbnail,'./assets/'+x.slug+'.png');assert.ok(fs.statSync(new URL('../'+x.thumbnail.replace('./',''),import.meta.url)).size>10000);}});
test('all card claims are qualified by scope',()=>{for(const x of p)assert.ok(x.scope.length>30);});

test('each project names a meaningful improvement and exact source revision',()=>{assert.equal(p.length,10);for(const x of p){assert.ok(x.update.length>35);assert.match(x.revision,/^[a-f0-9]{40}$/);}});

test('every card offers a concrete experiment',()=>{for(const x of p)assert.ok(x.try.length>40);});

import {validateProjects, readFilters, filterProjects, matchesQuery} from '../catalogue.mjs';
test('runtime catalogue validation rejects invalid, duplicate and unsafe records',()=>{
  assert.equal(validateProjects(p).length,10);
  for(const bad of [null,{},[],[p[0],p[0]],[{...p[0],repo:'javascript:alert(1)'}],[{...p[0],demo:'https://evil.test/'}],[{...p[0],thumbnail:'../../private.png'}],[{...p[0],tech:[1,2]}],[{...p[0],revision:'bad'}]])assert.throws(()=>validateProjects(bad));
});
test('untrusted URL filters fall back and bound query; case-insensitive search',()=>{
  assert.deepEqual(readFilters('https://example.test/?category=bogus&q='+'x'.repeat(250)),{category:'All',query:'x'.repeat(200)});
  assert.equal(filterProjects(p,'Applied ML','').length,4);
  assert.equal(filterProjects(p,'All',' QUEUELAB ')[0].slug,'queuelab');
  assert.equal(filterProjects(p,'Applied ML','queue').length,0);
});

test('deployment manifest includes all 20 unique owned repositories and canonical URLs',()=>{
  const listed=JSON.parse(fs.readFileSync(new URL('../deployments.json',import.meta.url),'utf8'));
  assert.equal(listed.length,20);assert.equal(new Set(listed.map(x=>x.name)).size,20);
  for(const x of listed){assert.match(x.name,/^[A-Za-z0-9_-]+$/);assert.ok(['main','gh-pages'].includes(x.branch));assert.equal(x.demo,'https://bsse23-060.github.io/'+x.name+'/');}
  const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
  for(const x of listed.filter(x=>!p.some(y=>y.slug===x.name)&&x.name!=='portfolio-lab'))assert.ok(html.includes('href="'+x.demo+'"'),x.name);
});

test('word search ignores order, accents and punctuation; categories searchable',()=>{assert.ok(matchesQuery(['Caf\u00e9 ordering system'],'ORDERING cafe'));assert.ok(matchesQuery(['data-flow'],'flow data'));assert.ok(!matchesQuery(['data-flow'],'queue flow'));assert.equal(filterProjects(p,'All','queue lab')[0].slug,'queuelab');assert.equal(filterProjects(p,'All','Applied ML').length,4);});

import {readEarlierFilter,writeEarlierFilter} from '../catalogue.mjs';
test('earlier search links round-trip without discarding featured filters',()=>{
 const href='https://example.test/?category=Applied+ML&q=digit#earlier';
 const u=writeEarlierFilter(href,'coffee ordering');
 assert.equal(readEarlierFilter(u),'coffee ordering');
 assert.deepEqual(readFilters(u),{category:'Applied ML',query:'digit'});
 assert.equal(u.hash,'#earlier');assert.equal(readEarlierFilter(writeEarlierFilter(u,'')),'');
 assert.equal(readEarlierFilter(writeEarlierFilter(href,'x'.repeat(500))).length,200);
});

test('earlier cards link exact tested source and separate Pages revisions',()=>{
 const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const cards=[...html.matchAll(/<article class="earlier-card">([\s\S]*?)<\/article>/g)];
 assert.equal(cards.length,9);
 for(const [,card] of cards){
  const repo=card.match(/href="https:\/\/github\.com\/bsse23-060\/([A-Za-z0-9_-]+)\/"/)[1];
  assert.ok(card.includes('https://bsse23-060.github.io/'+repo+'/'));
  assert.match(card,new RegExp('https://github.com/bsse23-060/'+repo+'/commit/[a-f0-9]{40}'));
  if(['Saram_Flyrank1','Movie-and-season-streaming-website','SQE-Assignment2'].includes(repo))assert.equal((card.match(/\/commit\//g)||[]).length,2);
 }
 assert.ok(html.includes('GitHub Pages hosts the offline study planner only.'));
 assert.ok(!html.includes('previously empty repository'));
});

test('earlier releases distinguish native fixes, deployed archives and unresolved full LMS hosting',()=>{
  const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const cards=[...html.matchAll(/<article class="earlier-card">([\s\S]*?)<\/article>/g)].map(x=>x[1]);
  const card=title=>cards.find(x=>x.includes('<h3>'+title+'</h3>'));
  assert.match(card('Smart Adaptive LMS'),/Browser demo source[\s\S]+Native auth fix/);
  assert.match(card('Smart Adaptive LMS'),/backend is not deployed/);
  assert.match(card('PopAura Discovery'),/Library of Congress[\s\S]+Metadata only; no streaming/);
  assert.match(card('HCI Gesture Lab'),/21-point[\s\S]+no camera/);
  assert.match(card('StudyEase'),/underlying intermittent connection-reset cause remains unconfirmed/);
  assert.match(card('StudyEase'),/0004cd7c96458fd983c23fe3457519b0f9553e53/);
  assert.match(card('StudyEase'),/Full LMS tested source/);
});
