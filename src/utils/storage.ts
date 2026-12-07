import type {GameState} from '../types';
export const ALLOCATION_VERSION='executives-2026-v3-88'; const KEY='vidiyal-secret-santa-result';
export type SavedResult={participantName:string;confirmedNumber:number;employeeId:string;completionStatus:true;allocationVersion:string;revealToken?:string};
export function createRevealToken(){return `${crypto.randomUUID()}-${crypto.randomUUID()}`}
export function saveResult(state:GameState,revealToken:string){if(!state.employee||!state.detectedNumber)return;localStorage.setItem(KEY,JSON.stringify({participantName:state.participantName,confirmedNumber:state.detectedNumber,employeeId:state.employee.employeeId,completionStatus:true,allocationVersion:ALLOCATION_VERSION,revealToken}));}
export function loadResult(){try{const value=JSON.parse(localStorage.getItem(KEY)??'null') as SavedResult|null;return value?.allocationVersion===ALLOCATION_VERSION&&value?.completionStatus?value:null}catch{return null}}
export function addRevealToken(saved:SavedResult,revealToken:string){const next={...saved,revealToken};localStorage.setItem(KEY,JSON.stringify(next));return next}
export function clearResult(){localStorage.removeItem(KEY);}
