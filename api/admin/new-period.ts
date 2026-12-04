import type {VercelRequest,VercelResponse} from '@vercel/node';
import {database,ensureSchema,json,requireAdmin,requireMethod} from '../_lib.js';
export default async function handler(request:VercelRequest,response:VercelResponse){if(!requireMethod(request,response,'POST')||!requireAdmin(request,response))return;try{await ensureSchema();const sql=database();const rows=await sql`insert into report_periods default values returning id,started_at`;json(response,201,{period:rows[0]})}catch(error){console.error(error);json(response,500,{message:'Unable to start a new report period.'})}}
