import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {dishes} from '../lib/catalog.ts';
import {photoSources,photoPath,photoAttribution} from '../lib/photo-index.ts';
test('all photographed dishes have a source and all three compressed WebP sizes',()=>{
 const assets=new Map();
 for(const file of readdirSync(new URL('../assets/food-photos/',import.meta.url)).filter(f=>/^pack-.*\.json$/.test(f))){
  const pack=JSON.parse(readFileSync(new URL('../assets/food-photos/'+file,import.meta.url),'utf8'));
  for(const [name,data] of Object.entries(pack)){assert.ok(!assets.has(name),name);assets.set(name,Buffer.from(data,'base64'))}
 }
 for(const dish of dishes){
  if(dish.photoPending){assert.ok(!photoSources[dish.id], 'clear the pending flag once the photo is added: '+dish.id);continue;}
  assert.ok(photoSources[dish.id],dish.id);
  for(const size of [192,320,640]){
   const path=photoPath(dish.id,size).split('/').pop(),bytes=assets.get(path);
   assert.ok(bytes?.length,path);
   assert.equal(bytes.toString('ascii',0,4),'RIFF');
   assert.equal(bytes.toString('ascii',8,12),'WEBP');
  }
 }
 assert.equal(assets.size,dishes.filter(d=>!d.photoPending).length*3);
});


test('all 35 expansion dishes have attributed photo assets',()=>{
 const attributions=Object.values(photoAttribution);
 assert.equal(attributions.length,35);
 assert.equal(dishes.filter(d=>d.photoPending).length,0);
 for(const c of attributions){
  assert.ok(c.creator&&c.license&&c.note);
  for(const source of [c,...(c.extraCredits||[])])assert.equal(new URL(source.source).protocol,'https:');
 }
 assert.equal(attributions.filter(c=>c.extraCredits?.length===1).length,4);
});
