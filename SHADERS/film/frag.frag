#include <common>

uniform float intensity;
uniform bool grayscale;
uniform float time;

uniform sampler2D tDiffuse;

varying vec2 vUv;

void main() {

    vec4 base = texture2D( tDiffuse, vUv );

    float noise = rand( fract( vUv + time ) );

    vec3 color = base.rgb + base.rgb * clamp( 0.1 + noise, 0.0, 1.0 );
    
    float qx = time + 1.0;
    float qt = time / 5.0;

    color = mix( base.rgb, color, qt );

    float v = ( base.r + base.g + base.b ) / 3.0;

    if ( grayscale ) {

        color = vec3( v ); // assuming linear-srgb

    }

    gl_FragColor = vec4( color, base.a );

}