import qrCode from "./vendor/qrcode.mjs";
const scenes = {"fight":"in-your-shade","accelerate":"surface-cover","scared-of-the-dark":"playback-cover"};

function wrap(ctx, value, maxWidth) {
  const rows = [];
  for (const paragraph of value.split(/\r?\n/)) {
    let row = "";
    for (const word of paragraph.split(/\s+/)) {
      const next = row ? row+" "+word : word;
      if (ctx.measureText(next).width <= maxWidth) {row=next;continue;}
      if (row) rows.push(row);
      row="";
      for (const char of word) {
        if (row && ctx.measureText(row+char).width > maxWidth) {rows.push(row);row="";}
        row+=char;
      }
    }
    rows.push(row);
  }
  return rows;
}

export async function makeStory({note,title,url,slug}) {
  const img=new Image();
  img.src=new URL("./assets/studio/"+scenes[slug]+".webp",import.meta.url);
  await img.decode();
  const canvas=document.createElement("canvas");
  canvas.width=1080;canvas.height=1920;
  const ctx=canvas.getContext("2d");
  ctx.fillStyle="#170f10";ctx.fillRect(0,0,1080,1920);
  ctx.drawImage(img,0,0,1080,1080);
  const gradient=ctx.createLinearGradient(0,750,0,1082);
  gradient.addColorStop(0,"transparent");gradient.addColorStop(1,"#170f10");
  ctx.fillStyle=gradient;ctx.fillRect(0,750,1080,332);
  ctx.fillStyle="#ffb09b";ctx.font="34px sans-serif";ctx.fillText("U R E A L",70,1010);
  ctx.fillStyle="#fff2e6";ctx.font="bold 76px Georgia";ctx.fillText(title,70,1110,945);
  const rtl=/^[^\p{L}]*[\u0590-\u08ff]/u.test(note);
  ctx.direction=rtl?"rtl":"ltr";ctx.textAlign=rtl?"right":"left";
  let size=60,rows;
  const text=note.replace(/\s+/g," ").trim();
  do {ctx.font=size+"px sans-serif";rows=wrap(ctx,text,935);if(rows.length*size*1.27<=390) break;size-=3;} while(size>=30);
  rows.forEach((line,i)=>ctx.fillText(line,rtl?1010:70,1220+i*size*1.27));
  ctx.direction="ltr";ctx.textAlign="left";
  const qr=qrCode(0,"M");qr.addData(url);qr.make();
  const n=qr.getModuleCount(),unit=Math.max(2,Math.floor(300/(n+8))),side=(n+8)*unit,x=70,y=1845-side;
  ctx.fillStyle="#fff";ctx.fillRect(x,y,side,side);ctx.fillStyle="#120f10";
  for(let row=0;row<n;row++)for(let col=0;col<n;col++)if(qr.isDark(row,col))ctx.fillRect(x+(col+4)*unit,y+(row+4)*unit,unit,unit);
  ctx.fillStyle="#f7c3ae";ctx.font="36px Georgia";ctx.fillText("I left a light on for you.",x+side+36,1770,570);
  ctx.font="27px sans-serif";ctx.fillText("itsureal.com",x+side+36,1822);
  return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error("Image export failed")),"image/png"));
}
