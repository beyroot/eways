export const zones2=[
{id:'yard',n:'حیاط',short:'حیاط',a:'1.001a',b:'1.243i',x:0,y:275,w:175,d:93,h:0,c:'#b88a44'},
{id:'ground',n:'همکف',short:'همکف',x:0,y:0,w:360,d:235,h:0,c:'#bd794b',note:'پشتیبانی تحویل ستاد، چک کدینگ و چک‌اوت'},
{id:'lower',n:'زیرزمین پایین',short:'پایین',a:'2.001a',b:'2.201i',x:0,y:0,w:110,d:235,h:-128,c:'#507ba4',note:'سه پله پایین‌تر از QC'},
{id:'upper',n:'زیرزمین بالا',short:'بالا',a:'3.001a',b:'3.178i',x:247,y:0,w:113,d:235,h:-79,c:'#507ba4',note:'سه پله بالاتر از QC'},
{id:'qc',n:'زیرزمین تراز میانی / QC',short:'QC',a:'4.001a',b:'4.202i',x:121,y:0,w:115,d:235,h:-103,c:'#319289',note:'مرجع تراز سه بخش زیرزمین'},
{id:'f1a',n:'طبقهٔ اول / بخش ۱',short:'۱·۱',a:'5.001',b:'5.075',x:0,y:0,w:174,d:112,h:106,c:'#657eac'},
{id:'f1b',n:'طبقهٔ اول / بخش ۲',short:'۱·۲',a:'5.180',b:'5.222',x:185,y:0,w:175,d:112,h:106,c:'#657eac'},
{id:'f1c',n:'طبقهٔ اول / بخش ۳',short:'۱·۳',a:'5.222',b:'5.279',x:0,y:123,w:174,d:112,h:106,c:'#657eac'},
{id:'f1d',n:'طبقهٔ اول / بخش ۴',short:'۱·۴',a:'6.001',b:'6.199',x:185,y:123,w:175,d:112,h:106,c:'#657eac'},
{id:'f2a',n:'طبقهٔ دوم / بخش ۱',short:'۲·۱',a:'7.001',b:'7.133',x:0,y:0,w:174,d:235,h:211,c:'#518c72'},
{id:'f2b',n:'طبقهٔ دوم / بخش ۲',short:'۲·۲',a:'8.001',b:'8.193',x:185,y:0,w:175,d:235,h:211,c:'#518c72'}];
export const zones510=[
{id:'f1',n:'طبقهٔ منفی ۱',short:'−۱',c:'#ed945d',note:'چیدمان نمونه؛ پلان واقعی تأیید نشده'},
{id:'f2',n:'طبقهٔ منفی ۲',short:'−۲',c:'#6ba9ed',note:'۶۵ قفسه و ۵۶۹ باکس مدل‌شده'},
{id:'f3',n:'طبقهٔ منفی ۳',short:'−۳',c:'#64c6a2',note:'چیدمان نمونه؛ پلان واقعی تأیید نشده'}];
export const sample={
'2.301A':[['گلس محافظ گوشی','GLS-01',25]],'2.308D':[['شارژر دیواری ۲۰ وات','CHG-20',10]],'2.309A':[['قاب شفاف گوشی','CASE-01',18]],'2.309B':[['کابل شارژ تایپ‌سی','CBL-C1',24],['مبدل USB به تایپ‌سی','ADP-02',8]],'2.317I':[['پایهٔ رومیزی موبایل','HLD-01',12]],'2.322C':[['هاب چهار پورت USB','HUB-04',9]],'2.335F':[['هندزفری سیمی','EAR-01',14]],'2.345I':[['موس بی‌سیم','MSE-02',8]],'2.357A':[['ماوس‌پد پارچه‌ای','PAD-01',12]],'2.365A':[['پاوربانک ۱۰٬۰۰۰','PWB-10',6]],'2.365G':[['هدفون بی‌سیم','HPH-01',4],['اسپیکر بلوتوثی','SPK-01',3]]};
export const sample2={'2.015A':[['قاب شفاف گوشی','DEMO-201',12]],'4.033C':[['گلس محافظ','DEMO-403',18]],'1.010B':[['بند ساعت دیجیتال','DEMO-101',6]]};
const segments=[
[301,317,9,-1,0,1.04],[318,340,9,-1,19,1.04],[365,358,7,1,0,1.43],[357,341,9,1,11.44,1.43]];
export const codeLetters='ABCDEFGHI';
export const normalize=s=>String(s??'').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g,'.').replace(/[يى]/g,'ی').replace(/ك/g,'ک').trim().toUpperCase();
export const getCode=s=>normalize(s).replace(/\s+/g,'').match(/^([1-8])\.(\d{3})([A-I])?$/);
function value(s){const a=getCode(s);return a?Number(a[1])*1000+Number(a[2]):-1}
export function zoneMatches(s){let q=value(s);return zones2.filter(z=>z.a&&q>=value(z.a)&&q<=value(z.b))}
export function racks510(f){return segments.flatMap(([a,b,n,side,start,step])=>Array.from({length:Math.abs(a-b)+1},(_,i)=>({id:f+'.'+(a+Math.sign(b-a)*i),levels:n,x:start+i*step-20,z:side*3.1,dir:-side,w:step*.88,d:n===7?1.36:1.02,h:3.05,assumed:f!==2||a===318})))}
export function racks2(z){if(!z.a)return [];const lo=value(z.a),hi=value(z.b),num=hi-lo+1,per=Math.ceil(num/10),levels=z.a.length===6?9:0;
return Array.from({length:num},(_,i)=>{const v=lo+i,j=Math.floor(i/per),k=i%per;
return {id:Math.floor(v/1000)+'.'+String(v%1000).padStart(3,'0'),levels,x:(k-(per-1)/2)*1.07,z:(Math.floor(j/2)-2)*4.6+(j%2===0?-.63:.63),dir:j%2===0?-1:1,w:.92,d:1.04,h:2.86,assumed:true}})}
