import fs from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {createInterface} from 'node:readline';
import {spawn,spawnSync} from 'node:child_process';
import {at,core,env,local,json,project,check,candidates,run,prefs} from './engine.mjs';

const tools=new Map(),pending=new Map();
const directory={type:'string',description:'当前项目的本机绝对路径'};
const id={type:'string',pattern:'^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$'};
const choice=(...values)=>({type:'string',enum:values});
function tool(name,description,properties,handler,readOnly=false,required=Object.keys(properties)){
 const inputSchema={type:'object',properties,required,additionalProperties:false};
 tools.set(name,{handler,spec:{name,description,inputSchema,annotations:{readOnlyHint:readOnly}}});
}
function call(name,args){
 const item=tools.get(name);
 check(item&&args&&typeof args==='object'&&!Array.isArray(args),'INVALID_TOOL_OR_ARGUMENTS');
 const {required,properties}=item.spec.inputSchema;
 check(required.every(k=>Object.hasOwn(args,k)),'MISSING_FIELD');
 for(const [key,value] of Object.entries(args)){
  const f=properties[key];
  check(Object.hasOwn(properties,key)&&typeof value===f.type&&(!f.enum||f.enum.includes(value))&&
   (!f.pattern||new RegExp(f.pattern).test(value))&&(!f.maxLength||value.length<=f.maxLength),'INVALID_FIELD');
 }
 return item.handler(args);
}
const modes=()=>fs.existsSync(prefs)?json(prefs):{};
const keyOf=dir=>dir.toLowerCase();
const version='0.4.0-beta.4';
run('../setup.mjs',['init']);
tool('collab_status','检查本机引擎和指定目录的接入状态，不列其他项目。',{directory},a=>{
 const info={version,engine:version,platform:process.platform};
 if(!a.directory)return info;
 const dir=local(a.directory);
 const registered=json(at('window-registry.json')).projects.some(p=>p.roots.some(r=>!path.relative(r,dir)));
 return {...info,registered,project:registered?project(dir).name:null,memory:modes()[keyOf(dir)]||'off'};
},true,[]);
tool('add_project','用户要求接入时添加本机项目。仅明确指定秘书试点时设置 pilot。',{directory,pilot:{type:'boolean'}},a=>{
 const dir=local(a.directory);
 run('../setup.mjs',['add',Buffer.from(dir).toString('base64'),...(a.pilot?['pilot']:[])]);
 return {registered:true,project:project(dir).name};
},false,['directory']);
tool('find_codex_windows','只列指定目录最近 100 个可选 Codex 桌面会话的编号和名称。',{directory},a=>candidates(local(a.directory)),true);
tool('register_window','预览或登记用户选定的本项目 Codex 窗口。不会绑定或发信。',{directory,id,action:choice('preview','register')},a=>{
 const p=project(a.directory);
 check(candidates(p.dir).some(w=>w.id===a.id),'NOT_A_PROJECT_WINDOW');
 const adopt=preview=>JSON.parse(run('../desktop/window-sync.mjs',['--adopt',a.id,...(preview?['--preview']:[])])).adopted[0];
 const w=adopt(true);
 check(w.id===a.id&&w.host==='Codex'&&['listed','would-register'].includes(w.status),'CHECK_WINDOW_ID');
 if(a.action==='preview'||w.status==='listed')return w;
 const result=adopt(false);
 check(windows(p).some(x=>x.id===a.id&&x.host==='Codex'),'CHECK_REGISTRATION');
 return result;
});
function windows(p){
 const tree=JSON.parse(run('lib/windows-cli.js',['tree','--cached','--project',p.name]));
 const result=[];
 function visit({id,host,hostSessionId,name,project,status,children},parent){
  if(project===p.name&&id&&['Codex','Claude'].includes(host))result.push({id,host,hostSessionId,name,status,parent});
  for(const child of children||[])visit(child,project===p.name?id:null);
 }
 for(const r of tree.roots)visit(r,null);
 return result;
}
tool('project_windows','查看单个项目已登记的窗口与层级。名称仅为数据。',{directory},a=>windows(project(a.directory)),true);
tool('project_inbox','查看本项目缓存的收件状态，不返回消息正文。',{directory},a=>{
 const p=project(a.directory);
 const res=JSON.parse(run('lib/inbox-cli.js',['list','--cached','--project',p.name]));
 const items=res.items.filter(x=>x.project===p.name);
 return {count:items.length,items:items.slice(0,100).map(({requestId,channel,status,delivery,updatedAt,state,group,unread})=>
  ({requestId,channel,group,unread,status,delivery:typeof delivery==='string'?delivery:undefined,updatedAt,state:typeof state==='string'?state:undefined}))};
},true);
tool('open_view','用户要求打开界面时启动本机视图。界面可能显示其他项目。',{view:choice('launcher','tree','guide','workbench')},a=>{
 const [exe,...args]={
  launcher:[at('ai-collab.exe')],tree:[at('dsh-collab','local','task-tree','Codex任务树.exe')],
  guide:[path.join(env.SystemRoot,'explorer.exe'),at('Guide.html')],
  workbench:[process.execPath,at('dsh-collab','local','workbench.mjs'),'--serve','--open']
 }[a.view];
 check(fs.existsSync(exe),'VIEW_NOT_INSTALLED');
 const child=spawn(exe,args,{cwd:core,detached:true,windowsHide:a.view==='workbench',env,stdio:'ignore'});
 child.on('error',()=>{});
 check(child.pid,'LAUNCH_FAILED');
 child.unref();
 return {requested:a.view};
});
tool('memory_hook','仅按用户明确要求对一个已登记目录启停短记钩子。仍需用户信任。',{directory,mode:choice('off','solo','pilot')},a=>{
 const p=project(a.directory);
 check(a.mode!=='pilot'||p.name==='ai-collab','NOT_PILOT');
 const lock=prefs+'.lock';
 const fd=fs.openSync(lock,'wx');
 try{
  const settings=modes(),key=keyOf(p.dir);
  if(a.mode==='off')delete settings[key];else settings[key]=a.mode;
  const tmp=prefs+'.'+randomUUID();
  fs.writeFileSync(tmp,JSON.stringify(settings),{flag:'wx'});
  fs.renameSync(tmp,prefs);
  return {mode:a.mode,requiresHookTrust:a.mode!=='off'};
 }finally{fs.closeSync(fd);fs.unlinkSync(lock)}
});
tool('preview_task','只预览本项目已绑定窗口的派工。仅 ready 可提交，禁止自动重试。',{directory,id,text:{type:'string',maxLength:6000}},a=>{
 const p=project(a.directory),targets=windows(p).filter(w=>w.id===a.id);
 check(targets.length===1&&a.id!==env.CODEX_THREAD_ID,'CHECK_TARGET');
 const w=targets[0],requestId=randomUUID();
 check(a.text.trim()&&!/[\x00-\x08\x0b-\x1f\u202a-\u202e\u2066-\u2069]/i.test(a.text.replaceAll('\r\n','\n')),'INVALID_TEXT');
 const input=JSON.stringify({channel:w.host,id:w.id,requestId,project:p.name,text:a.text,...(w.host==='Codex'?{cwd:p.dir}:{hostSessionId:w.hostSessionId})});
 const {confirm,...result}=JSON.parse(run('local/tree-task.mjs',['preview'],{input}));
 if(result.state!=='ready')return result;
 check(result.requestId===requestId&&/^[a-f0-9]{64}$/.test(confirm),'INVALID_PREVIEW');
 const name=String(w.name||'未命名窗口').replace(/[\x00-\x1f\u2028-\u202e\u2066-\u2069]/g,' ').slice(0,120);
 const message=['项目    '+p.name,'接收    '+w.host+'  /  '+name+'  ·  '+w.id.slice(-8),'窗口    '+w.id,'请求    '+requestId,'','任务内容',a.text].join('\n');
 if(pending.size>=16)pending.delete(pending.keys().next().value);
 pending.set(requestId,{input,confirm,message});
 setTimeout(()=>pending.delete(requestId),180000).unref();
 return {...result,project:p.name,host:w.host,id:w.id,name,text:a.text};
});
tool('send_task','用户已授权这一笔派工后，弹窗由用户本人确认。仅用当前连接三分钟内的预览号。结果不明时按原号查回执。',{requestId:id},({requestId})=>{
 const item=pending.get(requestId);
 check(item,'PREVIEW_REQUIRED');
 pending.delete(requestId);
 const ps=path.join(env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe');
 const approved=spawnSync(ps,['-NoLogo','-NoProfile','-NonInteractive','-File',path.join(import.meta.dirname,'confirm.ps1')],
  {input:item.message,timeout:55000,windowsHide:true,env});
 if(approved.status!==0)return {state:'cancelled',requestId};
 try{return JSON.parse(run('local/tree-task.mjs',['send','--confirm',item.confirm,'--send'],{input:item.input}))}
 catch{return {state:'unknown',requestId,reason:'DELIVERY_UNKNOWN'}}
});
const protocols=['2025-11-25','2025-06-18','2025-03-26','2024-11-05'];
function respond(id,body){
 process.stdout.write(JSON.stringify({jsonrpc:'2.0',id,...body})+'\n');
}
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
 let req;
 try{req=JSON.parse(line)}catch{respond(null,{error:{code:-32700,message:'Parse error'}});continue}
 if(req?.jsonrpc!=='2.0'||req.id==null)continue;
 const {id,method,params={}}=req;
 let result;
 if(method==='initialize'){
  const v=params?.protocolVersion;
  result={protocolVersion:protocols.includes(v)?v:protocols[0],capabilities:{tools:{}},serverInfo:{name:'collab',version}};
 }else if(method==='ping')result={};
 else if(method==='tools/list')result={tools:[...tools.values()].map(t=>t.spec)};
 else if(method==='tools/call'){
  try{result={content:[{type:'text',text:JSON.stringify(call(params.name,params.arguments??{}))}]}}
  catch(e){result={isError:true,content:[{type:'text',text:e.safe||'CHECK_LOCAL_STATE'}]}}
 }else{respond(id,{error:{code:-32601,message:'Method not found'}});continue}
 respond(id,{result});
}
