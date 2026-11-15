import { StrictMode } from 'react';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ rows:[] as Record<string,unknown>[],tables:[] as string[],channels: [] as {topic:string; callback?:()=>void; subscribed:boolean;table?:string}[] }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (table:string) => {
      mocks.tables.push(table);
      const query:any = {};
      for (const key of ['select','gte','lte','order','range','eq']) query[key]=()=>query;
      query.then=(resolve:any)=>Promise.resolve({data:mocks.rows,error:null}).then(resolve);
      return query;
    },
    channel: (topic:string) => {
      let entry=mocks.channels.find(c=>c.topic===topic);
      if (!entry) {entry={topic,subscribed:false};mocks.channels.push(entry);}
      const record=entry;
      const channel:any={
        on: (_event:any,filter:any,callback:()=>void) => {
          if(record.subscribed) throw new Error('callbacks after subscribe');
          record.callback=callback;record.table=filter.table;return channel;
        },
        subscribe:()=>{record.subscribed=true;return channel;}
      };
      return channel;
    },
    // Deliberately leave the old topic registered to reproduce async cleanup.
    removeChannel:()=>Promise.resolve('ok')
  }
}));
import { useRateHistory } from './useRateHistory';
describe('history subscription lifecycle', () => {
  beforeEach(()=>{mocks.channels.length=0;mocks.tables.length=0;mocks.rows=[];});
  afterEach(()=>cleanup());
  it('supports simultaneous consumers, StrictMode replay and refetch', async () => {
    const {result,unmount}=renderHook(()=>[useRateHistory(),useRateHistory()], {wrapper:StrictMode});
    await waitFor(()=>expect(result.current.every(h=>!h.isLoading)).toBe(true));
    expect(new Set(mocks.channels.map(c=>c.topic)).size).toBe(mocks.channels.length);
    const count=mocks.channels.length;
    await act(async()=>{await result.current[0].refetch();mocks.channels[mocks.channels.length - 1]?.callback?.();});
    expect(mocks.channels.length).toBe(count);
    unmount();
  });
  it('uses only actual grade publications and does not mix grades or fabricate legacy history',async()=>{
    const at=new Date(Date.now()-1000).toISOString();
    mocks.rows=[
      {rate_id:'bright',material:'Copper',grade:'Bare bright',rate:1300,unit:'kg',recorded_at:at,valid_until:null},
      {rate_id:'cable',material:'Copper',grade:'Insulated cable',rate:400,unit:'kg',recorded_at:at,valid_until:null},
    ];
    const {result}=renderHook(()=>useRateHistory());
    await waitFor(()=>expect(result.current.isLoading).toBe(false));
    expect(mocks.tables).toEqual(['rate_publications']);
    expect(mocks.channels[0].table).toBe('rate_publications');
    expect(result.current.history.map(series=>[series.rateId,series.grade,series.data[0].rate])).toEqual([['bright','Bare bright',1300],['cable','Insulated cable',400]]);
    mocks.rows=[];
    await act(async()=>{await result.current.refetch();});
    expect(result.current.history).toEqual([]);
  });
});
