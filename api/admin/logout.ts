import type {VercelRequest,VercelResponse} from '@vercel/node';
import {json,requireMethod,setSession} from '../_lib.js';
export default function handler(request:VercelRequest,response:VercelResponse){if(!requireMethod(request,response,'POST'))return;setSession(response,'',0);json(response,200,{signedOut:true})}
