// Generates netlify/functions/guides.json from js/data.js so the server and the app use the same verified guides.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
const src=fs.readFileSync(path.join(root,'js/data.js'),'utf8');
const ctx={}; vm.createContext(ctx);
vm.runInContext(src+';this.GUIDES=GUIDES;this.RF={self:RF_SELF,ice:RF_ICE,haz:RF_HAZ,med:RF_MED};',ctx);
const out={}; for(const g of ctx.GUIDES){out[g.id]={title:g.title,summary:g.summary,signs:g.signs,call:g.call,do:g.do,dont:g.dont,extra:g.extra||''}}
fs.mkdirSync(path.join(root,'netlify/functions'),{recursive:true});
fs.writeFileSync(path.join(root,'netlify/functions/guides.json'),JSON.stringify(out,null,1));
const rf={};for(const [k,v] of Object.entries(ctx.RF))rf[k]={source:v.source,flags:v.flags};
fs.writeFileSync(path.join(root,'netlify/functions/redflags.json'),JSON.stringify(rf,null,1));
console.log('wrote',Object.keys(out).length,'guides');
