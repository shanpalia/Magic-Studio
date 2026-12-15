const canvas=document.getElementById('previewCanvas'),ctx=canvas.getContext('2d'),stage=document.getElementById('canvasStage'),dropArea=document.getElementById('canvasWrap');let photo=null,originalPhoto=null,enhancedPhoto=null,upscaleCompare=false,bgImage=null,bg='#ffffff',gradient=null,transparent=false,zoom=1,compare=false,hasCutout=false;const retouch={brightness:100,contrast:100,saturation:100,warmth:0};let expandRatio='original',expandColor='#ffffff',upscaleFactor=1;
const empty=document.getElementById('emptyState');
function draw(){if(!photo)return;const displayPhoto=upscaleCompare&&enhancedPhoto?originalPhoto:photo;const w=displayPhoto.naturalWidth||displayPhoto.width,h=displayPhoto.naturalHeight||displayPhoto.height;let outW=w,outH=h;if(expandRatio!=='original'){const [rw,rh]=expandRatio.split(':').map(Number),base=Math.max(w,h),ratio=rw/rh;if(ratio>=1){outW=Math.round(base);outH=Math.round(base/ratio)}else{outH=Math.round(base);outW=Math.round(base*ratio)}}const requestedPixels=outW*outH,allowedFactor=Math.max(1,Math.sqrt(24000000/requestedPixels)),actualFactor=Math.min(upscaleFactor,allowedFactor);outW=Math.round(outW*actualFactor);outH=Math.round(outH*actualFactor);const availableW=Math.max(100,stage.clientWidth||700),availableH=Math.max(100,stage.clientHeight||500),fit=Math.min(availableW/outW,availableH/outH,325/outH);canvas.width=outW;canvas.height=outH;canvas.style.width=Math.max(1,Math.round(outW*fit*zoom))+'px';canvas.style.height=Math.max(1,Math.round(outH*fit*zoom))+'px';canvas.style.transform='none';ctx.clearRect(0,0,outW,outH);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';if(bgImage&&!compare){ctx.drawImage(bgImage,0,0,outW,outH)}else if(!transparent&&!compare){if(gradient){const g=ctx.createLinearGradient(0,0,outW,outH);g.addColorStop(0,'#60a5fa');g.addColorStop(1,'#a78bfa');ctx.fillStyle=g}else{ctx.fillStyle=expandRatio!=='original'?expandColor:bg}ctx.fillRect(0,0,outW,outH)}const scale=Math.min(outW/w,outH/h),photoW=w*scale,photoH=h*scale,x=(outW-photoW)/2,y=(outH-photoH)/2;ctx.save();const warm=Math.abs(retouch.warmth);ctx.filter=`brightness(${retouch.brightness}%) contrast(${retouch.contrast}%) saturate(${retouch.saturation}%) sepia(${retouch.warmth>0?warm:0}%) hue-rotate(${retouch.warmth<0?Math.round(retouch.warmth*.16):0}deg)`;ctx.drawImage(displayPhoto,x,y,photoW,photoH);ctx.restore();const dim=document.getElementById('expandDimensions');if(dim)dim.textContent=`Canvas: ${outW} × ${outH} px`;const up=document.getElementById('upscaleDimensions');if(up){const capped=actualFactor<upscaleFactor;up.textContent=`${outW} × ${outH} px${capped?' (limited for memory safety)':''}`}}
function loadImage(file,callback){if(!file)return;if(!file.type.startsWith('image/')){alert('Please choose an image file (JPG, PNG or WEBP).');return}const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{callback(img);URL.revokeObjectURL(url)};img.onerror=()=>{URL.revokeObjectURL(url);alert('This image could not be opened. Please try another file.')};img.src=url}
function openPhoto(file){loadImage(file,img=>{photo=img;originalPhoto=img;enhancedPhoto=null;upscaleCompare=false;document.getElementById('frameCompare').hidden=true;hasCutout=false;resetRetouch(false);empty.hidden=true;canvas.hidden=false;dropArea.classList.add('has-image');bgImage=null;compare=false;zoom=1;document.getElementById('zoomLabel').textContent='100%';draw();document.getElementById('removeBgBtn').scrollIntoView({behavior:'smooth',block:'center'});document.getElementById('removeBgBtn').focus({preventScroll:true});document.querySelector('.remove-card').classList.add('remove-focus');})}
document.getElementById('imageInput').addEventListener('change',e=>{openPhoto(e.target.files[0]);e.target.value=''});
['dragenter','dragover'].forEach(name=>dropArea.addEventListener(name,e=>{e.preventDefault();e.stopPropagation();dropArea.classList.add('drag-over')}));
['dragleave','dragend','drop'].forEach(name=>dropArea.addEventListener(name,e=>{e.preventDefault();e.stopPropagation();if(name!=='dragleave'||!dropArea.contains(e.relatedTarget))dropArea.classList.remove('drag-over')}));
dropArea.addEventListener('drop',e=>{const files=[...e.dataTransfer.files],file=files.find(f=>f.type.startsWith('image/'));if(file)openPhoto(file);else alert('Please drop an image file (JPG, PNG or WEBP).')});
document.addEventListener('dragover',e=>e.preventDefault());document.addEventListener('drop',e=>e.preventDefault());
document.querySelectorAll('.swatch').forEach(b=>b.addEventListener('click',()=>{bg=b.dataset.color;gradient=null;bgImage=null;transparent=false;stage.style.background='';draw();document.getElementById('colorHex').textContent=bg.toUpperCase()}));
document.getElementById('customColor').addEventListener('input',e=>{bg=e.target.value;gradient=null;bgImage=null;transparent=false;stage.style.background='';document.getElementById('colorHex').textContent=bg.toUpperCase();draw()});
document.getElementById('transparentBtn').addEventListener('click',()=>{transparent=true;gradient=null;bgImage=null;draw();stage.style.background='repeating-conic-gradient(#eee 0% 25%,#fff 0% 50%) 50% / 18px 18px'});
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===b));['color','gradient','image'].forEach(n=>document.getElementById(n+'Panel').hidden=n!==b.dataset.tab)}));
document.querySelectorAll('[data-gradient]').forEach(b=>b.addEventListener('click',()=>{gradient=b.dataset.gradient;bgImage=null;transparent=false;stage.style.background='';draw()}));
document.getElementById('bgInput').addEventListener('change',e=>loadImage(e.target.files[0],img=>{bgImage=img;transparent=false;draw()}));
document.getElementById('compareBtn').addEventListener('click',()=>{compare=!compare;draw();document.getElementById('compareBtn').textContent=compare?'Show edit':'⇄ Compare'});
document.getElementById('downloadBtn').addEventListener('click',()=>{
 if(!photo){alert('Please upload a photo first.');return}
 const format=document.getElementById('downloadFormat').value;
 const exportCanvas=document.createElement('canvas');
 exportCanvas.width=canvas.width;exportCanvas.height=canvas.height;
 const exportCtx=exportCanvas.getContext('2d');
 if(format==='transparent'){
  if(!hasCutout){alert('Transparent PNG ke liye pehle AI Background Remover chalayein.');return}
  exportCtx.drawImage(canvas,0,0);
 }else{
  if(format==='jpg'&&transparent){exportCtx.fillStyle='#ffffff';exportCtx.fillRect(0,0,exportCanvas.width,exportCanvas.height);}
  exportCtx.drawImage(canvas,0,0);
 }
 const mime=format==='jpg'?'image/jpeg':'image/png';
 exportCanvas.toBlob(blob=>{
  if(!blob){alert('Image export nahi ho paya. Dobara koshish karein.');return}
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.download=format==='jpg'?'my-studio-edit.jpg':format==='transparent'?'my-studio-transparent.png':'my-studio-edit.png';
  a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 },mime,0.94);
});
document.getElementById('zoomIn').onclick=()=>{zoom=Math.min(zoom+.1,2);document.getElementById('zoomLabel').textContent=Math.round(zoom*100)+'%';draw()};document.getElementById('zoomOut').onclick=()=>{zoom=Math.max(.5,zoom-.1);document.getElementById('zoomLabel').textContent=Math.round(zoom*100)+'%';draw()};window.addEventListener('resize',()=>{if(photo)draw()});
const removeBtn=document.getElementById('removeBgBtn'),removeStatus=document.getElementById('removeStatus');
let removeBackgroundFn=null;
removeBtn.addEventListener('click',async()=>{
 if(!photo){removeStatus.textContent='Please upload a photo first.';return}
 removeBtn.disabled=true;document.querySelector('.remove-card').classList.remove('remove-focus');removeBtn.textContent='Preparing AI model…';removeStatus.textContent='Loading the higher-quality AI model. First use may take longer.';
 try{
  if(!removeBackgroundFn){
   const module=await import('https://esm.sh/@imgly/background-removal@1.7.0');
   removeBackgroundFn=module.removeBackground||module.default;
  }
  const sourceCanvas=document.createElement('canvas');
  sourceCanvas.width=photo.naturalWidth||photo.width;sourceCanvas.height=photo.naturalHeight||photo.height;
  sourceCanvas.getContext('2d').drawImage(photo,0,0,sourceCanvas.width,sourceCanvas.height);
  const sourceBlob=await new Promise((resolve,reject)=>sourceCanvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Could not prepare image.')),'image/png'));
  removeBtn.textContent='Removing background…';
  const result=await removeBackgroundFn(sourceBlob,{model:'large',device:'gpu',output:{format:'image/png',quality:1,type:'foreground'},progress:(key,current,total)=>{
   const pct=total?Math.round(current/total*100):0;
   removeStatus.textContent=(key&&key.startsWith('fetch:')?'Downloading AI model':'Processing image')+' · '+pct+'%';
  }});
  const resultUrl=URL.createObjectURL(result),cutout=new Image();
  cutout.onload=()=>{
   try{
    const clean=document.createElement('canvas');clean.width=cutout.naturalWidth;clean.height=cutout.naturalHeight;
    const cleanCtx=clean.getContext('2d',{willReadFrequently:true});cleanCtx.drawImage(cutout,0,0);
    const pixels=cleanCtx.getImageData(0,0,clean.width,clean.height),data=pixels.data;
    // Reduce faint semi-transparent background haze/shadows while retaining stronger subject edges.
    for(let i=3;i<data.length;i+=4){const a=data[i];if(a<105)data[i]=0;else if(a<210)data[i]=Math.min(255,Math.round((a-105)*255/105));}
    cleanCtx.putImageData(pixels,0,0);
    const cleanedUrl=clean.toDataURL('image/png'),cleaned=new Image();
    cleaned.onload=()=>{photo=cleaned;hasCutout=true;document.querySelector('.remove-card').classList.remove('remove-focus');bgImage=null;transparent=true;gradient=null;compare=false;stage.style.background='repeating-conic-gradient(#eee 0% 25%,#fff 0% 50%) 50% / 18px 18px';draw();URL.revokeObjectURL(resultUrl);removeStatus.textContent='Background cleaned. Very fine hair edges may still need manual touch-up.';removeBtn.textContent='✓ Background Removed';removeBtn.disabled=false;};
    cleaned.onerror=()=>{URL.revokeObjectURL(resultUrl);throw new Error('Could not finish transparent image cleanup.');};
    cleaned.src=cleanedUrl;
   }catch(cleanError){URL.revokeObjectURL(resultUrl);throw cleanError;}
  };
  cutout.onerror=()=>{URL.revokeObjectURL(resultUrl);throw new Error('Could not load the processed image.')};
  cutout.src=resultUrl;
 }catch(error){
  removeStatus.textContent='Could not remove background: '+(error&&error.message?error.message:'Please check your internet connection and try again.');
  removeBtn.textContent='✦ Try Again';removeBtn.disabled=false;
 }
});
document.getElementById('aiBtn').onclick=()=>{document.getElementById('aiMessage').textContent='AI background generation is not connected yet. This feature needs an AI image API.'};
function showToolPanel(tool){const retouchOn=tool==='Retouch',expandOn=tool==='Expand',upscaleOn=tool==='Upscale',special=retouchOn||expandOn||upscaleOn;document.getElementById('retouchPanel').hidden=!retouchOn;document.getElementById('expandPanel').hidden=!expandOn;document.getElementById('upscalePanel').hidden=!upscaleOn;document.querySelectorAll('#colorPanel,#gradientPanel,#imagePanel,.remove-card,.ai-card,.tabs').forEach(el=>el.hidden=special);document.querySelector('.panel-title h2').textContent=tool;document.querySelector('.settings>.muted').hidden=special;}
function resetRetouch(redraw=true){Object.assign(retouch,{brightness:100,contrast:100,saturation:100,warmth:0});[['retouchBrightness','brightnessValue',100,'%'],['retouchContrast','contrastValue',100,'%'],['retouchSaturation','saturationValue',100,'%'],['retouchWarmth','warmthValue',0,'']].forEach(([id,out,val,unit])=>{const input=document.getElementById(id);if(input){input.value=val;document.getElementById(out).textContent=val+unit}});if(redraw)draw()}
[['retouchBrightness','brightnessValue','brightness','%'],['retouchContrast','contrastValue','contrast','%'],['retouchSaturation','saturationValue','saturation','%'],['retouchWarmth','warmthValue','warmth','']].forEach(([id,out,key,unit])=>{const input=document.getElementById(id);input.addEventListener('input',()=>{retouch[key]=Number(input.value);document.getElementById(out).textContent=input.value+unit;draw()})});
document.getElementById('resetRetouchBtn').addEventListener('click',()=>resetRetouch());
document.querySelectorAll('.tool').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tool').forEach(x=>x.classList.toggle('active',x===b));const isRetouch=b.dataset.tool==='Retouch';showToolPanel(b.dataset.tool);document.getElementById('toolHeading').textContent=b.dataset.tool;document.querySelector('.canvas-head small').textContent=b.dataset.tool==='Retouch'?'Fine-tune light and color':b.dataset.tool==='Expand'?'Add space around your photo':'Make your image stand out'});document.querySelectorAll('.expand-ratio').forEach(b=>b.addEventListener('click',()=>{expandRatio=b.dataset.ratio;document.querySelectorAll('.expand-ratio').forEach(x=>x.classList.toggle('active',x===b));draw()}));
document.getElementById('expandColor').addEventListener('input',e=>{expandColor=e.target.value;document.getElementById('expandColorHex').textContent=expandColor.toUpperCase();draw()});
document.getElementById('resetExpandBtn').addEventListener('click',()=>{expandRatio='original';expandColor='#ffffff';document.getElementById('expandColor').value=expandColor;document.getElementById('expandColorHex').textContent='#FFFFFF';document.querySelectorAll('.expand-ratio').forEach(b=>b.classList.toggle('active',b.dataset.ratio==='original'));draw()});
let selectedUpscaleTarget=2560;
document.querySelectorAll('.upscale-option').forEach(b=>b.addEventListener('click',()=>{
 selectedUpscaleTarget=Number(b.dataset.target);
 document.querySelectorAll('.upscale-option').forEach(x=>{
  const active=x===b;x.classList.toggle('active',active);x.setAttribute('aria-pressed',String(active));
 });
}));
let esrganSession=null,esrganOrt=null;
const ESRGAN_MODEL_URL='https://huggingface.co/thisismert/real-esrgan-onnx/resolve/main/onnx/realesr-general-x4v3_fp16.onnx';
const ESRGAN_CACHE_DB='my-studio-model-cache',ESRGAN_CACHE_STORE='models',ESRGAN_CACHE_KEY='realesr-general-x4v3-fp16-v1';
function openModelCache(){
 return new Promise((resolve,reject)=>{
  if(!('indexedDB' in window)){reject(new Error('IndexedDB unavailable'));return}
  const request=indexedDB.open(ESRGAN_CACHE_DB,1);
  request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains(ESRGAN_CACHE_STORE))request.result.createObjectStore(ESRGAN_CACHE_STORE)};
  request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error||new Error('Model cache open failed'));
 });
}
async function getCachedModel(){
 const db=await openModelCache();
 try{return await new Promise((resolve,reject)=>{const tx=db.transaction(ESRGAN_CACHE_STORE,'readonly'),req=tx.objectStore(ESRGAN_CACHE_STORE).get(ESRGAN_CACHE_KEY);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error)})}
 finally{db.close()}
}
async function saveCachedModel(buffer){
 const db=await openModelCache();
 try{await new Promise((resolve,reject)=>{const tx=db.transaction(ESRGAN_CACHE_STORE,'readwrite');tx.objectStore(ESRGAN_CACHE_STORE).put(buffer,ESRGAN_CACHE_KEY);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Cache save failed'))})}
 finally{db.close()}
}
let upscaleProgressValue=0;
function setUpscaleProgress(label,percent=null){
 const wrap=document.getElementById('upscaleProgressWrap'),txt=document.getElementById('upscaleProgressText'),pct=document.getElementById('upscaleProgressPercent'),fill=document.getElementById('upscaleProgressFill');
 if(!wrap)return;
 wrap.hidden=false;
 if(label)txt.textContent=label;
 if(percent!==null){
  upscaleProgressValue=Math.max(upscaleProgressValue,Math.min(100,Math.max(0,percent)));
  const value=Math.round(upscaleProgressValue);
  pct.textContent=value+'%';fill.style.width=value+'%';fill.classList.remove('indeterminate');
 }else{
  pct.textContent=Math.round(upscaleProgressValue)+'%';fill.style.width=Math.max(2,upscaleProgressValue)+'%';fill.classList.remove('indeterminate');
 }
}
async function loadEsrgan(){
 if(esrganSession)return;
 setUpscaleProgress('Preparing image enhancement',3);
 if(!window.ort){
  await new Promise((resolve,reject)=>{
   const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/ort.min.js';
   s.onload=resolve;s.onerror=()=>reject(new Error('Processing engine load nahi hua. Internet check karein.'));document.head.appendChild(s);
  });
 }
 esrganOrt=window.ort;
 esrganOrt.env.wasm.wasmPaths='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/';
 esrganOrt.env.wasm.numThreads=1;
 let modelBuffer=null;
 try{
  modelBuffer=await getCachedModel();
  if(modelBuffer)setUpscaleProgress('AI model ready',25);
 }catch(cacheReadError){modelBuffer=null;}
 if(!modelBuffer){
  setUpscaleProgress('Downloading AI model for first use',5);
  const response=await fetch(ESRGAN_MODEL_URL);
  if(!response.ok)throw new Error('Model download nahi ho paya.');
  const totalBytes=Number(response.headers.get('content-length'))||0;
  if(response.body&&response.body.getReader){
   const reader=response.body.getReader(),chunks=[];let received=0;
   while(true){
    const part=await reader.read();if(part.done)break;
    chunks.push(part.value);received+=part.value.length;
    if(totalBytes)setUpscaleProgress('Downloading AI model',5+(received/totalBytes*20));
   }
   const bytes=new Uint8Array(received);let offset=0;
   for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
   modelBuffer=bytes.buffer;
  }else{
   modelBuffer=await response.arrayBuffer();
   setUpscaleProgress('Downloading AI model',25);
  }
  try{await saveCachedModel(modelBuffer);setUpscaleProgress('AI model saved for next time',25)}catch(cacheWriteError){setUpscaleProgress('AI model ready',25)}
 }
 setUpscaleProgress('Preparing enhancement engine',28);
 try{
  if(navigator.gpu){
   esrganSession=await esrganOrt.InferenceSession.create(modelBuffer,{executionProviders:['webgpu']});
   setUpscaleProgress('Enhancement engine ready',35);
  }
 }catch(gpuError){esrganSession=null;}
 if(!esrganSession){
  setUpscaleProgress('Preparing enhancement engine',32);
  esrganSession=await esrganOrt.InferenceSession.create(modelBuffer,{executionProviders:['wasm']});
 }

}
async function runRealEsrgan(source){
 await loadEsrgan();
 const sourceW=source.naturalWidth||source.width,sourceH=source.naturalHeight||source.height;
 // Work at one quarter of the requested output size to keep browser memory bounded.
 const targetLong=selectedUpscaleTarget,workW=Math.max(4,Math.round(sourceW*targetLong/Math.max(sourceW,sourceH)/4)),workH=Math.max(4,Math.round(sourceH*targetLong/Math.max(sourceW,sourceH)/4));
 const w=workW,h=workH;
 const output=document.createElement('canvas');output.width=w*4;output.height=h*4;
 const outCtx=output.getContext('2d',{willReadFrequently:true});
 const inputCanvas=document.createElement('canvas');inputCanvas.width=w;inputCanvas.height=h;
 const inCtx=inputCanvas.getContext('2d',{willReadFrequently:true});inCtx.imageSmoothingEnabled=true;inCtx.imageSmoothingQuality='high';inCtx.drawImage(source,0,0,w,h);
 const tile=256;
 const inputName=esrganSession.inputNames[0],outputName=esrganSession.outputNames[0];
 const total=Math.ceil(w/tile)*Math.ceil(h/tile);let done=0;
 for(let y=0;y<h;y+=tile){
  for(let x=0;x<w;x+=tile){
   const tw=Math.min(tile,w-x),th=Math.min(tile,h-y);
   const pixels=inCtx.getImageData(x,y,tw,th).data;
   const tensorData=new Float32Array(3*tw*th);
   for(let i=0,p=0;i<pixels.length;i+=4,p++){tensorData[p]=pixels[i]/255;tensorData[tw*th+p]=pixels[i+1]/255;tensorData[2*tw*th+p]=pixels[i+2]/255;}
   const tensor=new esrganOrt.Tensor('float32',tensorData,[1,3,th,tw]);
   const result=await esrganSession.run({[inputName]:tensor});
   const out=result[outputName],arr=out.data,ow=tw*4,oh=th*4,rgba=new Uint8ClampedArray(ow*oh*4);
   for(let p=0,q=0;p<ow*oh;p++,q+=4){rgba[q]=Math.max(0,Math.min(255,Math.round(arr[p]*255)));rgba[q+1]=Math.max(0,Math.min(255,Math.round(arr[ow*oh+p]*255)));rgba[q+2]=Math.max(0,Math.min(255,Math.round(arr[2*ow*oh+p]*255)));rgba[q+3]=255;}
   outCtx.putImageData(new ImageData(rgba,ow,oh),x*4,y*4);
   done++;setUpscaleProgress('Enhancing image · '+done+'/'+total+' parts',35+(done/total*64));
  }
 }
 return await new Promise((resolve,reject)=>output.toBlob(b=>b?resolve(b):reject(new Error('Enhanced image export nahi hua.')),'image/png'));
}
document.getElementById('applyUpscaleBtn').addEventListener('click',async()=>{
 if(!photo){alert('Please upload a photo first.');return}
 const btn=document.getElementById('applyUpscaleBtn'),status=document.getElementById('upscaleStatus');
 btn.disabled=true;btn.textContent='Processing…';upscaleProgressValue=0;setUpscaleProgress('Preparing image',1);
 try{
  const blob=await runRealEsrgan(photo),url=URL.createObjectURL(blob),enhanced=new Image();
  enhanced.onload=()=>{photo=enhanced;enhancedPhoto=enhanced;upscaleCompare=false;document.getElementById('frameCompare').hidden=false;document.getElementById('frameBefore').setAttribute('aria-pressed','false');document.getElementById('frameBefore').classList.remove('active');document.getElementById('frameAfter').setAttribute('aria-pressed','true');document.getElementById('frameAfter').classList.add('active');upscaleFactor=1;hasCutout=false;draw();URL.revokeObjectURL(url);setUpscaleProgress('Complete',100);btn.textContent='Upscale Photo';btn.disabled=false;};
  enhanced.onerror=()=>{URL.revokeObjectURL(url);throw new Error('Enhanced photo load nahi hui.')};
  enhanced.src=url;
 }catch(error){setUpscaleProgress('Could not finish: '+(error.message||'Try a smaller image.'));btn.textContent='Upscale Photo';btn.disabled=false;}
});
document.getElementById('frameBefore').addEventListener('click',()=>{if(!enhancedPhoto)return;upscaleCompare=true;document.getElementById('frameBefore').setAttribute('aria-pressed','true');document.getElementById('frameBefore').classList.add('active');document.getElementById('frameAfter').setAttribute('aria-pressed','false');document.getElementById('frameAfter').classList.remove('active');draw();});
document.getElementById('frameAfter').addEventListener('click',()=>{if(!enhancedPhoto)return;upscaleCompare=false;document.getElementById('frameBefore').setAttribute('aria-pressed','false');document.getElementById('frameBefore').classList.remove('active');document.getElementById('frameAfter').setAttribute('aria-pressed','true');document.getElementById('frameAfter').classList.add('active');draw();});
document.getElementById('resetUpscaleBtn').addEventListener('click',()=>{if(originalPhoto){photo=originalPhoto;enhancedPhoto=null;upscaleCompare=false;document.getElementById('frameCompare').hidden=true;hasCutout=false;}upscaleFactor=1;document.getElementById('compareUpscaleBtn').textContent='⇄ Compare Original';draw();document.getElementById('upscaleStatus').textContent='Original photo restored.';document.getElementById('applyUpscaleBtn').textContent='Upscale Photo'});
