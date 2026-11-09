import { useState } from 'react';
import freight from '@/assets/business/freight.webp.asset.json';
import kerala from '@/assets/business/kerala.webp.asset.json';

export const businessPhotos = { freight, kerala };
export default function BusinessPhoto({ property=false, className='', eager=false }: {property?:boolean;className?:string;eager?:boolean}) {
  const [failed,setFailed]=useState(false);
  if(failed)return <div className={`${className} bg-secondary flex items-center justify-center text-secondary-foreground`} role="img" aria-label={property?'Kerala property photograph unavailable':'Freight photograph unavailable'}><span className="p-6 text-sm">{property?'Property enquiries':'Transport coordination'}</span></div>;
  return <img src={property?kerala.url:freight.url} alt={property?'Traditional Kerala house beside water and coconut palms; illustrative stock photo':'Freight trailer at a warehouse entrance; illustrative stock photo, not our fleet'} width={property?1080:1600} height={property?1080:1067} loading={eager?'eager':'lazy'} fetchPriority={eager?'high':'auto'} decoding="async" className={className} onError={()=>setFailed(true)}/>;
}