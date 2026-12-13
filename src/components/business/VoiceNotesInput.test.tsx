import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import Voice from './VoiceNotesInput';
class Speech {
 static latest:Speech;lang='';continuous=false;interimResults=false;
 onstart:(()=>void)|null=null;onend:(()=>void)|null=null;onerror:((event:{error:string})=>void)|null=null;onresult:((event:{results:{transcript:string}[][]})=>void)|null=null;
 constructor(){Speech.latest=this;}
 start=vi.fn(()=>this.onstart?.());stop=vi.fn(()=>this.onend?.());abort=vi.fn();
}
afterEach(()=>{cleanup();delete (window as unknown as {SpeechRecognition?:unknown}).SpeechRecognition;});
it.each([['en','en-IN'],['hi','hi-IN'],['ml','ml-IN']] as const)('sets %s speech locale and returns an editable transcript only on speech results',(language,locale)=>{
 Object.defineProperty(window,'SpeechRecognition',{value:Speech,configurable:true});const change=vi.fn();const onListening=vi.fn();
 const {unmount}=render(<Voice language={language} value="Existing notes" onChange={change} disabled={false} onListening={onListening}/>);
 fireEvent.click(screen.getByRole('button',{name:'Speak your requirement'}));
 expect(Speech.latest.lang).toBe(locale);expect(change).not.toHaveBeenCalled();
 Speech.latest.onresult?.({results:[[{transcript:'50 kg copper'}]]});expect(change).toHaveBeenCalledWith('Existing notes\n50 kg copper');
 unmount();expect(Speech.latest.abort).toHaveBeenCalled();
});
it('offers typed entry when speech is unavailable instead of inventing a transcript',()=>{
 const change=vi.fn();render(<Voice language="en" value="" onChange={change} disabled={false} onListening={vi.fn()}/>);fireEvent.click(screen.getByRole('button',{name:'Speak your requirement'}));expect(screen.getByRole('status')).toHaveTextContent('not supported');expect(change).not.toHaveBeenCalled();
});
