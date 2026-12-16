import {NodeIO} from '@gltf-transform/core'; import {ALL_EXTENSIONS} from '@gltf-transform/extensions'; import {simplify,quantize,textureCompress,prune,dedup,weld} from '@gltf-transform/functions'; import {MeshoptSimplifier} from 'meshoptimizer'; import sharp from 'sharp';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS),d=await io.read('w.glb'); const m=d.getRoot().listMaterials()[0];
m.setMetallicRoughnessTexture(null).setMetallicFactor(0).setRoughnessFactor(.55).setDoubleSided(false);
await MeshoptSimplifier.ready; await d.transform(simplify({simplifier:MeshoptSimplifier,ratio:.022,error:.01}),prune(),quantize({quantizePosition:14,quantizeNormal:8,quantizeTexcoord:12}),textureCompress({encoder:sharp,targetFormat:'webp',slots:/baseColor/,resize:[1024,1024],quality:86}),textureCompress({encoder:sharp,targetFormat:'webp',slots:/normal/,resize:[1024,1024],quality:80}));
await io.write('mascot.glb',d);
