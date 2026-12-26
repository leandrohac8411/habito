import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {bibleApi} from '../public/bible-data.js';
import {diffState,mergePatch,applyDocs,importGuest} from '../public/sync-model.js';
globalThis.fetch=async path=>{try{return {ok:true,json:async()=>JSON.parse(await readFile(new URL('../public'+path,import.meta.url),'utf8'))}}catch{return {ok:false}}};
test('five full translations, book counts and sequential positions',async()=>{
 const {translations}=await bibleApi('translations');assert.equal(translations.length,5);
 let count=0;
 for(const t of translations){const {books}=await bibleApi('books',{edition:t.code});let rows=0,last=0;for(const b of books){const a=JSON.parse(await readFile(new URL('../public/bible/v1/'+t.code+'/'+b.code+'.json',import.meta.url)));assert.equal(a.length,b.rows);for(const v of a){assert.ok(v.position>last);last=v.position}rows+=a.length}assert.equal(rows,t.rows);count+=rows;
 const p=await bibleApi('feed',{edition:t.code,limit:60}),q=await bibleApi('feed',{edition:t.code,after:p.cursor,limit:60});assert.equal(p.verses.length,60);assert.ok(q.verses[0].position>p.cursor);}
 assert.equal(count,162469);
});
test('chapter, reference and keyword search',async()=>{const c=await bibleApi('chapter',{edition:'BL',book:'GEN',chapter:1});assert.equal(c.verses.length,31);const s=await bibleApi('search',{edition:'BL',q:'Gênesis 1:3'});assert.equal(s.verses[0].verse_start,3);const w=await bibleApi('search',{edition:'BL',q:'amor',limit:3});assert.equal(w.verses.length,3)});
test('sync delta, concurrent different verses, deletion and guest import',()=>{const d={edition:'BL',resume:{},read:{},annotations:{}},a=structuredClone(d),b=structuredClone(d),k='BL:GEN:1:1',k2='BL:GEN:1:2';a.read.BL={[k]:{position:1}};a.annotations[k]={note:'teste'};b.read.BL={[k2]:{position:2}};const p=mergePatch(diffState(d,a),diffState(d,b));const m=applyDocs(d,p);assert.deepEqual(m.read.BL,{[k]:{position:1},[k2]:{position:2}});assert.equal(m.annotations[k].note,'teste');const removed=structuredClone(m);delete removed.annotations[k];delete removed.read.BL[k];assert.deepEqual(applyDocs(d,mergePatch(p,diffState(m,removed))),removed);assert.deepEqual(importGuest(b,a).read.BL,m.read.BL)});
