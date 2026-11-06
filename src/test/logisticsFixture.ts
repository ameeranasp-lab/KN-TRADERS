import type { LogisticsCapabilities } from '../lib/logisticsCapabilities';
/** Synthetic automated-test data only. Never publish this as KN TRADERS operational evidence. */
export function logisticsFixture(now=Date.now()):LogisticsCapabilities {
 const verifiedAt=new Date(now-86400000).toISOString(),validUntil=new Date(now+86400000).toISOString();
 const approval={approved:true as const,verifiedAt,evidence:'Synthetic test fixture, not business evidence'};
 return {schemaVersion:1,revision:'synthetic-test-only',publishedAt:verifiedAt,
  tiers:[{id:'fixture-lcv',name:'Synthetic LCV (test only)',payloadKg:1500,...approval}],
  lanes:[{id:'fixture-lane',originPin:'679303',destinationPin:'682001',tierIds:['fixture-lcv'],transitMinDays:2,transitMaxDays:4,distanceKm:200,distanceSource:'Synthetic test road distance',status:'listed',validUntil,sourceLabel:'Synthetic test lane, not actual partner coverage',...approval}],
  rates:[{id:'fixture-rate',laneId:'fixture-lane',tierId:'fixture-lcv',minWeightKgExclusive:0,maxWeightKgInclusive:1500,baseMinINR:1000,baseMaxINR:1200,perKmMinINR:10,perKmMaxINR:12,minimumChargeINR:1500,validFrom:verifiedAt,validUntil,inclusions:'Synthetic freight fixture',exclusions:'Synthetic extra-charge fixture',...approval}],
  fleet:[],testimonials:[],metrics:[],
 };
}
