import {env,project,prefs,json,run} from './engine.mjs';

async function main(){
 const chunks=[];
 let size=0;
 for await(const chunk of process.stdin){
  size+=chunk.length;
  if(size>8*1024*1024)return;
  chunks.push(chunk);
 }
 const input=Buffer.concat(chunks).toString('utf8');
 const event=JSON.parse(input),id=event.session_id;
 if(!['UserPromptSubmit','SessionStart'].includes(event.hook_event_name)||event.agent_id||event.agent_type)return;
 if(typeof id!=='string'||!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id))return;
 if(env.CODEX_THREAD_ID&&env.CODEX_THREAD_ID!==id)return;
 const p=project(event.cwd),mode=json(prefs)[p.dir.toLowerCase()];
 if(mode!=='solo'&&!(mode==='pilot'&&p.name==='ai-collab'))return;
 const args=mode==='solo'?['--solo','hook','Codex']:['hook','Codex'];
 const out=run('local/task-memory.mjs',args,{input,cwd:p.dir,timeout:6000,env:{...env,CODEX_THREAD_ID:id}});
 if(!out)return;
 const extra=JSON.parse(out).hookSpecificOutput;
 if(extra?.hookEventName===event.hook_event_name&&typeof extra.additionalContext==='string')
  process.stdout.write(JSON.stringify({hookSpecificOutput:{hookEventName:event.hook_event_name,additionalContext:extra.additionalContext}}));
}
// A missing project, malformed event or unavailable memory must never block a user prompt.
main().catch(()=>{});
