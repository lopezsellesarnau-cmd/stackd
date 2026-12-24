/* Mundi · Bot Fury as the ball: the StackD Bot Fury sphere (kit/src/components/BotFury.tsx), without React.
   A sphere with a short coat of fur, like a cat's: the body is drawn FUR_N more times, each shell a little further out,
   each keeping only the strands that are still that long. The eyes are painted into the coat (no hair on them) and,
   unlike the kit's bot, they turn with the body: here the whole bot rolls like a real ball.

   It lives in its own little scene with its own studio light, so the planet can be painted in oil and the bot drawn
   on top of it as plain 3D, never painted.

   furyBot(renderer,{color,detail,shells}) → {scene, ball (the Group that moves and rolls), key (its light),
                                                update(dt, localVelocity), setColor(c)} */
import * as THREE from 'three';

export const FURY_R=1.05;
const FUR_LEN=.075;

// The bot is drawn after the painted planet, but not over it: each pixel is tested against the planet's own depth
// (the painter keeps it), so a tree, a rock or a hill in front hides the bot like it would any real thing.
// Under the water line it isn't drawn either, so it floats half under.
const OCC_U='uniform sampler2D uDepth; uniform vec2 uRes; uniform float uNear, uFar, uDepthOn, uWL; varying vec3 vWorldO;';
const OCC_TEST=`
  if (length(vWorldO) < uWL) discard;
  if (uDepthOn > .5) { float sd = texture2D(uDepth, gl_FragCoord.xy / uRes).x;
    if (sd < 1. && perspectiveDepthToViewZ(gl_FragCoord.z, uNear, uFar) < perspectiveDepthToViewZ(sd, uNear, uFar) - .05) discard; }`;
export function occluded(m,shared){const prev=m.onBeforeCompile;
  m.onBeforeCompile=(sh,r)=>{prev?.call(m,sh,r);Object.assign(sh.uniforms,shared);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWorldO;')
      .replace('#include <project_vertex>','#include <project_vertex>\nvWorldO = (modelMatrix * vec4(transformed, 1.)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+(sh.fragmentShader.includes('#include <packing>')?'':'#include <packing>\n')+OCC_U)
      .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+OCC_TEST)};
  const key=m.customProgramCacheKey?.bind(m);m.customProgramCacheKey=()=>(key?key():'')+'|occ';return m}

function furMaterial(layer,shared){
  const m=new THREE.MeshPhysicalMaterial({roughness:.62,metalness:0,specularIntensity:.55,anisotropy:.75,anisotropyRotation:Math.PI/2,sheen:1,sheenRoughness:.35,envMapIntensity:1.2});
  const u={...shared,uLayer:{value:layer}};
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);
    sh.vertexShader=sh.vertexShader
      .replace('#include <common>','#include <common>\nuniform float uLayer, uLen, uComb; uniform vec3 uSway; varying vec3 vDir, vObj, vDrawn;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        vDir = normalize(position); vObj = position;
        vec3 down = normalize(vec3(0., -1., -.4));
        vec3 nn = normalize(normal);
        vec3 comb = down - dot(down, nn) * nn;
        float t = uLayer;
        transformed += normal * uLen * t + (comb * uComb * uLen + uSway) * t * t;
        vDrawn = transformed;`);
    sh.fragmentShader=sh.fragmentShader
      .replace('#include <common>',`#include <common>
        uniform float uLayer, uFreq, uLid; uniform vec3 uEye[2], uEyeX[2], uEyeY[2]; uniform vec2 uEyeR; varying vec3 vDir, vObj, vDrawn;
        float h31(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
        float vn(vec3 p) {
          vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
          return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
                     mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + 1.), f.x), f.y), f.z);
        }
        float eyeD(vec3 p) {
          float d = 1e3;
          for (int i = 0; i < 2; i++) {
            vec3 q = p - uEye[i];
            float px = dot(q, uEyeX[i]), py = dot(q, uEyeY[i]) / max(uLid, .06);
            float pz = abs(dot(q, cross(uEyeX[i], uEyeY[i]))) - .3;
            d = min(d, max(length(vec2(px, py - clamp(py, -uEyeR.y, uEyeR.y))) - uEyeR.x, pz));
          }
          return d;
        }`)
      .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
        float eD = eyeD(vObj);
        if (uLayer > 0.0 && uLayer > smoothstep(0., .045, min(eD, eyeD(vDrawn)))) discard;
        float patchN = vn(vDir * 7.) * .65 + vn(vDir * 17.) * .35;
        float furTone = .92 + .16 * patchN;
        if (uLayer > 0.0) {
          vec3 g = mat3(.36, .48, -.8, -.8, .6, 0., .48, .64, .6) * vDir * uFreq, c = floor(g), f = fract(g) - .5;
          f += (vec3(h31(c + 1.7), h31(c + 4.3), h31(c + 9.1)) - .5) * .4;
          f -= dot(f, vDir) * vDir;
          float len = (.45 + .55 * h31(c)) * (.75 + .35 * patchN);
          if (uLayer > len) discard;
          if (length(f) > .56 * (1. - pow(uLayer / len, 1.4)) + .03) discard;
          furTone *= .86 + .28 * h31(c + 7.7);
        }`)
      .replace('#include <color_fragment>',`#include <color_fragment>
        diffuseColor.rgb *= furTone * mix(.38, 1.18, pow(uLayer, .75));`)
      .replace('#include <dithering_fragment>',`#include <dithering_fragment>
        float aa = clamp(fwidth(eD) * .8, 1e-4, .006);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(.985), 1. - smoothstep(-aa, aa, eD));`)};
  m.customProgramCacheKey=()=>'mundi-fury';
  return occluded(m,shared)}

// the light the fur sees: a soft studio (bright above, a darker band at the horizon, two strip lights)
// what the coat reflects: the planet's world, a pale sky above, the trees at the horizon, grass and earth below
function outdoor(){const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,512);
  for(const [o,col] of[[0,'#ffffff'],[.25,'#f2f6f7'],[.42,'#dfe7e6'],[.48,'#a9b59a'],[.52,'#6f8150'],[.62,'#5d6e3f'],[.8,'#7c6a4c'],[1,'#6b5a40']])g.addColorStop(o,col);
  x.fillStyle=g;x.fillRect(0,0,1024,512);
  for(let i=0;i<60;i++){x.fillStyle=`rgba(${40+Math.random()*40|0},${70+Math.random()*50|0},${30+Math.random()*30|0},.5)`;const w=20+Math.random()*60;x.beginPath();x.ellipse(Math.random()*1024,236+Math.random()*20,w,10+Math.random()*24,0,0,Math.PI*2);x.fill()}
  const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.colorSpace=THREE.SRGBColorSpace;return t}

export function furyBot(renderer,{color='#01BCA7',detail=20,shells=32}={}){
  const scene=new THREE.Scene(),pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromEquirectangular(outdoor()).texture;scene.environmentIntensity=.75;pm.dispose();
  const key=new THREE.DirectionalLight('#fff4e2',1.6);key.position.set(-3,5,4);scene.add(key,key.target);
  const U={uLen:{value:FUR_LEN},uFreq:{value:84},uComb:{value:1.1},uSway:{value:new THREE.Vector3()},uLid:{value:1},
    uEye:{value:[new THREE.Vector3(),new THREE.Vector3()]},uEyeX:{value:[new THREE.Vector3(1,0,0),new THREE.Vector3(1,0,0)]},
    uEyeY:{value:[new THREE.Vector3(0,1,0),new THREE.Vector3(0,1,0)]},uEyeR:{value:new THREE.Vector2(.1,.13)},
    uDepth:{value:null},uRes:{value:new THREE.Vector2(1,1)},uNear:{value:.1},uFar:{value:1000},uDepthOn:{value:0},uWL:{value:-1}};
  const mats=Array.from({length:shells+1},(_,i)=>furMaterial(i/shells,U));
  const geo=new THREE.IcosahedronGeometry(FURY_R,detail);
  const ball=new THREE.Group();scene.add(ball);for(const m of mats)ball.add(new THREE.Mesh(geo,m));
  // the eyes, on the front of the sphere (the kit's sphere: half-gap .28, height .2); they roll with it
  [-1,1].forEach((side,i)=>{const x0=side*.28,y0=.2,c=new THREE.Vector3(x0,y0,Math.sqrt(FURY_R*FURY_R-x0*x0-y0*y0)),n=c.clone().normalize(),
    ex=new THREE.Vector3(0,1,0).cross(n).normalize(),ey=n.clone().cross(ex);U.uEye.value[i].copy(c);U.uEyeX.value[i].copy(ex);U.uEyeY.value[i].copy(ey)});
  const setColor=c=>{const col=new THREE.Color(c),sheen=col.clone().lerp(new THREE.Color('#ffffff'),.55);for(const m of mats){m.color.copy(col);m.sheenColor.copy(sheen)}};setColor(color);
  let blink=1,next=2+Math.random()*3;
  return{scene,ball,key,U,setColor,
    // the coat trails behind the way it moves (velocity in the ball's own frame), and it blinks now and then
    update(dt,localVel){U.uSway.value.copy(localVel).multiplyScalar(-.006).clampLength(0,.035);
      next-=dt;if(next<=0&&blink>=1){blink=0;next=2.4+Math.random()*3.6}
      if(blink<1)blink=Math.min(1,blink+dt*7.5);U.uLid.value=blink<.35?1-(blink/.35)*.92:.08+((blink-.35)/.65)*.92}}}
