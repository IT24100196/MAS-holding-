import type {VercelRequest,VercelResponse} from '@vercel/node';
import {credentialsValid,json,requireMethod,sessionCookie,setSession} from '../_lib.js';
export default function handler(request:VercelRequest,response:VercelResponse){if(!requireMethod(request,response,'POST'))return;const{username,password}=request.body??{};if(!credentialsValid(String(username??''),String(password??''))){json(response,401,{message:'Incorrect username or password.'});return}setSession(response,sessionCookie());json(response,200,{authenticated:true})}
