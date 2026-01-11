#include <common>

uniform float intensity;
uniform bool grayscale;
uniform float time;

uniform sampler2D tDiffuse;

varying vec2 vUv;

void main() {

    vec4 base = texture2D( tDiffuse, vUv );

    vec3 color = base.rgb;

    color = mix( base.rgb, color, intensity );

    float v = (base.r +base.g + base.b) / 3.0;

    if ( grayscale ) {

        color = vec3( v ); // assuming linear-srgb

    }

    gl_FragColor = vec4( color, base.a );

}