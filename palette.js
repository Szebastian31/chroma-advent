/* Palette files made in the browser from doors.js: Procreate .swatches + Adobe .ase + a HEX/RGB list. Nothing to upload. */
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=u=>{let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};
function zipParts(entries){const enc=new TextEncoder(),parts=[],cen=[];let off=0;const now=new Date();
  const dt=((now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1))&0xFFFF,dd=(((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate())&0xFFFF;
  for(const [path,data] of entries){const nm=enc.encode(path),crc=crc32(data),lh=new DataView(new ArrayBuffer(30));
    [[0,0x04034b50,4],[4,20,2],[6,0x0800,2],[8,0,2],[10,dt,2],[12,dd,2],[14,crc,4],[18,data.length,4],[22,data.length,4],[26,nm.length,2],[28,0,2]].forEach(([o,v,s])=>s===4?lh.setUint32(o,v,true):lh.setUint16(o,v,true));
    parts.push(lh,nm,data);const ch=new DataView(new ArrayBuffer(46));
    [[0,0x02014b50,4],[4,20,2],[6,20,2],[8,0x0800,2],[10,0,2],[12,dt,2],[14,dd,2],[16,crc,4],[20,data.length,4],[24,data.length,4],[28,nm.length,2],[30,0,2],[32,0,2],[34,0,2],[36,0,2],[38,0,4],[42,off,4]].forEach(([o,v,s])=>s===4?ch.setUint32(o,v,true):ch.setUint16(o,v,true));
    cen.push(ch,nm);off+=30+nm.length+data.length}
  const csz=cen.reduce((s,p)=>s+p.byteLength,0),end=new DataView(new ArrayBuffer(22));
  [[0,0x06054b50,4],[8,entries.length,2],[10,entries.length,2],[12,csz,4],[16,off,4]].forEach(([o,v,s])=>s===4?end.setUint32(o,v,true):end.setUint16(o,v,true));
  return[...parts,...cen,end]}
const zip=e=>new Blob(zipParts(e),{type:"application/zip"});
async function zipBytes(e){return new Uint8Array(await zip(e).arrayBuffer())}
function hsb(h){const[r,g,b]=hex(h).map(v=>v/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let hu=0;
  if(d){hu=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;hu/=6;if(hu<0)hu+=1}return{hue:hu,saturation:mx?d/mx:0,brightness:mx}}
// Procreate .swatches is a zip holding Swatches.json
function procreateSwatches(title,sw){const j=[{name:title,swatches:sw.map(([,h])=>({...hsb(h),alpha:1,colorSpace:0}))}];
  return zipBytes([["Swatches.json",new TextEncoder().encode(JSON.stringify(j))]])}
// Adobe Swatch Exchange (.ase): big-endian, one named group of RGB colours
function ase(title,sw){const parts=[],u16=v=>{const b=new DataView(new ArrayBuffer(2));b.setUint16(0,v);return new Uint8Array(b.buffer)},u32=v=>{const b=new DataView(new ArrayBuffer(4));b.setUint32(0,v);return new Uint8Array(b.buffer)},
  f32=v=>{const b=new DataView(new ArrayBuffer(4));b.setFloat32(0,v);return new Uint8Array(b.buffer)},name=s=>{const out=[u16(s.length+1)];for(const ch of s)out.push(u16(ch.charCodeAt(0)));out.push(u16(0));return out},
  cat=a=>{const n=a.reduce((s,x)=>s+x.length,0),o=new Uint8Array(n);let p=0;for(const x of a){o.set(x,p);p+=x.length}return o};
  const block=(type,body)=>{parts.push(u16(type),u32(body.length),body)};
  block(0xC001,cat(name(title)));
  sw.forEach(([nm,h])=>{const[r,g,b]=hex(h);block(0x0001,cat([...name(nm),new TextEncoder().encode("RGB "),f32(r/255),f32(g/255),f32(b/255),u16(2)]))});
  block(0xC002,new Uint8Array(0));
  return cat([new TextEncoder().encode("ASEF"),u16(1),u16(0),u32(sw.length+2),...parts])}
const palSlug=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/&/g,"and").replace(/[^A-Za-z0-9]+/g,"");
async function palZip(d){const n=String(d.d).padStart(2,"0"),title=`Chroma Advent · Door ${n} · ${d.title}`,base=`ChromaAdvent_Door${n}_${palSlug(d.title)}`;
  const sw=d.pal.map((h,i)=>[`${n}-${i+1} ${h}`,h]);
  const txt=[title,"",...d.pal.map((h,i)=>`${i+1}. ${h}   RGB ${hex(h).join(", ")}`),"","Procreate: open the .swatches file on your iPad (AirDrop or Files) and it lands in your palettes.",
    "Illustrator / Photoshop / InDesign: Swatches panel → menu → Open Swatch Library → Other Library → choose the .ase file.","","Free for personal use · #ChromaAdvent"].join("\n");
  return zip([[`${base}/${base}.swatches`,await procreateSwatches(title,sw)],[`${base}/${base}.ase`,ase(title,sw)],[`${base}/colours.txt`,new TextEncoder().encode(txt)]])}
