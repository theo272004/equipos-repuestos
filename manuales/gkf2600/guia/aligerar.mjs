// Aligera el modelo del recorrido para celular: 20 MB -> 4 MB, sin cambiar la forma a la vista.
// Necesita: npm i @gltf-transform/core@4 @gltf-transform/functions@4 @gltf-transform/extensions@4 meshoptimizer
import {NodeIO} from '@gltf-transform/core';import {EXTMeshoptCompression,KHRMeshQuantization,KHRONOS_EXTENSIONS} from '@gltf-transform/extensions';
import {weld,simplify,dedup,quantize,reorder,prune} from '@gltf-transform/functions';import {MeshoptSimplifier,MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';
await MeshoptEncoder.ready;await MeshoptSimplifier.ready
const io=new NodeIO().registerExtensions([EXTMeshoptCompression,KHRMeshQuantization]).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder})
const d=await io.read('../recorrido/GKF2600.glb');const tri=()=>d.getRoot().listMeshes().reduce((s,m)=>s+m.listPrimitives().reduce((a,p)=>a+p.getIndices().getCount()/3,0),0)
const a=tri()
await d.transform(weld(),simplify({simplifier:MeshoptSimplifier,ratio:.35,error:+process.argv[2]||.0006}),dedup({propertyTypes:['Accessor','Mesh']}),reorder({encoder:MeshoptEncoder}),quantize({quantizePosition:14,quantizeNormal:8}))
d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.FILTER})
await io.write('maquina.glb',d);console.log(a,tri(),d.getRoot().listNodes().length)
