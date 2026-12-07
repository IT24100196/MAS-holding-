import type {VercelRequest,VercelResponse} from '@vercel/node';
import allocations from '../src/data/employeeAllocations.json' with {type:'json'};
import {currentPeriod,database,ensureSchema,json,requireMethod,revealTokenHash} from './_lib.js';

export default async function handler(request:VercelRequest,response:VercelResponse){
 if(!requireMethod(request,response,'POST'))return;
 try{const{participantName,pickedNumber,assignedEmployeeId,revealToken}=request.body??{};const name=String(participantName??'').trim();const number=Number(pickedNumber);const token=String(revealToken??'');const employee=allocations.find(item=>item.number===number&&item.employeeId===assignedEmployeeId);if(!name||name.length>80||!employee||token.length<36||token.length>200){json(response,400,{message:'Invalid report entry.'});return}if(number===89)await ensureSchema();const period=await currentPeriod();const sql=database();const tokenHash=revealTokenHash(token);await sql`insert into reveal_results(report_period_id,participant_name,picked_number,assigned_employee_id,assigned_employee_name,client_token_hash) values(${period.id},${name},${number},${employee.employeeId},${employee.employeeName},${tokenHash}) on conflict(report_period_id,picked_number) where revoked_at is null do update set client_token_hash=coalesce(reveal_results.client_token_hash,excluded.client_token_hash)`;json(response,201,{saved:true})}catch(error){console.error(error);json(response,500,{message:'Unable to save this result.'})}
}
