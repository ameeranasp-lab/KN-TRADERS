import { StrictMode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ channels: [] as {topic:string; callback?:()=>void; subscribed:boolean}[] }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: () => {
      const query:any = {};
      for (const key of ['select','gte','lte','order','range','eq']) query[key]=()=>query;
      query.then=(resolve:any)=>Promise.resolve({data:[],error:null}).then(resolve);
      return query;
    },
    channel: (topic:string) => {
      let entry=mocks.channels.find(c=>c.topic===topic);
      if (!entry) {entry={topic,subscribed:false};mocks.channels.push(entry);}
      const record=entry;
      const channel:any={
        on: (_event:any,_filter:any,callback:()=>void) => {
          if(record.subscribed) throw new Error('callbacks after subscribe');
          record.callback=callback;return channel;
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
  beforeEach(()=>{mocks.channels.length=0;});
  it('supports simultaneous consumers, StrictMode replay and refetch', async () => {
    const {result,unmount}=renderHook(()=>[useRateHistory(),useRateHistory()], {wrapper:StrictMode});
    await waitFor(()=>expect(result.current.every(h=>!h.isLoading)).toBe(true));
    expect(new Set(mocks.channels.map(c=>c.topic)).size).toBe(mocks.channels.length);
    const count=mocks.channels.length;
    await act(async()=>{await result.current[0].refetch();mocks.channels[mocks.channels.length - 1]?.callback?.();});
    expect(mocks.channels.length).toBe(count);
    unmount();
  });
});
