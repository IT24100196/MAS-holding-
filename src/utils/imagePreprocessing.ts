export async function preprocessImage(source:string){
 const image=new Image();image.src=source;await image.decode();
 const longest=Math.max(image.width,image.height);const scale=Math.min(2,Math.max(1,1400/longest));
 const canvas=document.createElement('canvas');canvas.width=Math.round(image.width*scale);canvas.height=Math.round(image.height*scale);
 const ctx=canvas.getContext('2d')!;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,0,canvas.width,canvas.height);
 const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);const histogram=new Uint32Array(256);
 for(let i=0;i<pixels.data.length;i+=4){const gray=Math.round(.299*pixels.data[i]+.587*pixels.data[i+1]+.114*pixels.data[i+2]);histogram[gray]++}
 const total=canvas.width*canvas.height;let low=0,high=255,count=0;while(low<255&&(count+=histogram[low])<total*.03)low++;count=0;while(high>0&&(count+=histogram[high])<total*.03)high--;
 const range=Math.max(32,high-low);for(let i=0;i<pixels.data.length;i+=4){const gray=.299*pixels.data[i]+.587*pixels.data[i+1]+.114*pixels.data[i+2];const contrasted=Math.max(0,Math.min(255,(gray-low)*255/range));pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=contrasted;pixels.data[i+3]=255}
 ctx.putImageData(pixels,0,0);return canvas.toDataURL('image/png');
}
