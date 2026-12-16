import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';import {spawnSync} from 'node:child_process';
const mode=process.argv[2];if(!['dev','check','build','preview'].includes(mode))throw new Error('Unsupported website command');
const require=createRequire(import.meta.url);const meta=require.resolve('astro/package.json');const pkg=JSON.parse(fs.readFileSync(meta,'utf8'));const bin=typeof pkg.bin==='string'?pkg.bin:pkg.bin.astro;
const args=[path.resolve(path.dirname(meta),bin),mode,...(['dev','preview'].includes(mode)?['--host','127.0.0.1']:[])];
const result=spawnSync(process.execPath,args,{stdio:'inherit',env:{...process.env,ASTRO_TELEMETRY_DISABLED:'1'}});
if(result.error)throw result.error;process.exit(result.status??1);
