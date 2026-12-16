import * as T from 'three'; import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'; import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
window.boot=async(N)=>{const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(N,N);r.setClearColor(0,0);r.toneMapping=T.NoToneMapping;document.body.appendChild(r.domElement);
const s=new T.Scene();const p=new T.PMREMGenerator(r);s.environment=p.fromScene(new RoomEnvironment(),0.04).texture;s.environmentIntensity=.5;
const k=new T.DirectionalLight(0xfff4ee,1.25);k.position.set(-2,3,4);s.add(k);const f=new T.DirectionalLight(0xffe6f2,.3);f.position.set(3,1,3);s.add(f);
const g=await new GLTFLoader().loadAsync('s.glb');const o=g.scene;o.traverse(m=>{if(m.isMesh){m.material.metalness=0;m.material.metalnessMap=null;m.material.roughness=.55;m.material.side=T.FrontSide;m.material.map.anisotropy=8}});
const b=new T.Box3().setFromObject(o),c=b.getCenter(new T.Vector3());o.position.sub(c);const G=new T.Group();G.add(o);s.add(G);const cam=new T.PerspectiveCamera(18,1,.1,50);
window.shot=(ry,rx,d)=>{G.rotation.y=ry;cam.position.set(0,Math.sin(rx)*d,Math.cos(rx)*d);cam.lookAt(0,0,0);r.render(s,cam);return r.domElement.toDataURL('image/png')};return b};
