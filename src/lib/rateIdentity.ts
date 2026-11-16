export function rateIdentityKey(material:string,grade='',unit='kg') {
 return JSON.stringify([material.trim().toLocaleLowerCase('en-IN'),grade.trim().toLocaleLowerCase('en-IN'),unit.trim().toLowerCase()]);
}
export function rateLabel(rate:{material:string;grade?:string;unit?:string}) {
 return [rate.material,rate.grade?.trim(),rate.unit].filter(Boolean).join(' · ');
}
