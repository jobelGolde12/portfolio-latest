import * as THREE from 'three';

/** Glossy strands with a highlight band running across the direction of growth. */
export function createStrandMaterial(): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.5,
    metalness: 0,
    anisotropy: 0.85,
    anisotropyRotation: Math.PI / 2,
    specularIntensity: 0.4,
    specularColor: new THREE.Color('#b08a70'),
    envMapIntensity: 0.35,
    side: THREE.DoubleSide,
  });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float strandOffset;')
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vec3 strandAxis = normalize( ( modelViewMatrix * vec4( tangent.xyz, 0.0 ) ).xyz );
        mvPosition.xyz += normalize( cross( strandAxis, -mvPosition.xyz ) ) * strandOffset;
        gl_Position = projectionMatrix * mvPosition;`,
      );
    // Keep the scalp-facing normal on both sides of a ribbon.
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      THREE.ShaderChunk.normal_fragment_begin.replace(
        'float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;',
        'float faceDirection = 1.0;',
      ),
    );
  };
  return material;
}

export function createScalpMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: '#0d0a09',
    roughness: 0.9,
    metalness: 0,
    vertexColors: true,
    transparent: true,
    envMapIntensity: 0.4,
  });
}
