// =============================================================================
// EPISTASSI — SHADOWS THAT LET GO
// three's soft shadow map blurs every shadow by the same single texel: a chair leg, a tree and a man across the yard all
// end in the same cut-out line. Here a shadow is sharp where the thing touches the ground and comes apart with the
// distance between the two, as it does under a real lamp: a few looks at the map to find how far away whatever stands in
// the way is, then a wider or a narrower ring of samples, turned differently at every pixel. Where nothing
// is in the way, or everything is, it stops at eight reads (three's own filter makes sixteen everywhere). `light.shadow.radius` is now the size of the lamp: 3 a bulb, 8 a window, and a hundred
// added to it means the moon (a light with no perspective: see js/game.js, newZone).
// =============================================================================
// The map is read at its own size and no other (textureLod): with a plain read inside a loop some cards have to unroll all of it for
// every lamp, and take seconds over a material.
const COMMON = /* glsl */`
	float egtNoise() { return fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) * 6.2831853; }
	vec2 egtDisk( float i, float n, float turn ) { float a = i * 2.3999632 + turn; return sqrt( ( i + 0.5 ) / n ) * vec2( cos( a ), sin( a ) ); }
	float egtDepth( sampler2D m, vec2 uv ) { return unpackRGBAToDepth( textureLod( m, uv, 0.0 ) ); }
	float egtLit( sampler2D m, vec2 uv, float z ) { return step( z, egtDepth( m, uv ) ); }
`;
const FLAT = /* glsl */`
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			bool sky = shadowRadius > 50.0; float lampSize = sky ? shadowRadius - 100.0 : shadowRadius, turn = egtNoise(), near = 0.0, found = 0.0, reach = 3.0 + lampSize * 5.0;
			for ( float i = 0.0; i < 8.0; i ++ ) { float d = egtDepth( shadowMap, shadowCoord.xy + egtDisk( i, 8.0, turn ) * reach * texelSize ); if ( d < shadowCoord.z ) { near += d; found += 1.0; } }
			if ( found > 7.5 ) shadow = 0.0;
			else if ( found > 0.0 ) {
				near /= found; float gap = sky ? ( shadowCoord.z - near ) * 12.0 : ( 1.0 - near ) / max( 1e-6, 1.0 - shadowCoord.z ) - 1.0;
				vec2 wide = clamp( 1.1 + gap * lampSize * 15.0, 1.4, reach ) * texelSize; shadow = 0.0;
				for ( float i = 0.0; i < 16.0; i ++ ) shadow += egtLit( shadowMap, shadowCoord.xy + egtDisk( i, 16.0, turn + 1.7 ) * wide, shadowCoord.z );
				shadow /= 16.0; shadow = mix( shadow, shadow * shadow * ( 3.0 - 2.0 * shadow ), 0.35 );
			}
`;
const ROUND = /* glsl */`
			float turn = egtNoise(), near = 0.0, found = 0.0, reach = ( 2.0 + shadowRadius * 3.2 ) * texelSize.y * 2.0;
			vec3 side = normalize( abs( bd3D.y ) < 0.9 ? cross( bd3D, vec3( 0.0, 1.0, 0.0 ) ) : cross( bd3D, vec3( 1.0, 0.0, 0.0 ) ) ), up = cross( bd3D, side );
			for ( float i = 0.0; i < 4.0; i ++ ) { vec2 k = egtDisk( i, 4.0, turn ) * reach; float d = egtDepth( shadowMap, cubeToUV( normalize( bd3D + side * k.x + up * k.y ), texelSize.y ) ); if ( d < dp ) { near += d; found += 1.0; } }
			if ( found < 1.0 ) return 1.0;
			near /= found; float wide = clamp( 1.0 + ( dp / max( near, 1e-3 ) - 1.0 ) * shadowRadius * 7.0, 1.0, 2.0 + shadowRadius * 3.2 ) * texelSize.y * 2.0, sum = 0.0;
			for ( float i = 0.0; i < 9.0; i ++ ) { vec2 k = egtDisk( i, 9.0, turn + 1.7 ) * wide; sum += egtLit( shadowMap, cubeToUV( normalize( bd3D + side * k.x + up * k.y ), texelSize.y ), dp ); }
			return sum / 9.0;
`;
export function softenShadows(THREE) {
  // a thing that is not see-through writes its own opacity instead of a fixed one, so that it can be faded without being built again
  THREE.ShaderChunk.opaque_fragment = THREE.ShaderChunk.opaque_fragment.replace(/#ifdef OPAQUE[\s\S]*?#endif/, '');
  // a lamp that does not reach this far is not worked out: most of them, at most places
  THREE.ShaderChunk.lights_fragment_begin = THREE.ShaderChunk.lights_fragment_begin.replace(/RE_Direct\( directLight/g, 'if ( directLight.visible ) RE_Direct( directLight');
  const C = THREE.ShaderChunk, s = C.shadowmap_pars_fragment, soft = '#elif defined( SHADOWMAP_TYPE_PCF_SOFT )', vsm = '#elif defined( SHADOWMAP_TYPE_VSM )', fn = 'float getShadow(', round = '#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )';
  const a = s.indexOf(soft), b = s.indexOf(vsm, a), r = s.indexOf(round), e = s.indexOf('#else', r), f = s.indexOf(fn); if (a < 0 || b < 0 || r < 0 || e < 0 || f < 0) { console.warn('shadows: three has changed, its own filter is kept'); return false; }
  C.shadowmap_pars_fragment = s.slice(0, f) + COMMON.trim() + '\n\t' + s.slice(f, a) + soft + FLAT + '\t\t' + s.slice(b, r) + round + ROUND + '\t\t' + s.slice(e); return true;
}
