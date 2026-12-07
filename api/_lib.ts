import {createHash,createHmac,timingSafeEqual} from 'node:crypto';
import {neon} from '@neondatabase/serverless';
import type {VercelRequest,VercelResponse} from '@vercel/node';

const COOKIE='vidiyal_admin';
const databaseUrl=process.env.DATABASE_URL??'';
const db=databaseUrl?neon(databaseUrl):null;
let schemaReady:Promise<void>|null=null;

export function json(response:VercelResponse,status:number,body:unknown){response.status(status).json(body)}
export function requireMethod(request:VercelRequest,response:VercelResponse,method:string){if(request.method!==method){json(response,405,{message:'Method not allowed.'});return false}return true}
export function database(){if(!db)throw new Error('DATABASE_URL is not configured.');return db}
export async function ensureSchema(){if(schemaReady)return schemaReady;schemaReady=(async()=>{const sql=database();await sql`create table if not exists report_periods (id uuid primary key default gen_random_uuid(), started_at timestamptz not null default now())`;await sql`create table if not exists reveal_results (id uuid primary key default gen_random_uuid(), report_period_id uuid not null references report_periods(id), participant_name text not null, picked_number integer not null check (picked_number between 1 and 89), assigned_employee_id text not null, assigned_employee_name text not null, created_at timestamptz not null default now())`;await sql`alter table reveal_results add column if not exists client_token_hash text`;await sql`alter table reveal_results add column if not exists revoked_at timestamptz`;await sql`alter table reveal_results drop constraint if exists reveal_results_picked_number_check`;await sql`alter table reveal_results add constraint reveal_results_picked_number_check check (picked_number between 1 and 89)`;await sql`create unique index if not exists reveal_results_period_number on reveal_results(report_period_id,picked_number) where revoked_at is null`;await sql`create index if not exists reveal_results_client_token_hash on reveal_results(client_token_hash)`})();return schemaReady}
export async function currentPeriod(){const sql=database();let rows=await sql`select id,started_at from report_periods order by started_at desc limit 1`;if(!rows.length)rows=await sql`insert into report_periods default values returning id,started_at`;return rows[0] as {id:string;started_at:string}}

function equal(a:string,b:string){const left=Buffer.from(a);const right=Buffer.from(b);return left.length===right.length&&timingSafeEqual(left,right)}
export function revealTokenHash(token:string){return createHash('sha256').update(token).digest('hex')}
function signature(payload:string){return createHmac('sha256',process.env.SESSION_SECRET??'').update(payload).digest('base64url')}
export function credentialsValid(username:string,password:string){const expectedUser=process.env.ADMIN_USERNAME??'';const expectedPassword=process.env.ADMIN_PASSWORD??'';return Boolean(expectedUser&&expectedPassword&&equal(username,expectedUser)&&equal(password,expectedPassword))}
export function sessionCookie(){const payload=Buffer.from(JSON.stringify({expires:Date.now()+8*60*60*1000})).toString('base64url');return `${payload}.${signature(payload)}`}
export function setSession(response:VercelResponse,token:string,maxAge=28800){response.setHeader('Set-Cookie',`${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`)}
export function isAdmin(request:VercelRequest){const token=request.cookies?.[COOKIE];if(!token||!process.env.SESSION_SECRET)return false;const[payload,sig]=token.split('.');if(!payload||!sig||!equal(signature(payload),sig))return false;try{return Number((JSON.parse(Buffer.from(payload,'base64url').toString()) as {expires:number}).expires)>Date.now()}catch{return false}}
export function requireAdmin(request:VercelRequest,response:VercelResponse){if(!isAdmin(request)){json(response,401,{message:'Administrator sign-in required.'});return false}return true}
