import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

export const root=process.env.AI_COLLAB_PLUGIN_ENGINE;
export const core=path.join(root,'dsh-collab');
export const at=(...parts)=>path.join(root,...parts);
export const prefs=at('state','codex-plugin-hooks.json');
export const env={...process.env};
for(const key of Object.keys(env))if(/^(?:NODE_OPTIONS|NODE_PATH|OPENAI_API_KEY|ANTHROPIC_API_KEY|GITHUB_TOKEN|GH_TOKEN|CODEX_API_KEY|CLAUDE_CODE_SESSION_ID)$/i.test(key))delete env[key];

export function check(condition,code){
 if(!condition)throw Object.assign(new Error(code),{safe:code});
}
export function local(dir){
 check(typeof dir==='string'&&/^[a-z]:[\\/]/i.test(dir)&&!dir.includes('\0'),'LOCAL_ABSOLUTE_DIRECTORY_REQUIRED');
 const real=fs.realpathSync.native(dir);
 check(/^[a-z]:[\\/]/i.test(real)&&fs.statSync(real).isDirectory()&&path.parse(real).root!==real,'INVALID_DIRECTORY');
 return real;
}
export function json(file){
 const st=fs.lstatSync(file);
 check(st.isFile()&&st.size<2*1024*1024,'INVALID_CONFIG');
 return JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));
}
export function project(dir){
 const real=local(dir);
 const matches=json(at('window-registry.json')).projects.filter(p=>p.roots.some(r=>path.relative(path.resolve(r),real)===''));
 check(matches.length===1&&matches[0].roots.length===1,'PROJECT_NOT_REGISTERED_OR_AMBIGUOUS');
 return {name:matches[0].name,dir:real};
}
export function run(script,args=[],options={}){
 const out=spawnSync(process.execPath,[path.resolve(core,script),...args],{cwd:options.cwd||core,
    env:options.env||env,input:options.input||'',encoding:'utf8',timeout:options.timeout||20000,
    windowsHide:true,maxBuffer:8*1024*1024,shell:false});
 check(out.status===0,options.error||'CHECK_LOCAL_STATE');
 return out.stdout.trim();
}
export function candidates(dir){
 return JSON.parse(run('../setup.mjs',['candidates',Buffer.from(dir).toString('base64')],{error:'CODEX_INDEX_UNAVAILABLE'}));
}
