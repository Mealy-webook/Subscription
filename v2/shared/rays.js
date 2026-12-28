/* LightRays (React Bits port, raw WebGL) — same shader as v1, as a reusable mount.
   FX.lightRays(host, opts) → { setMouseInfluence(v) } or null when unavailable. */
(function(){
  window.FX = window.FX || {};
  FX.lightRays = function(host, opts){
    if(!host || matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
    const O = Object.assign({
      raysColor: '#ff2c79', raysSpeed: 1.2, lightSpread: .9, rayLength: 1.3,
      fadeDistance: 1, saturation: 1, mouseInfluence: .15, noiseAmount: .06, distortion: .04
    }, opts);
    const hexToRgb = h => {
      const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(h);
      return m ? [parseInt(m[1], 16) / 255, parseInt(m[2], 16) / 255, parseInt(m[3], 16) / 255] : [1, 1, 1];
    };
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'width:100%;height:100%;display:block';
    host.appendChild(canvas);
    const gl = canvas.getContext('webgl', {alpha: true, premultipliedAlpha: false});
    if(!gl){ canvas.remove(); return null; }

    const VERT = 'attribute vec2 position;void main(){gl_Position=vec4(position,0.0,1.0);}';
    const FRAG = `precision highp float;
uniform float iTime;uniform vec2 iResolution;uniform vec2 rayPos;uniform vec2 rayDir;
uniform vec3 raysColor;uniform float raysSpeed;uniform float lightSpread;uniform float rayLength;
uniform float fadeDistance;uniform float saturation;uniform vec2 mousePos;uniform float mouseInfluence;
uniform float noiseAmount;uniform float distortion;
float noise(vec2 st){return fract(sin(dot(st.xy,vec2(12.9898,78.233)))*43758.5453123);}
float rayStrength(vec2 raySource,vec2 rayRefDirection,vec2 coord,float seedA,float seedB,float speed){
  vec2 sourceToCoord=coord-raySource;vec2 dirNorm=normalize(sourceToCoord);
  float cosAngle=dot(dirNorm,rayRefDirection);
  float distortedAngle=cosAngle+distortion*sin(iTime*2.0+length(sourceToCoord)*0.01)*0.2;
  float spreadFactor=pow(max(distortedAngle,0.0),1.0/max(lightSpread,0.001));
  float distance=length(sourceToCoord);float maxDistance=iResolution.x*rayLength;
  float lengthFalloff=clamp((maxDistance-distance)/maxDistance,0.0,1.0);
  float fadeFalloff=clamp((iResolution.x*fadeDistance-distance)/(iResolution.x*fadeDistance),0.5,1.0);
  float baseStrength=clamp((0.45+0.15*sin(distortedAngle*seedA+iTime*speed))+(0.3+0.2*cos(-distortedAngle*seedB+iTime*speed)),0.0,1.0);
  return baseStrength*lengthFalloff*fadeFalloff*spreadFactor;}
void main(){
  vec2 coord=vec2(gl_FragCoord.x,iResolution.y-gl_FragCoord.y);
  vec2 finalRayDir=rayDir;
  if(mouseInfluence>0.0){vec2 m=mousePos*iResolution.xy;finalRayDir=normalize(mix(rayDir,normalize(m-rayPos),mouseInfluence));}
  vec4 c=vec4(1.0)*rayStrength(rayPos,finalRayDir,coord,36.2214,21.11349,1.5*raysSpeed)*0.5
        +vec4(1.0)*rayStrength(rayPos,finalRayDir,coord,22.3991,18.0234,1.1*raysSpeed)*0.4;
  if(noiseAmount>0.0){float n=noise(coord*0.01+iTime*0.1);c.rgb*=(1.0-noiseAmount+noiseAmount*n);}
  float b=1.0-(coord.y/iResolution.y);
  c.x*=0.1+b*0.8;c.y*=0.3+b*0.6;c.z*=0.5+b*0.5;
  if(saturation!=1.0){float g=dot(c.rgb,vec3(0.299,0.587,0.114));c.rgb=mix(vec3(g),c.rgb,saturation);}
  c.rgb*=raysColor;gl_FragColor=c;}`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog, gl.LINK_STATUS)){ canvas.remove(); return null; }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'position');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const U = {};
    ['iTime', 'iResolution', 'rayPos', 'rayDir', 'raysColor', 'raysSpeed', 'lightSpread', 'rayLength',
     'fadeDistance', 'saturation', 'mousePos', 'mouseInfluence', 'noiseAmount', 'distortion']
      .forEach(n => U[n] = gl.getUniformLocation(prog, n));
    gl.uniform3fv(U.raysColor, hexToRgb(O.raysColor));
    gl.uniform1f(U.raysSpeed, O.raysSpeed);
    gl.uniform1f(U.lightSpread, O.lightSpread);
    gl.uniform1f(U.rayLength, O.rayLength);
    gl.uniform1f(U.fadeDistance, O.fadeDistance);
    gl.uniform1f(U.saturation, O.saturation);
    gl.uniform2f(U.mousePos, .5, .5);
    gl.uniform1f(U.mouseInfluence, O.mouseInfluence);
    gl.uniform1f(U.noiseAmount, O.noiseAmount);
    gl.uniform1f(U.distortion, O.distortion);

    function place(){
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, host.clientWidth * dpr);
      canvas.height = Math.max(1, host.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U.iResolution, canvas.width, canvas.height);
      gl.uniform2f(U.rayPos, canvas.width * .5, -.2 * canvas.height); // top-center, just outside
      gl.uniform2f(U.rayDir, 0, 1);
    }
    new ResizeObserver(place).observe(host);
    place();

    const mouse = {x: .5, y: .5}, smooth = {x: .5, y: .5};
    if(matchMedia('(hover: hover) and (pointer: fine)').matches){
      addEventListener('mousemove', e => {
        const r = host.getBoundingClientRect();
        mouse.x = (e.clientX - r.left) / r.width;
        mouse.y = (e.clientY - r.top) / r.height;
      }, {passive: true});
    }
    let raf = null;
    function frame(t){
      gl.uniform1f(U.iTime, t * .001);
      smooth.x = smooth.x * .92 + mouse.x * .08;
      smooth.y = smooth.y * .92 + mouse.y * .08;
      gl.uniform2f(U.mousePos, smooth.x, smooth.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(frame);
    }
    new IntersectionObserver(es => {
      if(es[0].isIntersecting){ if(!raf) raf = requestAnimationFrame(frame); }
      else if(raf){ cancelAnimationFrame(raf); raf = null; }
    }, {threshold: .02}).observe(host);
    return {setMouseInfluence: v => gl.uniform1f(U.mouseInfluence, v)};
  };
})();
