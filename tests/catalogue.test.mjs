import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';const p=JSON.parse(fs.readFileSync(new URL('../projects.json',import.meta.url),'utf8'));
test('unique complete projects with local screenshots and canonical GitHub URLs',()=>{assert.ok(p.length>=7);assert.equal(new Set(p.map(x=>x.slug)).size,p.length);for(const x of p){assert.ok(/^[a-z][a-z0-9-]+$/.test(x.slug));assert.equal(x.repo,'https://github.com/bsse23-060/'+x.slug+'/');assert.equal(x.demo,'https://bsse23-060.github.io/'+x.slug+'/');assert.ok(x.title&&x.result&&x.scope&&x.tech.length>=2&&x.summary);assert.equal(x.thumbnail,'./assets/'+x.slug+'.png');assert.ok(fs.statSync(new URL('../'+x.thumbnail.replace('./',''),import.meta.url)).size>10000);}});
test('all card claims are qualified by scope',()=>{for(const x of p)assert.ok(x.scope.length>30);});

test('each project names a meaningful improvement and exact source revision',()=>{assert.equal(p.length,10);for(const x of p){assert.ok(x.update.length>35);assert.match(x.revision,/^[a-f0-9]{40}$/);}});

test('every card offers a concrete experiment',()=>{for(const x of p)assert.ok(x.try.length>40);});
