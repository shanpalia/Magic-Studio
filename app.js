const canvas=document.getElementById('previewCanvas'),ctx=canvas.getContext('2d'),stage=document.getElementById('canvasStage'),dropArea=document.getElementById('canvasWrap');let photo=null,bgImage=null,bg='#ffffff',gradient=null,transparent=false,zoom=1,compare=false;
const empty=document.getElementById('emptyState');
function draw(){if(!photo)return;const maxW=900,maxH=650,s=Math.min(maxW/photo.width,maxH/photo.height,1);canvas.width=Math.round(photo.width*s);canvas.height=Math.round(photo.height*s);canvas.style.width=(canvas.width*zoom)+'px';canvas.style.height=(canvas.height*zoom)+'px';ctx.clearRect(0,0,canvas.width,canvas.height);if(bgImage&&!compare){ctx.drawImage(bgImage,0,0,canvas.width,canvas.height)}else if(!transparent&&!compare){if(gradient){const g=ctx.createLinearGradient(0,0,canvas.width,canvas.height);g.addColorStop(0,'#60a5fa');g.addColorStop(1,'#a78bfa');ctx.fillStyle=g}else{ctx.fillStyle=bg}ctx.fillRect(0,0,canvas.width,canvas.height)}ctx.drawImage(photo,0,0,canvas.width,canvas.height)}
function loadImage(file,callback){if(!file)return;if(!file.type.startsWith('image/')){alert('Please choose an image file (JPG, PNG or WEBP).');return}const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{callback(img);URL.revokeObjectURL(url)};img.onerror=()=>{URL.revokeObjectURL(url);alert('This image could not be opened. Please try another file.')};img.src=url}
function openPhoto(file){loadImage(file,img=>{photo=img;empty.hidden=true;canvas.hidden=false;bgImage=null;compare=false;draw()})}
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
document.getElementById('downloadBtn').addEventListener('click',()=>{if(!photo){alert('Please upload a photo first.');return}const a=document.createElement('a');a.download='my-studio-edit.png';a.href=canvas.toDataURL('image/png');a.click()});
document.getElementById('zoomIn').onclick=()=>{zoom=Math.min(zoom+.1,2);document.getElementById('zoomLabel').textContent=Math.round(zoom*100)+'%';draw()};document.getElementById('zoomOut').onclick=()=>{zoom=Math.max(.5,zoom-.1);document.getElementById('zoomLabel').textContent=Math.round(zoom*100)+'%';draw()};
const removeBtn=document.getElementById('removeBgBtn'),removeStatus=document.getElementById('removeStatus');
let removeBackgroundFn=null;
removeBtn.addEventListener('click',async()=>{
 if(!photo){removeStatus.textContent='Please upload a photo first.';return}
 removeBtn.disabled=true;removeBtn.textContent='Preparing AI model…';removeStatus.textContent='Loading the background-removal AI model. First use may take a while.';
 try{
  if(!removeBackgroundFn){
   const module=await import('https://esm.sh/@bg0/browser@0.1.2');
   removeBackgroundFn=module.removeBackground;
   if(typeof removeBackgroundFn!=='function')throw new Error('BG0 browser model library did not load correctly.');
  }
  const sourceCanvas=document.createElement('canvas');
  sourceCanvas.width=photo.naturalWidth||photo.width;sourceCanvas.height=photo.naturalHeight||photo.height;
  sourceCanvas.getContext('2d').drawImage(photo,0,0,sourceCanvas.width,sourceCanvas.height);
  const sourceBlob=await new Promise((resolve,reject)=>sourceCanvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Could not prepare image.')),'image/png'));
  removeBtn.textContent='Removing background…';
  const result=await removeBackgroundFn(sourceBlob,{
   quality:'quality',
   onProgress:({progress,message}={})=>{
    const pct=typeof progress==='number'?Math.round(progress*100):null;
    removeStatus.textContent=(message||'Processing image')+(pct!==null?' · '+pct+'%':'');
   }
  });
  if(!result||!result.blob)throw new Error('AI model returned no image.');
  const resultUrl=URL.createObjectURL(result.blob),cutout=new Image();
  cutout.onload=()=>{
   photo=cutout;bgImage=null;transparent=true;gradient=null;compare=false;stage.style.background='repeating-conic-gradient(#eee 0% 25%,#fff 0% 50%) 50% / 18px 18px';draw();URL.revokeObjectURL(resultUrl);
   removeStatus.textContent='Background removed! Choose a new background or download your transparent PNG.';
   removeBtn.textContent='✓ Background Removed';removeBtn.disabled=false;
  };
  cutout.onerror=()=>{URL.revokeObjectURL(resultUrl);throw new Error('Could not load the processed image.')};
  cutout.src=resultUrl;
 }catch(error){
  removeStatus.textContent='Could not remove background: '+(error&&error.message?error.message:'Please check your internet connection and try again.');
  removeBtn.textContent='✦ Try Again';removeBtn.disabled=false;
 }
});
document.getElementById('aiBtn').onclick=()=>{document.getElementById('aiMessage').textContent='AI background generation is not connected yet. This feature needs an AI image API.'};
document.querySelectorAll('.tool').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tool').forEach(x=>x.classList.toggle('active',x===b));document.getElementById('toolHeading').textContent=b.dataset.tool});
