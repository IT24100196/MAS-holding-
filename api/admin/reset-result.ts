import type {VercelRequest,VercelResponse} from '@vercel/node';
import {database,ensureSchema,json,requireAdmin,requireMethod} from '../_lib.js';

export default async function handler(request:VercelRequest,response:VercelResponse){
 if(!requireMethod(request,response,'POST')||!requireAdmin(request,response))return;
 try{await ensureSchema();const id=String(request.body?.id??'');if(!id){json(response,400,{message:'A report row is required.'});return}const sql=database();const rows=await sql`update reveal_results set revoked_at=now() where id=${id} and revoked_at is null returning id`;if(!rows.length){json(response,404,{message:'This report row was not found or was already reset.'});return}json(response,200,{reset:true})}catch(error){console.error(error);json(response,500,{message:'Unable to reset this participant.'})}
}
