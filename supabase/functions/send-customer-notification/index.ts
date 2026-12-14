import { createClient } from "https://esm.sh/@supabase/supabase-js@2.81.1";

const headers = {
 "Access-Control-Allow-Origin":Deno.env.get("CUSTOMER_ALLOWED_ORIGIN") || "https://kntraders.com",
 "Access-Control-Allow-Headers":"authorization,x-client-info,apikey,content-type",
 "Access-Control-Allow-Methods":"POST,OPTIONS",
 "Content-Type":"application/json","Cache-Control":"no-store","X-Content-Type-Options":"nosniff",
};
const escape = (value:unknown) => String(value ?? "").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]!));
const money = (value:unknown) => {
 const number=Number(value);
 return Number.isFinite(number)&&number>=0?number.toLocaleString("en-IN",{style:"currency",currency:"INR"}):"Quote required";
};
Deno.serve(async(req:Request)=>{
 const reply=(status:number,body:Record<string,unknown>)=>new Response(JSON.stringify(body),{status,headers});
 if(req.method==="OPTIONS")return new Response(null,{headers});
 if(req.method!=="POST")return reply(405,{error:"Use POST."});
 try{
  const url=Deno.env.get("SUPABASE_URL"),serviceKey=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const auth=req.headers.get("authorization");
  if(!url || !serviceKey)return reply(503,{error:"Notification service unavailable."});
  if(!auth?.startsWith("Bearer "))return reply(401,{error:"Authentication required."});
  const token=auth.slice(7);
  const serviceRequest=token===serviceKey;
  // Human callers read with their own JWT so booking RLS enforces workspace
  // access. Only an exact internal service-role token gets a privileged client.
  const userClient=createClient(url,serviceRequest?serviceKey:Deno.env.get("SUPABASE_ANON_KEY") || "",{global:{headers:{Authorization:auth}},auth:{persistSession:false,autoRefreshToken:false}});
  let userId:string|null=null;
  if(!serviceRequest) {
   const {data:{user},error:authError}=await userClient.auth.getUser();
   if(authError || !user)return reply(401,{error:"Authentication required."});
   userId=user.id;
  }
  const text=await req.text();
  if(new TextEncoder().encode(text).length>32768)return reply(413,{error:"Request too large."});
  let body:Record<string,unknown>;
  try{body=JSON.parse(text);}catch{return reply(400,{error:"Invalid request."});}
  const requested=body?.booking as Record<string,unknown> | undefined;
  if(!requested || typeof requested.id!=="string" || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(requested.id) || !["accepted","declined"].includes(String(body.status)))return reply(400,{error:"Invalid notification request."});
  const {data:booking,error:bookingError}=await userClient.from("bookings")
   .select("id,name,email,phone,address,city,state,pincode,preferred_date,preferred_time,scrap_items,total_estimate,status")
   .eq("id",requested.id).maybeSingle();
  if(bookingError)return reply(503,{error:"Booking could not be loaded."});
  if(!booking && !serviceRequest)return reply(403,{error:"Booking access required."});
  if(!booking || booking.status!==body.status)return reply(409,{error:"Save the booking decision before sending its notification."});
  if(!booking.email)return reply(200,{accepted:false,reason:"no_email"});
  const custom=typeof body.customMessage==="string"?body.customMessage.trim().slice(0,1200):"";
  if(custom && !serviceRequest) {
   const {data:canSendCustom,error:roleError}=await userClient.rpc("has_role",{_user_id:userId,_role:"admin"});
   if(roleError || canSendCustom!==true)return reply(403,{error:"Administrator access is required for a custom message."});
  }
  const key=Deno.env.get("RESEND_API_KEY");
  const from=Deno.env.get("CUSTOMER_FROM_EMAIL") || Deno.env.get("BOOKING_FROM_EMAIL");
  if(!key || !from || /@resend\.dev\b/i.test(from))return reply(503,{error:"A verified notification sender must be configured."});
  const statusText=booking.status==="accepted"?"Accepted for coordination":"Unable to proceed";
  const message=custom || (booking.status==="accepted"
   ? "Our team has accepted your enquiry for coordination. We will discuss and confirm collection arrangements separately."
   : "We cannot proceed with this request at the moment. Please contact our team to discuss alternatives.");
  const items=Array.isArray(booking.scrap_items)?booking.scrap_items.slice(0,100):[];
  const rows=items.map((item:Record<string,unknown>)=>{
   const quantity=Number(item.quantity ?? item.weight);
   const rate=Number(item.rate),priced=item.rate!==null && !item.quote_required && Number.isFinite(rate) && rate>0;
   const unit=typeof item.unit==="string"?item.unit:"kg";
   return "<tr><td>"+escape(item.material || item.category)+"</td><td>"+escape(Number.isFinite(quantity)?quantity:"To confirm")+" "+escape(unit)+"</td><td>"+(priced?escape(money(rate))+"/"+escape(unit):"Quote required")+"</td><td>"+(priced&&Number.isFinite(quantity)?escape(money(quantity*rate)):"Quote required")+"</td></tr>";
  }).join("");
  const date=new Date(booking.preferred_date+"T12:00:00+05:30");
  const requestedDate=Number.isFinite(date.getTime())?date.toLocaleDateString("en-IN",{timeZone:"Asia/Kolkata"}):"To confirm";
  const html='<div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;color:#182330"><img src="https://kntraders.com/kn-traders-logo.png" alt="KN TRADERS" width="160"><h1>KN TRADERS</h1><h2>'+escape(statusText)+'</h2><p>'+escape(message).replace(/\n/g,"<br>")+'</p><h3>Your enquiry</h3><p>'+escape(booking.name)+'<br>'+escape(booking.address)+'<br>'+escape([booking.city,booking.state,booking.pincode].filter(Boolean).join(", "))+'</p><p>Requested date: '+escape(requestedDate)+'<br>Requested time: '+escape(booking.preferred_time)+'</p><table style="width:100%;text-align:left"><thead><tr><th>Material</th><th>Quantity</th><th>Indicative rate</th><th>Estimate</th></tr></thead><tbody>'+rows+'</tbody></table><p>Indicative total for priced items: '+escape(money(booking.total_estimate))+'</p><p>This is an enquiry update, not a binding purchase quotation or confirmed pickup appointment. Inspection, final price, payment and transport arrangements require separate confirmation.</p><p><a href="tel:+919497871067">Call +91 9497871067</a> · KN TRADERS, Pattambi, Kerala</p></div>';
  const payload={from,to:[booking.email],subject:"KN TRADERS enquiry update: "+statusText,html};
  const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(JSON.stringify(payload)));
  const fingerprint=Array.from(new Uint8Array(hash),byte=>byte.toString(16).padStart(2,"0")).join("");
  const response=await fetch("https://api.resend.com/emails",{
   method:"POST",headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json","Idempotency-Key":"booking-"+fingerprint},
   body:JSON.stringify(payload),signal:AbortSignal.timeout(10000),
  });
  const receipt=await response.json();
  if(!response.ok || typeof receipt.id!=="string" || !receipt.id)return reply(502,{error:"Email provider did not accept the notification."});
  return reply(200,{accepted:true});
 }catch{
  console.error("Customer notification could not be confirmed; no customer details logged.");
  return reply(503,{error:"Notification could not be confirmed. Please retry from the admin dashboard."});
 }
});
