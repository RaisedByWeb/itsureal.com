// The dedication is drawn and encoded on the listener's device. The note is never sent to the API.
export async function exportStory(source, note, progress) {
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) throw Error("This browser can share the personalized link or download the studio film.");
  const canvas=document.createElement("canvas");
  canvas.width=720;canvas.height=1280;
  const g=canvas.getContext("2d");
  const video=document.createElement("video");
  video.playsInline=true;video.preload="auto";
  const ctx=new AudioContext();
  const output=ctx.createMediaStreamDestination();
  const sound=ctx.createMediaElementSource(video);
  sound.connect(output);
  const stream=canvas.captureStream(24);
  for(const track of output.stream.getAudioTracks()) stream.addTrack(track);
  const mime=["video/mp4;codecs=avc1,mp4a.40.2","video/mp4","video/webm;codecs=vp9,opus","video/webm"].find(s=>MediaRecorder.isTypeSupported(s));
  let frame, timeout;
  try {
    if (!mime) throw Error("This browser supports link sharing and the original MP4 download.");
    const recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:3500000});
    const chunks=[];
    const finished=new Promise((resolve,reject)=>{
      recorder.ondataavailable=e=>{if(e.data.size) chunks.push(e.data);};
      recorder.onerror=e=>reject(e.error || Error("Recording failed."));
      video.onerror=()=>reject(Error("The film could not be loaded."));
      recorder.onstop=()=>resolve(new Blob(chunks,{type:recorder.mimeType}));
      video.onended=()=>{if(recorder.state!=="inactive")recorder.stop();};
      timeout=setTimeout(()=>reject(Error("The export paused. Keep this page visible and try again.")),45000);
    });
    const lines=[];
    g.font="italic 40px Georgia, serif";
    let line="";
    for (const ch of [...note]) {
      if (ch==="\n" || (line && g.measureText(line+ch).width>565)) {lines.push(line);line="";}
      if(ch!=="\n") line+=ch;
    }
    if(line) lines.push(line);
    function draw() {
      if(video.readyState>=2){
        g.drawImage(video,0,0,720,1280);
        const height=lines.length*52+24;
        g.fillStyle="rgba(21,9,13,.80)";g.fillRect(46,1080-height,628,height);
        g.textAlign="center";g.textBaseline="top";g.fillStyle="#fff0df";g.direction="inherit";
        lines.forEach((text,i)=>g.fillText(text,360,1092-height+52*i,600));
        progress(Math.min(99,Math.round(video.currentTime/15*100)));
      }
      frame=requestAnimationFrame(draw);
    }
    video.src=source;
    await Promise.race([Promise.all([ctx.resume(),video.play()]),finished]);
    draw();recorder.start(250);
    return await finished;
  } finally {
    clearTimeout(timeout);cancelAnimationFrame(frame);
    video.pause();video.removeAttribute("src");video.load();
    for(const t of stream.getTracks()) t.stop();
    sound.disconnect();await ctx.close();
  }
}
