function imageDataUrl(canvas:HTMLCanvasElement){return canvas.toDataURL('image/png')}

export async function preprocessImages(source:string){
 const image=new Image();image.src=source;await image.decode();
 // Remove the scanner edges where printed borders and nearby numbers confuse OCR.
 const cropWidth=image.width*.78,cropHeight=image.height*.78;
 const sourceX=(image.width-cropWidth)/2,sourceY=(image.height-cropHeight)/2;
 const scale=Math.min(2.5,Math.max(1,1400/Math.max(cropWidth,cropHeight)));
 const width=Math.round(cropWidth*scale),height=Math.round(cropHeight*scale);
 const original=document.createElement('canvas');original.width=width;original.height=height;
 const originalContext=original.getContext('2d')!;originalContext.imageSmoothingEnabled=true;originalContext.imageSmoothingQuality='high';originalContext.drawImage(image,sourceX,sourceY,cropWidth,cropHeight,0,0,width,height);
 const grayscale=document.createElement('canvas');grayscale.width=width;grayscale.height=height;
 const grayContext=grayscale.getContext('2d')!;grayContext.drawImage(original,0,0);
 const pixels=grayContext.getImageData(0,0,width,height);const histogram=new Uint32Array(256);
 for(let i=0;i<pixels.data.length;i+=4){const gray=Math.round(.299*pixels.data[i]+.587*pixels.data[i+1]+.114*pixels.data[i+2]);histogram[gray]++}
 const total=width*height;let low=0,high=255,count=0;while(low<255&&(count+=histogram[low])<total*.03)low++;count=0;while(high>0&&(count+=histogram[high])<total*.03)high--;
 const range=Math.max(32,high-low);for(let i=0;i<pixels.data.length;i+=4){const gray=.299*pixels.data[i]+.587*pixels.data[i+1]+.114*pixels.data[i+2];const value=Math.max(0,Math.min(255,(gray-low)*255/range));pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=value;pixels.data[i+3]=255}
 grayContext.putImageData(pixels,0,0);
 const binary=document.createElement('canvas');binary.width=width;binary.height=height;
 const binaryContext=binary.getContext('2d')!;const binaryPixels=new ImageData(new Uint8ClampedArray(pixels.data),width,height);
 const normalizedHistogram=new Uint32Array(256);for(let i=0;i<binaryPixels.data.length;i+=4)normalizedHistogram[binaryPixels.data[i]]++;
 let backgroundWeight=0,backgroundSum=0,bestVariance=-1,threshold=145;const normalizedTotal=width*height;let totalSum=0;for(let value=0;value<256;value++)totalSum+=value*normalizedHistogram[value];
 for(let value=0;value<256;value++){backgroundWeight+=normalizedHistogram[value];if(!backgroundWeight)continue;const foregroundWeight=normalizedTotal-backgroundWeight;if(!foregroundWeight)break;backgroundSum+=value*normalizedHistogram[value];const backgroundMean=backgroundSum/backgroundWeight;const foregroundMean=(totalSum-backgroundSum)/foregroundWeight;const variance=backgroundWeight*foregroundWeight*(backgroundMean-foregroundMean)**2;if(variance>bestVariance){bestVariance=variance;threshold=value}}
 for(let i=0;i<binaryPixels.data.length;i+=4){const value=binaryPixels.data[i]>threshold?255:0;binaryPixels.data[i]=binaryPixels.data[i+1]=binaryPixels.data[i+2]=value}
 binaryContext.putImageData(binaryPixels,0,0);
 return[imageDataUrl(binary),imageDataUrl(grayscale),imageDataUrl(original)];
}
