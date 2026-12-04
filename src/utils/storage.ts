import type {GameState} from '../types';
export const ALLOCATION_VERSION='placeholder-2026-v1'; const KEY='vidiyal-secret-santa-result';
export function saveResult(state:GameState){if(!state.employee||!state.detectedNumber)return; localStorage.setItem(KEY,JSON.stringify({participantName:state.participantName,confirmedNumber:state.detectedNumber,employeeId:state.employee.employeeId,completionStatus:true,allocationVersion:ALLOCATION_VERSION}));}
export function loadResult(){try{const value=JSON.parse(localStorage.getItem(KEY)??'null'); return value?.allocationVersion===ALLOCATION_VERSION&&value?.completionStatus?value:null;}catch{return null;}}
export function clearResult(){localStorage.removeItem(KEY);}
