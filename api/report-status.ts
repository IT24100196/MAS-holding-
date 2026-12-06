import type {VercelRequest,VercelResponse} from '@vercel/node';
import {database,json,requireMethod,revealTokenHash} from './_lib.js';

export default async function handler(request:VercelRequest,response:VercelResponse){
 if(!requireMethod(request,response,'POST'))return;
 try{const sql=database();const{revealToken,participantName,pickedNumber,assignedEmployeeId}=request.body??{};const token=String(revealToken??'');const hash=token?revealTokenHash(token):'';const name=String(participantName??'').trim();const number=Number(pickedNumber);const employeeId=String(assignedEmployeeId??'');if(!hash&&!name){json(response,200,{status:'unknown'});return}const rows=await sql`select revoked_at from reveal_results where client_token_hash=${hash} or (${Boolean(name&&Number.isInteger(number)&&employeeId)} and participant_name=${name} and picked_number=${Number.isInteger(number)?number:0} and assigned_employee_id=${employeeId}) order by case when client_token_hash=${hash} then 0 else 1 end,created_at desc limit 1`;if(rows.length){json(response,200,{status:rows[0].revoked_at?'revoked':'active'});return}json(response,200,{status:'unknown'})}catch(error){console.error(error);json(response,500,{message:'Unable to check this reveal.'})}
}
