import fs from 'node:fs';
import {DEMO_PEOPLE} from '../dist/people.js';
const dir=new URL('../data/',import.meta.url);fs.mkdirSync(dir,{recursive:true});
const data=DEMO_PEOPLE.map(p=>({id:p.id,name:p.name,phone:p.phone,card_number:p.cardNumber,username:p.username,synthetic:true}));
fs.writeFileSync(new URL('demo-clients.json',dir),JSON.stringify(data,null,2));
const rows=[['name','phone','card_number','username'],...data.map(p=>[p.name,p.phone,p.card_number,p.username])];
fs.writeFileSync(new URL('demo-clients.csv',dir),'\uFEFF'+rows.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n'));
console.log('100 synthetic recipients exported to JSON and CSV.');
