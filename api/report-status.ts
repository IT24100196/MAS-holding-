import type {VercelRequest,VercelResponse} from '@vercel/node';
import {database,ensureSchema,json,requireMethod,revealTokenHash} from './_lib.js';

export default async function handler(request:VercelRequest,response:VercelResponse){
 if(!requireMethod(request,response,'POST'))return;
 try{await ensureSchema();const sql=database();const{revealToken,participantName,pickedNumber,assignedEmployeeId}=request.body??{};const token=String(revealToken??'');if(token){const hash=revealTokenHash(token);const tokenRows=await sql`select revoked_at from reveal_results where client_token_hash=${hash} order by created_at desc limit 1`;if(tokenRows.length){json(response,200,{status:tokenRows[0].revoked_at?'revoked':'active'});return}}const name=String(participantName??'').trim();const number=Number(pickedNumber);const employeeId=String(assignedEmployeeId??'');if(name&&Number.isInteger(number)&&employeeId){const legacyRows=await sql`select revoked_at from reveal_results where participant_name=${name} and picked_number=${number} and assigned_employee_id=${employeeId} order by created_at desc limit 1`;if(legacyRows.length){json(response,200,{status:legacyRows[0].revoked_at?'revoked':'active'});return}}json(response,200,{status:'unknown'})}catch(error){console.error(error);json(response,500,{message:'Unable to check this reveal.'})}
}
