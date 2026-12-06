import type {GameState} from '../types';
import type {SavedResult} from './storage';

const TOKEN_KEY='vidiyal-admin-session';
const LOCAL_ROWS_KEY='vidiyal-local-report-rows';
const LOCAL_PERIOD_KEY='vidiyal-local-report-period';
const LOCAL_REVOKED_KEY='vidiyal-local-revoked-tokens';
const isLocal=import.meta.env.DEV;

export type ReportPeriod={id:string;started_at:string};
export type ReportRow={id:string;participant_name:string;picked_number:number;assigned_employee_name:string;assigned_employee_id:string;created_at:string;client_token?:string};
export type CurrentReport={period:ReportPeriod|null;rows:ReportRow[]};
export const reportingConfigured=true;
export const localAdminCredentials=isLocal?'Username: admin · Password: test-only':'';

function localPeriod():ReportPeriod{const saved=localStorage.getItem(LOCAL_PERIOD_KEY);if(saved)return JSON.parse(saved) as ReportPeriod;const period={id:crypto.randomUUID(),started_at:new Date().toISOString()};localStorage.setItem(LOCAL_PERIOD_KEY,JSON.stringify(period));return period}
function localRows(){try{return JSON.parse(localStorage.getItem(LOCAL_ROWS_KEY)??'[]') as ReportRow[]}catch{return[]}}
async function request<T>(path:string,init:RequestInit={}):Promise<T>{const response=await fetch(path,{credentials:'same-origin',...init,headers:{'Content-Type':'application/json',...(init.headers??{})}});const body=await response.json().catch(()=>null) as {message?:string}|T|null;if(!response.ok)throw new Error(body&&typeof body==='object'&&'message' in body&&body.message?body.message:'The reporting request failed.');return body as T}

export async function recordReveal(state:GameState,revealToken:string){
 if(!state.employee||!state.detectedNumber)return;
 if(isLocal){const rows=localRows();const existing=rows.find(row=>row.picked_number===state.detectedNumber);if(existing&&!existing.client_token)existing.client_token=revealToken;if(!existing)rows.push({id:crypto.randomUUID(),participant_name:state.participantName,picked_number:state.detectedNumber,assigned_employee_id:state.employee.employeeId,assigned_employee_name:state.employee.employeeName,created_at:new Date().toISOString(),client_token:revealToken});localStorage.setItem(LOCAL_ROWS_KEY,JSON.stringify(rows));return}
 try{await request('/api/report',{method:'POST',body:JSON.stringify({participantName:state.participantName,pickedNumber:state.detectedNumber,assignedEmployeeId:state.employee.employeeId,revealToken})})}catch(error){console.warn('The reveal was shown, but its admin report entry could not be saved.',error)}
}

export async function revealWasReset(saved:SavedResult){if(isLocal){if(!saved.revealToken)return false;const revoked=JSON.parse(localStorage.getItem(LOCAL_REVOKED_KEY)??'[]') as string[];return revoked.includes(saved.revealToken)}try{const result=await request<{status:'active'|'revoked'|'unknown'}>('/api/report-status',{method:'POST',body:JSON.stringify({revealToken:saved.revealToken,participantName:saved.participantName,pickedNumber:saved.confirmedNumber,assignedEmployeeId:saved.employeeId})});return result.status==='revoked'}catch(error){console.warn('Unable to check whether this reveal was reset.',error);return false}}

export async function signInAdmin(username:string,password:string){
 if(isLocal){if(username!=='admin'||password!=='test-only')throw new Error('Incorrect username or password.');sessionStorage.setItem(TOKEN_KEY,'local');return'local'}
 await request('/api/admin/login',{method:'POST',body:JSON.stringify({username,password})});sessionStorage.setItem(TOKEN_KEY,'authenticated');return'authenticated';
}
export function savedAdminToken(){return sessionStorage.getItem(TOKEN_KEY)??''}
export async function signOutAdmin(){sessionStorage.removeItem(TOKEN_KEY);if(!isLocal)await request('/api/admin/logout',{method:'POST'})}
export async function getCurrentReport(_token:string):Promise<CurrentReport>{if(isLocal)return{period:localPeriod(),rows:localRows()};return request('/api/admin/report')}
export async function startNewReportPeriod(_token:string){if(isLocal){localStorage.setItem(LOCAL_PERIOD_KEY,JSON.stringify({id:crypto.randomUUID(),started_at:new Date().toISOString()}));localStorage.setItem(LOCAL_ROWS_KEY,'[]');return}await request('/api/admin/new-period',{method:'POST'})}
export async function resetReportRow(id:string,_token:string){if(isLocal){const rows=localRows();const selected=rows.find(row=>row.id===id);if(selected?.client_token){const revoked=JSON.parse(localStorage.getItem(LOCAL_REVOKED_KEY)??'[]') as string[];localStorage.setItem(LOCAL_REVOKED_KEY,JSON.stringify([...new Set([...revoked,selected.client_token])]))}localStorage.setItem(LOCAL_ROWS_KEY,JSON.stringify(rows.filter(row=>row.id!==id)));return}await request('/api/admin/reset-result',{method:'POST',body:JSON.stringify({id})})}
