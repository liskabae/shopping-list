// Cuts an item out of its photo, on the device. Nothing is sent anywhere.
import * as ort from "./ort.js";
const here=new URL(".",import.meta.url).href;
let ses=null;
const get=async u=>{const r=await fetch(here+u);if(!r.ok)throw new Error(u+" "+r.status);return new Uint8Array(await r.arrayBuffer())};
async function load(){
  ort.env.wasm.numThreads=1;ort.env.wasm.wasmBinary=await get("ort.wasm");
  const p=await Promise.all(["cut0.bin","cut1.bin","cut2.bin"].map(get)),all=new Uint8Array(p.reduce((n,x)=>n+x.length,0));let o=0;for(const x of p){all.set(x,o);o+=x.length}
  return ort.InferenceSession.create(all,{executionProviders:["wasm"]});
}
// px: RGBA pixels, 320 x 320. Returns the mask, 0 to 1, in the same size.
export async function mask(px){
  ses??=load();let s;try{s=await ses}catch(e){ses=null;throw e}
  const n=320*320,x=new Float32Array(3*n),m=[.485,.456,.406],d=[.229,.224,.225];let top=1;
  for(let i=0;i<n*4;i++)if(i%4<3&&px[i]>top)top=px[i];
  for(let i=0;i<n;i++)for(let c=0;c<3;c++)x[c*n+i]=(px[i*4+c]/top-m[c])/d[c];
  const r=(await s.run({[s.inputNames[0]]:new ort.Tensor("float32",x,[1,3,320,320])},[s.outputNames[0]]))[s.outputNames[0]].data;
  let lo=1,hi=0;for(const v of r){if(v<lo)lo=v;if(v>hi)hi=v}
  return Float32Array.from(r,v=>(v-lo)/((hi-lo)||1));
}
if(typeof WorkerGlobalScope!=="undefined"&&self instanceof WorkerGlobalScope)self.onmessage=async e=>{try{const m=await mask(e.data);self.postMessage({m},[m.buffer])}catch(x){self.postMessage({e:String(x?.message||x)})}};
