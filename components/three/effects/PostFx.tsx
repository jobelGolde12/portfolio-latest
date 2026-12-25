'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import type { QualityProfile } from '@/lib/three/quality';

/**
 * Cinematic post-processing stack built on Three's own addons:
 * RenderPass -> subtle bloom -> subtle DoF -> vignette/grain grade -> OutputPass
 * (ACES tone mapping + sRGB). No extra dependencies.
 */

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    time: { value: 0 },
    vignette: { value: 0.3 },
    grain: { value: 0.012 },
    saturation: { value: 1.01 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float time;
    uniform float vignette;
    uniform float grain;
    uniform float saturation;
    varying vec2 vUv;

    void main() {
      vec4 color = texture2D(tDiffuse, vUv);

      // Soft corner vignette in linear light.
      float dist = distance(vUv, vec2(0.5));
      float vig = smoothstep(0.86, 0.24, dist);
      color.rgb *= mix(1.0, vig, vignette);

      // Gentle saturation trim.
      float luma = dot(color.rgb, vec3(0.2126, 0.7152, 0.0722));
      color.rgb = mix(vec3(luma), color.rgb, saturation);

      // Fine film grain.
      float n = fract(
        sin(dot(vUv * vec2(1.0, 0.73) + fract(time * 0.37), vec2(12.9898, 78.233))) * 43758.5453
      );
      color.rgb += (n - 0.5) * grain;

      gl_FragColor = vec4(max(color.rgb, vec3(0.0)), color.a);
    }
  `,
};

interface PostFxProps {
  profile: QualityProfile;
}

export default function PostFx({ profile }: PostFxProps) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const dpr = useThree((state) => state.viewport.dpr);

  const composerRef = useRef<EffectComposer | null>(null);
  const bloomRef = useRef<UnrealBloomPass | null>(null);
  const bokehRef = useRef<BokehPass | null>(null);
  const gradeRef = useRef<ShaderPass | null>(null);
  const timeRef = useRef(0);

  // Focus follows the character's face / upper body.
  const focusPoint = useMemo(() => new THREE.Vector3(0, 1.12, 0.16), []);

  useEffect(() => {
    let composer: EffectComposer;
    try {
      const target = new THREE.WebGLRenderTarget(1, 1, {
        type: THREE.HalfFloatType,
        samples: profile.msaa,
      });
      target.texture.name = 'PortfolioPostFx';
      composer = new EffectComposer(gl, target);
      composer.setPixelRatio(gl.getPixelRatio());
      composer.setSize(size.width, size.height);

      composer.addPass(new RenderPass(scene, camera));

      if (profile.bloomStrength > 0) {
        const bloom = new UnrealBloomPass(
          new THREE.Vector2(size.width, size.height),
          profile.bloomStrength * 0.55,
          0.38,
          0.9,
        );
        composer.addPass(bloom);
        bloomRef.current = bloom;
      }

      if (profile.depthOfField) {
        const bokeh = new BokehPass(scene, camera, {
          focus: 2.6,
          // Very shallow, so the site stays readable while the wall falls back.
          aperture: 0.0018,
          maxblur: 0.0022,
        });
        composer.addPass(bokeh);
        bokehRef.current = bokeh;
      }

      const grade = new ShaderPass(GradeShader);
      grade.uniforms.vignette.value = profile.vignette;
      grade.uniforms.grain.value = profile.grain;
      composer.addPass(grade);
      gradeRef.current = grade;

      composer.addPass(new OutputPass());
      composerRef.current = composer;
    } catch (error) {
      console.warn('Post-processing unavailable, falling back to direct rendering.', error);
      composerRef.current = null;
    }

    return () => {
      const active = composerRef.current;
      if (active) {
        active.passes.forEach((pass) => {
          const disposable = pass as unknown as { dispose?: () => void };
          disposable.dispose?.();
        });
        active.dispose();
      }
      composerRef.current = null;
      bloomRef.current = null;
      bokehRef.current = null;
      gradeRef.current = null;
    };
    // Rebuild only when the tier changes; resize is handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, scene, camera, profile]);

  useEffect(() => {
    const composer = composerRef.current;
    if (!composer) return;
    composer.setPixelRatio(dpr);
    composer.setSize(size.width, size.height);
  }, [dpr, size.width, size.height]);

  useFrame((_, delta) => {
    const composer = composerRef.current;
    if (!composer) {
      // Direct rendering fallback if the composer failed to start.
      gl.render(scene, camera);
      return;
    }
    timeRef.current += delta;
    if (gradeRef.current) {
      gradeRef.current.uniforms.time.value = timeRef.current;
    }
    if (bokehRef.current) {
      const uniforms = bokehRef.current.uniforms as Record<string, THREE.IUniform>;
      if (uniforms.focus) uniforms.focus.value = camera.position.distanceTo(focusPoint);
    }
    if (bloomRef.current) {
      bloomRef.current.strength = profile.bloomStrength * 0.55;
    }
    composer.render(delta);
  }, 1);

  return null;
}
