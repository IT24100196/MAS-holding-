import {useCallback,useEffect,useRef,useState} from 'react';

export function useCamera(){
 const videoRef=useRef<HTMLVideoElement>(null);
 const streamRef=useRef<MediaStream>();
 const[error,setError]=useState('');
 const[active,setActive]=useState(false);
 const[zoom,setZoomState]=useState(1);
 const zoomRef=useRef(1);
 const setZoom=useCallback((value:number)=>{const next=Math.min(3,Math.max(1,value));zoomRef.current=next;setZoomState(next)},[]);
 const stop=useCallback(()=>{streamRef.current?.getTracks().forEach(t=>t.stop());streamRef.current=undefined;setActive(false)},[]);
 const start=useCallback(async()=>{stop();setError('');setZoom(1);try{const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}},audio:false});streamRef.current=stream;if(videoRef.current){videoRef.current.srcObject=stream;await videoRef.current.play();setActive(true)}}catch{setError('Camera access is unavailable. You can still choose a photo from your device.')}},[setZoom,stop]);
 useEffect(()=>stop,[stop]);
 const capture=()=>{const v=videoRef.current;if(!v||!v.videoWidth||!v.clientWidth||!v.clientHeight)return null;const videoRatio=v.videoWidth/v.videoHeight;const frameRatio=v.clientWidth/v.clientHeight;let sourceWidth:number,sourceHeight:number;if(videoRatio>frameRatio){sourceHeight=v.videoHeight;sourceWidth=sourceHeight*frameRatio}else{sourceWidth=v.videoWidth;sourceHeight=sourceWidth/frameRatio}sourceWidth/=zoomRef.current;sourceHeight/=zoomRef.current;const sourceX=(v.videoWidth-sourceWidth)/2;const sourceY=(v.videoHeight-sourceHeight)/2;const outputScale=Math.min(1,1600/Math.max(sourceWidth,sourceHeight));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(sourceWidth*outputScale));c.height=Math.max(1,Math.round(sourceHeight*outputScale));c.getContext('2d')!.drawImage(v,sourceX,sourceY,sourceWidth,sourceHeight,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.94)};
 return{videoRef,start,stop,capture,error,active,zoom,setZoom};
}
