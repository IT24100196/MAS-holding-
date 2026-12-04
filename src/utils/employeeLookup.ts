import type {Employee} from '../types';
export const findEmployee=(records:Employee[],number:number)=>records.find(r=>r.number===number);
export const namesMatch=(a:string,b:string)=>a.trim().localeCompare(b.trim(),undefined,{sensitivity:'base'})===0;
