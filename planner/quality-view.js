import {architectureSnapshot} from './architecture.js?v=1';
let revision='',image=null,controller=null,job=null,timer=null,enabled=false,epoch=0;
const button=()=>document.querySelector('#quality-light');
function label(text){const b=button();if(b){b.textContent=text;b.setAttribute('aria-pressed',String(enabled));}}
function cancel(){epoch++;clearTimeout(timer);controller?.abort();}
export function updateQuality(svg,state){
 if(svg.id!=='plan')return;
 const key=JSON.stringify(state);
 if(key!==revision){revision=key;image=null;cancel();}
 if(image&&enabled){svg.querySelector('image')?.setAttribute('href',image);return;}
 if(enabled){label('Детальный свет · подготовка');clearTimeout(timer);timer=setTimeout(run,900);}
}
async function run(){
 cancel();const ticket=epoch;if(!enabled)return;
 if(job){try{await job;}catch{}if(!enabled||ticket!==epoch)return;}
 const key=revision,abort=new AbortController();controller=abort;
 job=(async()=>{
  try{
   const {renderStudioQuality}=await import('./quality-renderer.js');if(abort.signal.aborted)return;
   const snapshot=architectureSnapshot();if(!snapshot)return;
   const rendered=await renderStudioQuality(snapshot,{width:matchMedia('(max-width:700px)').matches?700:900,samples:matchMedia('(max-width:700px)').matches?32:64,signal:abort.signal,onProgress:(n,total)=>label('Свет · '+Math.round(n/total*100)+'%')});
   if(key!==revision||abort.signal.aborted)return;image=rendered;
   document.querySelector('#plan.volume image')?.setAttribute('href',image);label('Детальный свет включён');
  }catch(error){if(error.name!=='AbortError'){enabled=false;label('Повторить детальный свет');console.warn('Detailed lighting unavailable',error.message);}}
 })();await job;job=null;
}
export function toggleQuality(redraw){enabled=!enabled;cancel();label(enabled?'Детальный свет · подготовка':'Детальный свет');redraw();}
window.addEventListener('pagehide',cancel);
