/* Makes assets/dcb-docview.js, the preview and print of quotes and invoices, from the same drawing as the emailed PDF (tools/edge-functions/_shared/doc-draw.ts).
   Run it after any change to doc-draw.ts, doc-view.ts or pdf-fonts.ts, then raise its ?v= in shop.html (DOCVIEW_V).
   In a folder outside the project: npm i esbuild, then WORK=<folder> node tools/build-docview.mjs   (add --check to only see whether the file is up to date) */
import fs from 'fs';import {createRequire} from 'module';
const W=process.env.WORK.replace(/\/?$/,'/'),R=new URL('../',import.meta.url).pathname,OUT=R+'assets/dcb-docview.js',{build}=createRequire(W)('esbuild');
const r=await build({entryPoints:[R+'tools/edge-functions/_shared/doc-view.ts'],bundle:true,minify:true,format:'iife',target:'es2020',write:false,logLevel:'error',charset:'utf8',banner:{js:'/* Made by tools/build-docview.mjs from tools/edge-functions/_shared/doc-draw.ts. Do not edit. Letters: Source Sans 3 and Playfair Display (SIL Open Font License). */'},
 plugins:[{name:'cake',setup(b){b.onLoad({filter:/dcb-cake-draw\.js$/},()=>({contents:''}))}}]}); // the page already has the cake drawing
const t=r.outputFiles[0].text;if(process.argv.includes('--check')){const same=fs.existsSync(OUT)&&fs.readFileSync(OUT,'utf8')===t;console.log(same?'OK: the preview matches the PDF drawing':'FAIL: run tools/build-docview.mjs');process.exit(same?0:1)}
fs.writeFileSync(OUT,t);console.log('made',OUT,t.length);
