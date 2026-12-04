import type {VercelRequest,VercelResponse} from '@vercel/node';
import allocations from '../src/data/employeeAllocations.json' with {type:'json'};
import {currentPeriod,database,json,requireMethod} from './_lib.js';

export default async function handler(request:VercelRequest,response:VercelResponse){
 if(!requireMethod(request,response,'POST'))return;
 try{const{participantName,pickedNumber,assignedEmployeeId}=request.body??{};const name=String(participantName??'').trim();const number=Number(pickedNumber);const employee=allocations.find(item=>item.number===number&&item.employeeId===assignedEmployeeId);if(!name||name.length>80||!employee){json(response,400,{message:'Invalid report entry.'});return}const period=await currentPeriod();const sql=database();await sql`insert into reveal_results(report_period_id,participant_name,picked_number,assigned_employee_id,assigned_employee_name) values(${period.id},${name},${number},${employee.employeeId},${employee.employeeName}) on conflict(report_period_id,picked_number) do nothing`;json(response,201,{saved:true})}catch(error){console.error(error);json(response,500,{message:'Unable to save this result.'})}
}
