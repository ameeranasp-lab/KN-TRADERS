/** Existing approved public business details. No invented branches or registrations. */
export const businessDetails = {
 name:'KN TRADERS',phone:'+91 9497871067',telephone:'+919497871067',
 whatsapp:'https://wa.me/919497871067',email:'info@kntraders.com',
 location:'Pattambi, Palakkad, Kerala, India',
 hours:{days:'Everyday',time:'10:00 AM – 10:00 PM IST',indiaWindow:['10:00','22:00']},
} as const;
export const preferredTimeSlots = [
 '10:00 AM - 12:00 PM','12:00 PM - 02:00 PM','02:00 PM - 04:00 PM',
 '04:00 PM - 06:00 PM','06:00 PM - 08:00 PM','08:00 PM - 10:00 PM',
] as const;
export function indiaDateKey(now=new Date()) {
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 return ['year','month','day'].map(type=>parts.find(p=>p.type===type)?.value || '').join('-');
}
export function localDateKey(date:Date) {
 return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
}
export function validRequestedDate(date:Date|undefined,now=new Date()):date is Date {
 return !!date && Number.isFinite(date.getTime()) && localDateKey(date)>=indiaDateKey(now);
}
