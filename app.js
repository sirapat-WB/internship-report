const HEADERS=['วันที่','งานที่ได้รับมอบหมาย','สิ่งที่จะทำ','ผลลัพธ์ที่ทำเสร็จ','ผลลัพธ์ที่ส่งมอบ','สิ่งที่ยังไม่เสร็จ','ความเห็นพนักงานพี่เลี้ยง','หลักฐานการมอบหมายงาน'];
const FIELDS=['date','assigned','plan','done','deliver','pending','mentor','evidence'];
const FIELD_IDS=['Date','Assigned','Plan','Done','Deliver','Pending','Mentor','Evidence'];
const KEY='internshipDailyReport_v2';
const SHIFT_KEY=KEY+'_calendarShifts';
const SHIFT_LABELS={morning:'ช่วงเช้า',night:'ช่วงกลางคืน',off:'วันหยุด',training:'เทรน'};
let dayShifts=loadShifts();
function loadShifts(){try{return JSON.parse(localStorage.getItem(SHIFT_KEY)||'{}')||{};}catch{return {};}}
function persistShifts(){if(location.hash.startsWith('#share=')||new URLSearchParams(location.search).has('view'))return;try{localStorage.setItem(SHIFT_KEY,JSON.stringify(dayShifts));document.getElementById('saveState').textContent='บันทึกในอุปกรณ์นี้แล้ว';}catch{document.getElementById('saveState').textContent='พื้นที่จัดเก็บเต็ม';}}
function shiftFromValue(value){const raw=String(value??'').trim().toLowerCase();const v=raw.replace(/\s+/g,'');if(!v)return '';const map={d:'morning',l:'training',o:'off',learningjob:'training',morning:'morning',am:'morning',m:'morning',day:'morning',yellow:'morning','ช่วงเช้า':'morning','เช้า':'morning','กะเช้า':'morning','กลางวัน':'morning',night:'night',pm:'night',n:'night',evening:'night',purple:'night','ช่วงกลางคืน':'night','กลางคืน':'night','กะกลางคืน':'night','กะดึก':'night','เย็น':'night',off:'off',holiday:'off',grey:'off',gray:'off','วันหยุด':'off','หยุด':'off','หยุดงาน':'off',training:'training','เทรน':'training','อบรม':'training','เรียนรู้งาน':'training'};if(map[v])return map[v];if(/หยุด|off|holiday/i.test(raw))return 'off';if(/กลางคืน|กะดึก|เย็น|night|evening|15[:.]?00/i.test(raw))return 'night';if(/เช้า|กลางวัน|morning|08[:.]?00|09[:.]?00/i.test(raw))return 'morning';if(/อบรม|เทรน|training/i.test(raw))return 'training';return '';}
function shiftLabel(value){return SHIFT_LABELS[value]||'';}
const seed=[
 {date:'2026-11-23',assigned:'-',plan:'-',done:'-',deliver:'-',pending:'-',mentor:'-',evidence:'-'},
 {date:'2026-11-24',assigned:'เรียนรู้งาน และตกลงการทำงาน FullScan',plan:'เรียนรู้เครื่องมือที่ใช้และใช้เครื่องมือการทำงาน การทำรายงาน การติดต่อรายงานเคสกับลูกค้า',done:'สามารถใช้เครื่องมือได้เบื้องต้น รายงานเคสหรือเหตุการณ์ที่เกิดขึ้นกับลูกค้า สามารถแยกเคสตาม SLA ได้',deliver:'สามารถใช้เครื่องมือ SentinelOne, ZCR SIEM, ZCR Log เบื้องต้น',pending:'-',mentor:'-',evidence:'-'}
];
let records=loadRecords(), viewMonth=new Date(2026,10,1), selectedDate='2026-11-24', slideIndex=0;
function loadRecords(){try{const raw=localStorage.getItem(KEY)||localStorage.getItem('internshipDailyReport_v1');return raw?JSON.parse(raw):seed.map(r=>({...r}));}catch{return seed.map(r=>({...r}));}}
function getShift(date,record=null){return dayShifts[date]||record?.shift||records.find(r=>r.date===date&&r.shift)?.shift||'';}
function persist(){if(location.hash.startsWith('#share=')||new URLSearchParams(location.search).has('view'))return;try{localStorage.setItem(KEY,JSON.stringify(records));document.getElementById('saveState').textContent='บันทึกในอุปกรณ์นี้แล้ว';}catch{document.getElementById('saveState').textContent='พื้นที่จัดเก็บเต็ม';}}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function dateLabel(d){if(!d)return '-';const [y,m,day]=d.split('-').map(Number);return new Intl.DateTimeFormat('th-TH',{weekday:'short',day:'numeric',month:'short',year:'numeric'}).format(new Date(y,m-1,day));}
function nonempty(v){return v&&String(v).trim()!==''&&String(v).trim()!=='-';}
function hasWork(r){return FIELDS.slice(1).some(f=>nonempty(r[f]));}
function render(){applyTheme();renderStats();renderRecent();renderCalendar();renderTable();if(selectedDate)showDay(selectedDate);}
function renderStats(){const days=new Set(records.filter(r=>r.date&&hasWork(r)).map(r=>r.date));document.getElementById('recordDays').textContent=days.size;document.getElementById('recordCount').textContent=records.length;document.getElementById('pendingCount').textContent=records.filter(r=>nonempty(r.pending)).length;}
function renderRecent(){const el=document.getElementById('recentList');const sorted=[...records].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4);el.innerHTML=sorted.length?sorted.map(r=>`<div class="recent-item"><strong>${esc(nonempty(r.assigned)?r.assigned:'ไม่มีรายละเอียดงาน')}</strong><small>${esc(dateLabel(r.date))}</small></div>`).join(''):'<div class="empty">ยังไม่มีข้อมูล</div>';}
function renderTable(){document.getElementById('recordsBody').innerHTML=records.map((r,i)=>`<tr>${FIELDS.map(f=>`<td>${esc(f==='date'?dateLabel(r[f]):r[f]||'-')}</td>`).join('')}<td>${esc(shiftLabel(getShift(r.date,r))||'-')}</td><td class="row-actions"><button class="mini-btn" onclick="editRecord(${i})">แก้ไข</button><button class="mini-btn" onclick="deleteRecord(${i})">ลบ</button></td></tr>`).join('');}
function renderCalendar(){const y=viewMonth.getFullYear(),m=viewMonth.getMonth();document.getElementById('monthLabel').textContent=new Intl.DateTimeFormat('th-TH',{month:'long',year:'numeric'}).format(viewMonth);const first=new Date(y,m,1),start=first.getDay(),days=new Date(y,m+1,0).getDate(),prevDays=new Date(y,m,0).getDate();const names=['อา','จ','อ','พ','พฤ','ศ','ส'];let html=names.map(n=>`<div class="cal-cell day-name">${n}</div>`).join('');for(let i=0;i<42;i++){let day,dt,other=false;if(i<start){day=prevDays-start+i+1;dt=new Date(y,m-1,day);other=true;}else if(i>=start+days){day=i-start-days+1;dt=new Date(y,m+1,day);other=true;}else{day=i-start+1;dt=new Date(y,m,day);}const key=toISO(dt);const has=records.some(r=>r.date===key&&hasWork(r));const shift=getShift(key);const shiftClass=shift?`shift-${shift}`:'';html+=`<button class="cal-cell ${other?'other':''} ${has?'has-record':''} ${shiftClass} ${selectedDate===key?'selected':''} ${key===toISO(new Date())?'today':''}" ${other?'disabled':''} data-date="${key}">${day}${shift?`<small class="shift-code">${{morning:'☀️ เช้า',night:'🌙 ดึก',off:'💤 หยุด',training:'📘 เทรน'}[shift]||''}</small>`:''}</button>`;}document.getElementById('calendarGrid').innerHTML=html;document.querySelectorAll('[data-date]').forEach(b=>b.addEventListener('click',()=>{selectedDate=b.dataset.date;applyTheme();renderCalendar();showDay(selectedDate);}));}
function applyTheme(){const shift=getShift(selectedDate);document.body.classList.remove('theme-morning','theme-night','theme-off');const text={morning:'☀️ กะเช้า 08.00–20.00',night:'🌙 กะกลางคืน 20.00–08.00',off:'😴 วันหยุด'}[shift];if(text){document.body.classList.add('theme-'+shift);document.querySelector('#skyHero span').textContent=dateLabel(selectedDate)+' · '+text;}}
function toISO(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
function showDay(date){const found=records.map((r,i)=>({...r,_i:i})).filter(r=>r.date===date);document.getElementById('detailTitle').textContent=dateLabel(date);const box=document.getElementById('dayDetail');const shift=getShift(date,found[0]);const shiftTime={morning:' · 08.00–20.00 น.',night:' · 20.00–08.00 น.'}[shift]||'';const shiftBlock=`<div class="detail-block"><label>กะการทำงานจากตารางเวร</label><div>${esc((shiftLabel(shift)||'ยังไม่มีข้อมูลกะ')+shiftTime)}</div></div>`;if(!found.length){box.innerHTML=shiftBlock+'<div class="empty">วันนี้ยังไม่มีบันทึกงาน<br><br><button class="btn secondary" onclick="openForm(null,\''+date+'\')">+ เพิ่มบันทึกวันนี้</button></div>';return;}box.innerHTML=shiftBlock+found.map(r=>FIELDS.slice(1).map((f,i)=>`<div class="detail-block"><label>${HEADERS[i+1]}</label><div>${esc(r[f]||'-')}</div></div>`).join('')+`<button class="mini-btn" onclick="editRecord(${r._i})">แก้ไขรายการนี้</button>`).join('<hr style="border:0;border-top:1px solid #e7ebf1;margin:14px 0">');}
function openForm(index=null,date='2026-11-23'){const form=document.getElementById('recordForm');form.reset();document.getElementById('editIndex').value=index??'';document.getElementById('formTitle').textContent=index===null?'เพิ่มบันทึกงาน':'แก้ไขบันทึกงาน';let r=index===null?{date,assigned:'',plan:'',done:'',deliver:'',pending:'',mentor:'',evidence:'',shift:getShift(date)}:records[index];FIELDS.forEach((f,i)=>document.getElementById('f'+FIELD_IDS[i]).value=r[f]||'');document.getElementById('fShift').value=getShift(r.date,r);document.getElementById('recordDialog').showModal();}
function editRecord(i){openForm(i);}function deleteRecord(i){if(confirm('ต้องการลบรายการวันที่ '+dateLabel(records[i].date)+' หรือไม่?')){records.splice(i,1);persist();render();toast('ลบรายการแล้ว');}}
window.editRecord=editRecord;window.deleteRecord=deleteRecord;window.openForm=openForm;
document.getElementById('recordForm').addEventListener('submit',e=>{e.preventDefault();const obj={};FIELDS.forEach((f,i)=>obj[f]=document.getElementById('f'+FIELD_IDS[i]).value.trim()||'-');obj.shift=document.getElementById('fShift').value;if(obj.shift)dayShifts[obj.date]=obj.shift;else delete dayShifts[obj.date];const idx=document.getElementById('editIndex').value;if(idx==='')records.push(obj);else records[Number(idx)]=obj;records.forEach(r=>{if(r.date===obj.date)r.shift=obj.shift;});selectedDate=obj.date;viewMonth=new Date(Number(obj.date.slice(0,4)),Number(obj.date.slice(5,7))-1,1);persist();persistShifts();document.getElementById('recordDialog').close();render();toast('บันทึกข้อมูลแล้ว');});
document.getElementById('fDate').addEventListener('change',e=>{document.getElementById('fShift').value=getShift(e.target.value);});
['closeDialog','cancelDialog'].forEach(id=>document.getElementById(id).addEventListener('click',()=>document.getElementById('recordDialog').close()));
['addFromDash','addFromCalendar','addFromTable'].forEach(id=>document.getElementById(id).addEventListener('click',()=>openForm(null,selectedDate||'2026-11-23')));
document.getElementById('prevMonth').onclick=()=>{viewMonth.setMonth(viewMonth.getMonth()-1);renderCalendar();};document.getElementById('nextMonth').onclick=()=>{viewMonth.setMonth(viewMonth.getMonth()+1);renderCalendar();};
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>switchView(b.dataset.view)));document.querySelectorAll('[data-goto]').forEach(b=>b.addEventListener('click',()=>switchView(b.dataset.goto)));
function switchView(v){document.querySelectorAll('.view').forEach(el=>el.classList.add('hidden'));document.getElementById(v+'View').classList.remove('hidden');document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.view===v));if(v==='calendar')renderCalendar();}
function toast(msg){const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600);}
async function ensureXLSX(){if(window.XLSX)return window.XLSX;const urls=['https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js','https://unpkg.com/xlsx@0.18.5/dist/xlsx.full.min.js'];for(const src of urls){try{await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.appendChild(s);});if(window.XLSX)return window.XLSX;}catch{}}throw new Error('โหลดตัวอ่าน Excel ไม่สำเร็จ กรุณาเชื่อมต่ออินเทอร์เน็ตแล้วลองอีกครั้ง');}
document.getElementById('exportBtn').onclick=async()=>{try{const X=await ensureXLSX();const data=[[...HEADERS,'กะการทำงาน'],...records.map(r=>[...FIELDS.map(f=>f==='date'?excelThaiDate(r.date):r[f]||'-'),shiftLabel(getShift(r.date,r))||'-'])];const ws=X.utils.aoa_to_sheet(data);ws['!cols']=[{wch:22},{wch:35},{wch:55},{wch:60},{wch:48},{wch:35},{wch:35},{wch:35},{wch:18}];const shiftRows=[['วันที่','ประเภทวัน/กะ'],...Object.keys(dayShifts).sort().map(date=>[excelThaiDate(date),shiftLabel(dayShifts[date])])];const shiftWs=X.utils.aoa_to_sheet(shiftRows);shiftWs['!cols']=[{wch:22},{wch:18}];const wb=X.utils.book_new();X.utils.book_append_sheet(wb,ws,'DailyLog');X.utils.book_append_sheet(wb,shiftWs,'CalendarShifts');X.writeFile(wb,'Internship_Daily_Report.xlsx');toast('ส่งออกไฟล์ Excel แล้ว');}catch(err){alert(err.message);}};
function excelThaiDate(s){if(!s)return '-';const [y,m,d]=s.split('-').map(Number);return new Intl.DateTimeFormat('th-TH',{weekday:'short',day:'2-digit',month:'short',year:'numeric'}).format(new Date(y,m-1,d));}
// Header matching tolerates spaces, line breaks, invisible characters and common shortened labels.
const HEADER_ALIASES=[['วันที่','วัน/วันที่','date'],['งานที่ได้รับมอบหมาย','งานที่มอบหมาย','งานที่ได้รับ','assigned'],['สิ่งที่จะทำ','แผนการทำงาน','แผนงาน','plan'],['ผลลัพธ์ที่ทำเสร็จ','ผลที่ทำเสร็จ','ผลการดำเนินงาน','done'],['ผลลัพธ์ที่ส่งมอบ','งานที่ส่งมอบ','สิ่งที่ส่งมอบ','deliver'],['สิ่งที่ยังไม่เสร็จ','งานที่ยังไม่เสร็จ','งานค้าง','pending'],['ความเห็นพนักงานพี่เลี้ยง','ความเห็นพี่เลี้ยง','ความคิดเห็นพนักงานพี่เลี้ยง','mentor'],['หลักฐานการมอบหมายงาน','หลักฐาน','ไฟล์หลักฐาน','evidence']];
const SHIFT_HEADER_ALIASES=['ประเภทวัน/กะ','กะการทำงาน','กะงาน','ประเภทกะ','กะ','เวร','สถานะ','shift','work shift','ประเภทวัน'];
function findShiftHeaderRow(rows){for(let ri=0;ri<Math.min(rows.length,40);ri++){const vals=(rows[ri]||[]).map(normHead);const dateIndex=vals.findIndex(v=>['วันที่','วัน/วันที่','date'].some(a=>v===normHead(a)));const shiftIndex=vals.findIndex(v=>SHIFT_HEADER_ALIASES.some(a=>v===normHead(a)));if(dateIndex>=0&&shiftIndex>=0)return {ri,dateIndex,shiftIndex};}return null;}
function normHead(v){return String(v??'').normalize('NFC').toLowerCase().replace(/[\s\u00a0\u200b\ufeff_\-:：]/g,'').trim();}
function findHeaderRow(rows){let best=null;for(let ri=0;ri<Math.min(rows.length,40);ri++){const vals=(rows[ri]||[]).map(normHead);const indexes=HEADER_ALIASES.map(aliases=>vals.findIndex(v=>aliases.some(a=>v===normHead(a))));const score=indexes.filter(i=>i>=0).length;if(indexes[0]>=0&&(!best||score>best.score))best={ri,indexes,score};}return best&&best.score>=2?best:null;}
const THAI_MONTHS={'ม.ค.':1,'มค':1,'มกราคม':1,'ก.พ.':2,'กพ':2,'กุมภาพันธ์':2,'มี.ค.':3,'มีค':3,'มีนาคม':3,'เม.ย.':4,'เมย':4,'เมษายน':4,'พ.ค.':5,'พค':5,'พฤษภาคม':5,'มิ.ย.':6,'มิย':6,'มิถุนายน':6,'ก.ค.':7,'กค':7,'กรกฎาคม':7,'ส.ค.':8,'สค':8,'สิงหาคม':8,'ก.ย.':9,'กย':9,'กันยายน':9,'ต.ค.':10,'ตค':10,'ตุลาคม':10,'พ.ย.':11,'พย':11,'พฤศจิกายน':11,'ธ.ค.':12,'ธค':12,'ธันวาคม':12};
function parseDate(v,X){if(v instanceof Date&&!isNaN(v))return toISO(v);if(typeof v==='number'&&isFinite(v)){const p=X.SSF.parse_date_code(v);if(p)return toISO(new Date(p.y,p.m-1,p.d));}
 let s=String(v??'').trim().replace(/[\u200b\ufeff]/g,'');if(!s)return '';let m=s.match(/(\d{1,2})\s+([ก-๙.]+)\s+(\d{4})/);if(m){const key=m[2].replace(/\s/g,'');const month=THAI_MONTHS[key]||THAI_MONTHS[key.replace(/\.$/,'')];if(month){let year=+m[3];if(year>2400)year-=543;return validISO(year,month,+m[1]);}}
 m=s.match(/(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/);if(m){let a=+m[1],b=+m[2],y=+m[3];if(y>2400)y-=543;let day=a,month=b;if(a>12){day=a;month=b;}else if(b>12){day=b;month=a;}return validISO(y,month,day);}
 m=s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);if(m){let y=+m[1];if(y>2400)y-=543;return validISO(y,+m[2],+m[3]);}return '';}
function validISO(y,m,d){const dt=new Date(y,m-1,d);return dt.getFullYear()===y&&dt.getMonth()===m-1&&dt.getDate()===d?toISO(dt):'';}
document.getElementById('importFile').addEventListener('change',async e=>{const file=e.target.files?.[0];if(!file)return;try{const X=await ensureXLSX();const wb=X.read(await file.arrayBuffer(),{type:'array',cellDates:true});let chosen=null;for(const sheetName of wb.SheetNames){const ws=wb.Sheets[sheetName];const rows=X.utils.sheet_to_json(ws,{header:1,defval:'',raw:true});const found=findHeaderRow(rows);if(found&&(!chosen||found.score>chosen.found.score))chosen={sheetName,rows,found};}if(!chosen)throw new Error('ไม่พบแถวหัวตารางที่มีคอลัมน์ “วันที่” กรุณาตรวจสอบว่าไฟล์มีหัวตารางอยู่ใน Sheet ใด Sheet หนึ่ง');const {rows,found,sheetName}=chosen;const imported=[];const importedShifts={};let skipped=0;for(const row of rows.slice(found.ri+1)){if(!row||!row.some(v=>String(v??'').trim()))continue;const obj={};FIELDS.forEach((f,i)=>{const col=found.indexes[i];const val=col>=0?row[col]:'';obj[f]=f==='date'?parseDate(val,X):(String(val??'').trim()||'-');});const shiftCol=(rows[found.ri]||[]).findIndex(v=>SHIFT_HEADER_ALIASES.some(a=>normHead(v)===normHead(a)));if(obj.date){if(shiftCol>=0){const importedShift=shiftFromValue(row[shiftCol]);if(importedShift){importedShifts[obj.date]=importedShift;obj.shift=importedShift;}}imported.push(obj);}else skipped++;}for(const name of wb.SheetNames){const sh=wb.Sheets[name];const shRows=X.utils.sheet_to_json(sh,{header:1,defval:'',raw:true});const shHeader=findShiftHeaderRow(shRows);if(shHeader){for(const row of shRows.slice(shHeader.ri+1)){const date=parseDate(row[shHeader.dateIndex],X);const shift=shiftFromValue(row[shHeader.shiftIndex]);if(date&&shift)importedShifts[date]=shift;}}}if(!imported.length)throw new Error(`พบหัวตารางใน Sheet “${sheetName}” แต่ไม่พบวันที่ที่อ่านได้ในแถวข้อมูล กรุณาตรวจสอบรูปแบบวันที่`);const msg=`พบข้อมูล ${imported.length} แถว จาก Sheet “${sheetName}”${skipped?`\nข้าม ${skipped} แถวที่ไม่มีวันที่` : ''}\n\nต้องการแทนที่ข้อมูลที่อยู่ในเว็บไซต์ตอนนี้หรือไม่?`;if(confirm(msg)){records=imported;dayShifts={...dayShifts,...importedShifts};persist();persistShifts();selectedDate=records[0].date;viewMonth=new Date(+selectedDate.slice(0,4),+selectedDate.slice(5,7)-1,1);render();toast(`นำเข้าสำเร็จ ${imported.length} แถว`);}}catch(err){alert('นำเข้าไม่สำเร็จ\n\n'+err.message);}finally{e.target.value='';}});

// Import a monthly staff roster from Excel. Supports both matrix layouts (names in rows, days in columns)
// and normalized rows (date, employee, shift). Only the employee named Air is transferred to the calendar.
function isAirName(v){const text=String(v??'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().split(/\s+/);return ['sirapat','watbut','air'].every(token=>text.includes(token));}
function parseDayHeader(v,year,month,X){if(/^\d{1,2}$/.test(String(v??'').trim()))return validISO(year,month,+v);const iso=parseDate(v,X);if(iso)return iso;const n=Number(String(v??'').trim());if(Number.isInteger(n)&&n>=1&&n<=31)return validISO(year,month,n);const m=String(v??'').match(/(?:วันที่?\s*)?(\d{1,2})\s*(?:วัน)?/);if(m&&+m[1]>=1&&+m[1]<=31)return validISO(year,month,+m[1]);return '';}
function detectScheduleMatrix(rows,X){for(let ri=0;ri<Math.min(rows.length,20);ri++){const row=rows[ri]||[];const dateCols=[];row.forEach((v,i)=>{if(parseDate(v,X)||/^\d{1,2}$/.test(String(v??'').trim()))dateCols.push(i);});if(dateCols.length>=5){for(let r=ri+1;r<Math.min(rows.length,ri+100);r++){if(isAirName((rows[r]||[]).join(' ')))return {headerRow:ri,airRow:r,dateCols};}}}return null;}
function applyAirSchedule(shifts,source){const entries=Object.entries(shifts).filter(([,v])=>v);if(!entries.length)throw new Error('ยังไม่พบกะของ Sirapat Watbut Air ที่อ่านได้จากไฟล์นี้');const count=entries.length;const summary=entries.slice(0,10).map(([d,v])=>`${d}: ${shiftLabel(v)}`).join('\n');if(!confirm(`ตรวจพบกะของ Sirapat Watbut Air ${count} วัน\n\n${summary}${entries.length>10?'\n...':''}\n\nต้องการนำเข้าข้อมูลกะลงในปฏิทินหรือไม่?`))return;for(const [d,v] of Object.entries(shifts)){if(v)dayShifts[d]=v;else delete dayShifts[d];}records=records.map(r=>r.date in shifts?{...r,shift:shifts[r.date]}:r);persist();persistShifts();selectedDate=entries[0][0];viewMonth=new Date(+selectedDate.slice(0,4),+selectedDate.slice(5,7)-1,1);render();toast(`นำเข้าตารางเวร Air สำเร็จ ${count} วัน`);}
document.getElementById('importScheduleFile').addEventListener('change',async e=>{const file=e.target.files?.[0];if(!file)return;try{const X=await ensureXLSX();const wb=X.read(await file.arrayBuffer(),{type:'array',cellDates:true});const monthValue=document.getElementById('shiftImageMonth').value;let year=monthValue?+monthValue.slice(0,4):2026,month=monthValue?+monthValue.slice(5,7):11;const shifts={};let found=false;
for(const name of wb.SheetNames){const rows=X.utils.sheet_to_json(wb.Sheets[name],{header:1,defval:'',raw:true});const matrix=detectScheduleMatrix(rows,X);if(matrix){found=true;const row=rows[matrix.airRow]||[];let prevDate='';for(const col of matrix.dateCols){const date=parseDayHeader((rows[matrix.headerRow]||[])[col],year,month,X);if(date&&date<=prevDate)break;prevDate=date||prevDate;const shift=shiftFromValue(row[col]);if(date&&shift)shifts[date]=shift;} }
// Also accept a flat table with employee/name, date/day and shift columns.
for(let ri=0;ri<Math.min(rows.length,30);ri++){const h=(rows[ri]||[]).map(normHead);const nameCol=h.findIndex(v=>['ชื่อ','ชื่อพนักงาน','พนักงาน','employee','name'].includes(v));const dateCol=h.findIndex(v=>['วันที่','วัน','date','day'].includes(v));const shiftCol=h.findIndex(v=>['กะ','กะการทำงาน','ประเภทกะ','shift','workshift','ประเภทวัน'].includes(v));if(nameCol>=0&&dateCol>=0&&shiftCol>=0){found=true;for(const row of rows.slice(ri+1)){if(!isAirName(row[nameCol]))continue;const date=parseDayHeader(row[dateCol],year,month,X);const shift=shiftFromValue(row[shiftCol]);if(date&&shift)shifts[date]=shift;}}}}
if(!found)throw new Error('ไม่พบตารางเวรที่มีชื่อพนักงานและวันที่ในรูปแบบที่รองรับ');applyAirSchedule(shifts,file.name);
}catch(err){alert('นำเข้าตารางเวรไม่สำเร็จ\n\n'+err.message);}finally{e.target.value='';}});

// Image roster import: the user clicks their own row, then each day's cell colour is read (no OCR needed).
const CODE_SHIFT={D:'morning',N:'night',O:'off',L:'training'};
function pixelCode(r,g,b){
  if(r<45&&g<45&&b<45)return 'X';                               // black = no shift
  if(r>200&&g>190&&b<150)return 'D';                            // yellow
  if(b>200&&r>135&&r<205&&g<165)return 'N';                     // purple
  if(b>200&&r<125&&g>90&&g<175)return 'L';                      // blue
  if(r>100&&r<180&&g>100&&g<185&&b>110&&b<195&&b-r<35)return 'O'; // grey
  return '';
}
// img = {data,width,height}; returns {left,right,days:[code,...]} or null
function readRosterRow(img,y,dayCount){
  const {data,width,height}=img;
  const code=(x,yy)=>{const i=(yy*width+x)*4;return pixelCode(data[i],data[i+1],data[i+2]);};
  y=Math.max(4,Math.min(height-5,Math.round(y)));
  // longest coloured run across the clicked row = day 1 .. last day of the month
  let best=null,start=-1,last=-1;
  for(let x=0;x<=width;x++){
    const hit=x<width&&[-4,0,4].some(d=>code(x,y+d));
    if(hit){if(start<0)start=x;last=x;}
    else if(start>=0&&(x-last>4||x===width)){if(!best||last-start>best[1]-best[0])best=[start,last];start=-1;}
  }
  if(!best||best[1]-best[0]<dayCount*8)return null;
  const [left,right]=best,cell=(right-left+1)/dayCount,days=[];
  for(let i=0;i<dayCount;i++){
    const cx=left+cell*(i+.5),count={};
    for(let x=Math.round(cx-cell*.35);x<=Math.round(cx+cell*.35);x++)
      for(let d=-5;d<=5;d++){const c=code(x,y+d);if(c)count[c]=(count[c]||0)+1;}
    const top=Object.entries(count).sort((p,q)=>q[1]-p[1])[0];
    days.push(top?top[0]:'');
  }
  return {left,right,days};
}
function pickRosterRow(canvas,year,month){
  const dayCount=new Date(year,month,0).getDate();
  const img=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height);
  const dlg=document.createElement('dialog');
  dlg.className='dialog';dlg.style.cssText='width:96vw;max-width:96vw;padding:16px';
  dlg.innerHTML=`<h3 style="margin:0 0 4px">แตะที่แถวตารางเวรของคุณ (${month}/${year})</h3>
    <p style="margin:0 0 8px;font-size:12px">แตะแถวชื่อ Sirapat Watbut (air) ตรงช่องวันที่ แล้วตรวจผลด้านล่างก่อนกดใช้</p>
    <div style="overflow:auto"><div style="position:relative;min-width:900px">
      <img alt="ตารางเวร" style="width:100%;display:block;cursor:pointer">
      <div data-mark style="position:absolute;left:0;right:0;height:3px;background:red;display:none;pointer-events:none"></div></div></div>
    <div data-result style="font-size:12px;margin:10px 0;display:flex;flex-wrap:wrap;gap:4px"></div>
    <div class="dialog-actions"><button type="button" class="btn ghost" data-cancel>ยกเลิก</button><button type="button" class="btn primary" data-ok disabled>ใช้ตารางนี้</button></div>`;
  document.body.appendChild(dlg);
  const pic=dlg.querySelector('img'),mark=dlg.querySelector('[data-mark]'),out=dlg.querySelector('[data-result]'),ok=dlg.querySelector('[data-ok]');
  pic.src=canvas.toDataURL();
  let shifts={};
  pic.addEventListener('click',e=>{
    const box=pic.getBoundingClientRect(),y=(e.clientY-box.top)*canvas.height/box.height;
    const row=readRosterRow(img,y,dayCount);
    shifts={};
    mark.style.display='block';mark.style.top=(e.clientY-box.top)+'px';
    if(row)row.days.forEach((c,i)=>{if(CODE_SHIFT[c]||c==='X')shifts[validISO(year,month,i+1)]=CODE_SHIFT[c]||'';});
    out.innerHTML=row?row.days.map((c,i)=>`<span class="cal-cell ${CODE_SHIFT[c]?'shift-'+CODE_SHIFT[c]:''}" style="width:38px;min-height:38px">${i+1}<br>${CODE_SHIFT[c]?c:'-'}</span>`).join(''):'ไม่พบช่องเวรในแถวนี้ ลองแตะใหม่';
    ok.disabled=!Object.values(shifts).some(Boolean);
  });
  dlg.addEventListener('close',()=>dlg.remove());
  dlg.querySelector('[data-cancel]').onclick=()=>dlg.close();
  ok.onclick=()=>{dlg.close();applyAirSchedule(shifts);};
  dlg.showModal();
}
document.getElementById('importShiftImage').addEventListener('change',async e=>{
  const file=e.target.files?.[0];if(!file)return;
  try{
    const monthValue=document.getElementById('shiftImageMonth').value;
    if(!monthValue)throw new Error('กรุณาเลือกเดือนของตารางเวรก่อน');
    const bitmap=await createImageBitmap(file),canvas=document.createElement('canvas');
    canvas.width=bitmap.width;canvas.height=bitmap.height;
    canvas.getContext('2d').drawImage(bitmap,0,0);
    pickRosterRow(canvas,+monthValue.slice(0,4),+monthValue.slice(5,7));
  }catch(err){alert('อ่านภาพตารางเวรไม่สำเร็จ\n\n'+err.message);}
  finally{e.target.value='';}
});

// Real presentation slides: content is generated from imported/current records.
function pagedSlides(eyebrow,title,list,fields,size){const items=list.filter(r=>fields.some(([f])=>nonempty(r[f])));if(!items.length)return [{eyebrow,title,body:'<p class="slide-note">ยังไม่มีข้อมูลในรายการที่บันทึกไว้</p>'}];const pages=Math.ceil(items.length/size);return Array.from({length:pages},(_,p)=>({eyebrow,title:pages>1?`${title} (${p+1}/${pages})`:title,body:`<div class="slide-list">${items.slice(p*size,(p+1)*size).map(r=>`<article><small>${esc(dateLabel(r.date))}</small>${fields.filter(([f])=>nonempty(r[f])).map(([f,label])=>`<p><strong>${label}:</strong> ${esc(r[f])}</p>`).join('')}</article>`).join('')}</div>`}));}
function shiftSlides(){const months={};for(const [d,v] of Object.entries(dayShifts)){if(!SHIFT_LABELS[v])continue;const m=months[d.slice(0,7)]??={};m[v]=(m[v]||0)+1;}const keys=Object.keys(months).sort();const out=[];for(let i=0;i<keys.length;i+=4)out.push({eyebrow:'WORK SHIFTS',title:'สรุปกะการทำงานรายเดือน',body:`<div class="slide-list">${keys.slice(i,i+4).map(k=>`<article><h3>${esc(new Intl.DateTimeFormat('th-TH',{month:'long',year:'numeric'}).format(new Date(+k.slice(0,4),+k.slice(5,7)-1,1)))}</h3><p>${Object.keys(SHIFT_LABELS).filter(v=>months[k][v]).map(v=>`${SHIFT_LABELS[v]} ${months[k][v]} วัน`).join(' · ')}</p></article>`).join('')}</div>`});return out;}
function presentationSlides(){const sorted=[...records].filter(r=>r.date).sort((a,b)=>a.date.localeCompare(b.date));const active=sorted.filter(hasWork);const pending=active.filter(r=>nonempty(r.pending));const highlights=active.filter(r=>nonempty(r.assigned)||nonempty(r.done)).slice(0,5);const range=sorted.length?`${dateLabel(sorted[0].date)} – ${dateLabel(sorted[sorted.length-1].date)}`:'23 พ.ย. 2569 – 19 มี.ค. 2570';return [
 {eyebrow:'COOPERATIVE EDUCATION',title:'รายงานผลการปฏิบัติงานสหกิจศึกษา',subtitle:'Internship Work Report',body:`<div class="slide-meta"><span>ระยะเวลาฝึกสหกิจ</span><strong>${esc(range)}</strong><span>ข้อมูลในรายงาน ${records.length} รายการ</span></div>`},
 {eyebrow:'OVERVIEW',title:'ภาพรวมการปฏิบัติงาน',body:`<div class="slide-stats"><div><strong>${records.length}</strong><span>รายการในตาราง</span></div><div><strong>${new Set(active.map(r=>r.date)).size}</strong><span>วันที่มีเนื้อหางาน</span></div><div><strong>${pending.length}</strong><span>รายการที่ระบุว่ายังไม่เสร็จ</span></div></div><p class="slide-note">ข้อมูลสรุปจากรายการที่นำเข้า/บันทึกไว้ในเว็บไซต์</p>`},
 ...pagedSlides('WORK JOURNAL','งานที่ได้รับมอบหมายและการดำเนินงาน',active,[['assigned','งานที่ได้รับ'],['plan','สิ่งที่จะทำ'],['done','ทำเสร็จ']],2),
 ...pagedSlides('DELIVERABLES','ผลลัพธ์และสิ่งที่ส่งมอบ',active,[['deliver','ส่งมอบ']],4),
 ...pagedSlides('NEXT STEPS','งานที่ยังไม่เสร็จ',active,[['pending','ยังไม่เสร็จ']],4),
 ...pagedSlides('FEEDBACK','ความเห็นพี่เลี้ยงและหลักฐาน',active,[['mentor','ความเห็น'],['evidence','หลักฐาน']],4),
 ...shiftSlides(),
 {eyebrow:'THANK YOU',title:'ขอบคุณครับ',subtitle:'สิ้นสุดการนำเสนอรายงานสหกิจศึกษา',body:`<div class="slide-meta"><span>จัดทำจากข้อมูลบันทึกการปฏิบัติงาน</span><strong>Internship Report</strong></div>`}
];}
function renderSlide(){const slides=presentationSlides();slideIndex=Math.max(0,Math.min(slideIndex,slides.length-1));const s=slides[slideIndex];document.getElementById('slideContent').innerHTML=`<div class="slide-eyebrow">${s.eyebrow}</div><h1>${s.title}</h1>${s.subtitle?`<h2>${s.subtitle}</h2>`:''}${s.body||''}`;document.getElementById('slideCounter').textContent=`${slideIndex+1} / ${slides.length}`;document.getElementById('slideProgress').style.width=`${(slideIndex+1)/slides.length*100}%`;document.getElementById('prevSlide').disabled=slideIndex===0;document.getElementById('nextSlide').disabled=slideIndex===slides.length-1;}
function openPresentation(){slideIndex=0;renderSlide();document.getElementById('presentation').classList.remove('hidden');document.body.classList.add('presentation-open');}
function closePresentation(){document.getElementById('presentation').classList.add('hidden');document.body.classList.remove('presentation-open');}
function moveSlide(n){slideIndex+=n;renderSlide();}
document.getElementById('presentBtn').onclick=openPresentation;document.getElementById('closePresentation').onclick=closePresentation;document.getElementById('prevSlide').onclick=()=>moveSlide(-1);document.getElementById('nextSlide').onclick=()=>moveSlide(1);document.addEventListener('keydown',e=>{if(document.getElementById('presentation').classList.contains('hidden'))return;if(e.key==='Escape')closePresentation();if(e.key==='ArrowRight'||e.key==='PageDown')moveSlide(1);if(e.key==='ArrowLeft'||e.key==='PageUp')moveSlide(-1);});
{const today=toISO(new Date());if(getShift(today)){selectedDate=today;viewMonth=new Date(+today.slice(0,4),+today.slice(5,7)-1,1);}}
render();
// Share link: data travels inside the URL (#share=...), viewer is read-only and nothing is saved on their device.
async function pipeBytes(bytes,stream){return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());}
async function makeShareLink(withWork){const payload={s:dayShifts,r:withWork?records:[]};const z=await pipeBytes(new TextEncoder().encode(JSON.stringify(payload)),new CompressionStream('gzip'));let bin='';z.forEach(b=>bin+=String.fromCharCode(b));return location.href.split('#')[0]+'#share='+btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
async function openSharedLink(){
  document.body.classList.add('readonly');records=[];dayShifts={};render();
  try{
    const bin=atob(location.hash.slice(7).replace(/-/g,'+').replace(/_/g,'/'));
    const data=JSON.parse(new TextDecoder().decode(await pipeBytes(Uint8Array.from(bin,c=>c.charCodeAt(0)),new DecompressionStream('gzip'))));
    records=data.r||[];dayShifts=data.s||{};
    const today=toISO(new Date()),dates=Object.keys(dayShifts).sort();
    selectedDate=dayShifts[today]?today:(dates[0]||records[0]?.date||today);
    viewMonth=new Date(+selectedDate.slice(0,4),+selectedDate.slice(5,7)-1,1);
    render();switchView('calendar');document.getElementById('saveState').textContent='โหมดดูอย่างเดียว';
  }catch{alert('ลิงก์ไม่สมบูรณ์หรือถูกตัด กรุณาขอลิงก์ใหม่');}
}
{const btn=document.createElement('button');btn.className='btn primary';btn.id='shareBtn';btn.textContent='🔗 แชร์ลิงก์';document.querySelector('.top-actions').appendChild(btn);
btn.onclick=async()=>{
  if(!location.protocol.startsWith('http'))return alert('ต้องนำเว็บขึ้นโฮสต์ (เช่น GitHub Pages หรือ Netlify) ก่อน ลิงก์จึงจะส่งให้คนอื่นเปิดได้');
  const withWork=confirm('รวมบันทึกงานทั้งหมดด้วยหรือไม่?\n\nตกลง = ตารางเวร + บันทึกงาน (ใครมีลิงก์อ่านได้)\nยกเลิก = เฉพาะตารางเวร');
  const link=await makeShareLink(withWork);
  try{if(navigator.share)await navigator.share({title:'ตารางงานของแอร์',url:link});else{await navigator.clipboard.writeText(link);toast('คัดลอกลิงก์แล้ว');}}
  catch(err){if(err.name!=='AbortError')prompt('คัดลอกลิงก์นี้',link);}
};}
window.addEventListener('hashchange',()=>location.reload());
if(location.hash.startsWith('#share='))openSharedLink();

// Fixed link for family: <site>/?view reads schedule.json (shifts only), read-only.
async function openPublicSchedule(){
  document.body.classList.add('readonly');records=[];dayShifts={};render();switchView('calendar');
  try{
    const res=await fetch('schedule.json',{cache:'no-store'});if(!res.ok)throw new Error();
    dayShifts=await res.json();
    const today=toISO(new Date()),dates=Object.keys(dayShifts).sort();
    selectedDate=dayShifts[today]?today:(dates[dates.length-1]||today);
    if(!dayShifts[today]&&dates.length)selectedDate=dates.find(d=>d>today)||selectedDate;
    viewMonth=new Date(+selectedDate.slice(0,4),+selectedDate.slice(5,7)-1,1);
    render();document.getElementById('saveState').textContent='โหมดดูอย่างเดียว';
  }catch{alert('ยังโหลดตารางไม่ได้ กรุณาลองใหม่ภายหลัง');}
}
{const btn=document.createElement('button');btn.className='btn secondary';btn.type='button';btn.textContent='ดาวน์โหลด schedule.json';
btn.onclick=()=>{if(!Object.keys(dayShifts).length)return alert('ยังไม่มีข้อมูลกะ กรุณานำเข้าตารางเวรก่อน');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(dayShifts,null,1)],{type:'application/json'}));a.download='schedule.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
document.querySelector('.import-actions').appendChild(btn);}
if(new URLSearchParams(location.search).has('view')&&!location.hash.startsWith('#share='))openPublicSchedule();