// Synthetic demonstration identifiers: no live telephone operator or card issuer.
export const demoPhone=n=>'7000000'+String(n).padStart(4,'0');
export const demoCard=(account,serial)=>'0000'+String(Number(String(account).replace(/\D/g,''))||999999).padStart(6,'0')+String(serial).padStart(6,'0');
export const formatCard=value=>String(value||'').replace(/(.{4})(?=.)/g,'$1 ');
export const formatPhone=value=>String(value||'').replace(/^(\d)(\d{3})(\d{3})(\d{2})(\d{2})$/,'+$1 ($2) $3-$4-$5');
export function normalizePhone(value){const raw=String(value).trim();if(!/^\+?[\d\s()\-]+$/.test(raw))return '';let n=raw.replace(/\D/g,'');if(n.length===10)n='7'+n;if(n.length===11&&n[0]==='8')n='7'+n.slice(1);return /^7\d{10}$/.test(n)?n:'';}
export function normalizeCard(value){const raw=String(value).trim();if(!/^[\d\s-]+$/.test(raw))return '';const n=raw.replace(/[\s-]/g,'');return /^\d{16}$/.test(n)?n:'';}
const first=['Азамат','Алихан','Мадина','Дана','Тимур','Әсел','Ерасыл','Аружан','Нұрлан','Динара'];
const last=['Сағындық','Омар','Бекен','Жұмабек','Төлеген','Серік','Аман','Қуаныш','Нұрбек','Әділ'];
const fixed=[['recipient_demo','Арман Әлиев',250000],['daulet','Дәулет Мұратов',500000],['aigul','Айгүл Сәрсенова',180000],['erlan','Ерлан Қасымов',75000]];
export const DEMO_PEOPLE=Array.from({length:100},(_,i)=>{const n=i+2,id=fixed[i]?.[0]||'client_'+String(n).padStart(3,'0');return {id,username:id,name:fixed[i]?.[1]||first[(i-4)%10]+' '+last[Math.floor((i-4)/10)],number:'QG'+String(n).padStart(6,'0'),phone:demoPhone(n),balance:fixed[i]?.[2]||150000+(i*17000),cardNumber:demoCard(n,1)};});
