const INITIAL=["potencias-02", "intervalos-05", "radicales-01", "logaritmos-03", "notables-01", "factorizacion-04", "resto-04", "fracciones-04", "lineal-06", "cuadratica-04", "racional-02", "irracional-01", "exponencial-04", "superior-01", "inecuacion1-04", "inecuacion2-04"];
const bank=DATA.bank, groups=DATA.groups;
let chosen={},model='001',busy=false;
const $=id=>document.getElementById(id);
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function select(code){model=String(code).padStart(3,'0');if(Number(code)===1){chosen=Object.fromEntries(INITIAL.map(id=>{const q=bank.find(q=>q.id===id);return[q.slot,q]}))}else{const random=rng(Number(code));chosen={};for(const g of groups)for(const slot of g.slots){const items=bank.filter(q=>q.slot===slot);chosen[slot]=items[Math.floor(random()*items.length)]}}render()}
function notice(msg,style=''){
  $('status').className=style
  $('status').textContent=msg
}
function render(){
  $('model').textContent=$('code').value=model
  $('questions').innerHTML=groups.map(g=>`<article>
    <h3>${g.title}<small>${g.points} ${g.points==='1'?'punto':'puntos'} · ${g.time} min</small></h3>
    <ol type="a">${g.slots.map(slot=>{
      const q=chosen[slot]
      return `<li>${q.prompt}${q.formula}</li>`
    }).join('')}</ol></article>`).join('')
  notice('Modelo '+model+' listo. Guarda el código para repetirlo.')
}
const images=new Map();function loadImage(src){if(!images.has(src))images.set(src,new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src}));return images.get(src)}
function pageBase(page,sol){const c=document.createElement('canvas');c.width=1240;c.height=1754;const d=c.getContext('2d');d.fillStyle='white';d.fillRect(0,0,c.width,c.height);d.fillStyle='black';d.font='bold 27px Arial';d.fillText('MATEMÁTICAS B · 4.º ESO',72,80);d.font='bold 35px Arial';d.fillText(sol?'Soluciones':'Simulacro · Primera evaluación',72,133);d.font='21px Arial';d.fillText(`Modelo ${model} | 55 minutos | Sin calculadora | 10 puntos`,72,176);if(!sol){d.fillText('Nombre: __________________________________  Fecha: ______________',72,218);d.fillText('Justifica los pasos. Trabaja en los reales. Reserva 5 minutos para revisar.',72,256)}d.strokeStyle='#777';d.beginPath();d.moveTo(72,274);d.lineTo(1168,274);d.stroke();d.fillStyle='#444';d.font='18px Arial';d.fillText(`Ciencias y Mates · Temas 1–3 | Página ${page}`,72,1692);return c}
async function examPages(){
  const pages=[]
  for(const ids of [[0,1],[2,3],[4,5],[6,7]]){
    const c=pageBase(pages.length+1,false),d=c.getContext('2d')
    let y=312
    for(const gi of ids){
      const g=groups[gi]
      d.fillStyle='#222'
      d.font='bold 25px Arial'
      d.fillText(`${g.title}  (${g.points} ${g.points==='1'?'punto':'puntos'} · ${g.time} min)`,76,y+25)
      y+=48
      for(const [j,slot] of g.slots.entries()){
        const q=chosen[slot], im=await loadImage(q.image)
        d.font='24px Arial'
        d.fillText(String.fromCharCode(97+j)+')',76,y+25)
        d.drawImage(im,116,y,1040,q.height*1040/1080)
        y+=gi===2?278:gi===3?450:gi===4?290:gi===5?354:320
      }
    }
    pages.push(c)
  }
  return pages
}
async function solutionPages(){const pages=[];let c=pageBase(1,true),d=c.getContext('2d'),y=305;for(const g of groups){for(let j=0;j<g.slots.length;j++){const q=chosen[g.slots[j]],im=await loadImage(q.solutionImage),h=Math.round(q.solutionHeight*1020/1080);if(y+h+70>1650){pages.push(c);c=pageBase(pages.length+1,true);d=c.getContext('2d');y=305}d.fillStyle='black';d.font='bold 23px Arial';d.fillText(`${g.title} · ${String.fromCharCode(97+j)})`,76,y+25);y+=42;d.drawImage(im,110,y,1020,h);y+=h+28}}pages.push(c);return pages}
// Small, dependency-free PDF writer. Pages are high-resolution JPEG images.
function pdfBlob(pages){const enc=new TextEncoder(),chunks=[],offsets=[0];let size=0;const put=a=>{if(typeof a==='string')a=enc.encode(a);chunks.push(a);size+=a.length};const obj=(n,body)=>{offsets[n]=size;put(`${n} 0 obj\n`);put(body);put('\nendobj\n')};put('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_,i)=>`${3+i*3} 0 R`).join(' ')}] >>`);pages.forEach((c,i)=>{const n=3+i*3,raw=atob(c.toDataURL('image/jpeg',.94).split(',')[1]),bytes=Uint8Array.from(raw,ch=>ch.charCodeAt(0));obj(n,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.276 841.89] /Resources << /XObject << /Im ${n+1} 0 R >> >> /Contents ${n+2} 0 R >>`);offsets[n+1]=size;put(`${n+1} 0 obj\n<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`);put(bytes);put('\nendstream\nendobj\n');const content='q\n595.276 0 0 841.89 0 0 cm\n/Im Do\nQ\n';obj(n+2,`<< /Length ${enc.encode(content).length} >>\nstream\n${content}endstream`)});const start=size,count=3+pages.length*3;put(`xref\n0 ${count}\n0000000000 65535 f \n`);for(let n=1;n<count;n++)put(String(offsets[n]).padStart(10,'0')+' 00000 n \n');put(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF`);return new Blob(chunks,{type:'application/pdf'})}
async function download(sol){
  if(busy)return
  busy=true
  document.querySelectorAll('button,input').forEach(b=>b.disabled=true)
  notice('Preparando el PDF…','wait')
  try{
    const blob=pdfBlob(await (sol?solutionPages():examPages()))
    const url=URL.createObjectURL(blob),a=document.createElement('a')
    a.href=url
    a.download=(sol?'soluciones_':'simulacro_')+model+'.pdf'
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(()=>URL.revokeObjectURL(url),60000)
    notice('Descarga solicitada · '+a.download)
  }catch(e){notice('No se pudo crear el PDF. Vuelve a intentarlo.','error')}
  finally{
    busy=false
    document.querySelectorAll('button,input').forEach(b=>b.disabled=false)
  }
}
$('new').onclick=()=>{
  let n
  do{n=1+crypto.getRandomValues(new Uint32Array(1))[0]%999999}while(n===Number(model))
  select(n)
}
$('exam').onclick=()=>download(false)
$('sol').onclick=()=>download(true)
document.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  if(busy)return
  const n=Number($('code').value)
  if(n>0&&n<=999999)select(n)
  else notice('Introduce un código del 1 al 999999.','error')
}
select(1)
