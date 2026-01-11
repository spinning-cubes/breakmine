uniform sampler2D tDiffuse;
uniform float time;
    
varying vec2 vUv;

void main() { 
    float angle = 0.1;
    float amount = 0.001;
    float switch_frequency = 0.01;
    float time_block = time / switch_frequency; 
    float index = floor(time_block);
    float parity = mod(index, 2.0);
    if (parity < 1.0) {
        amount = 0.001;
    } else {
        amount = 0.002;
    }
    vec2 offset = amount * vec2( cos(angle), sin(angle));
    vec4 cr = texture2D(tDiffuse, vUv + offset);
    vec4 cga = texture2D(tDiffuse, vUv);
    vec4 cb = texture2D(tDiffuse, vUv - offset);
    gl_FragColor = vec4(cr.r, cga.g, cb.b, cga.a);
}