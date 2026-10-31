// Forma Studio - Three.js Winter Architectural Hero Scene
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import gsap from 'gsap';
import { stages } from './stages.js';
import { soundEngine } from './audio.js';

export class HeroScene {
  constructor(canvasContainer) {
    this.container = canvasContainer;
    this.currentStageIndex = 0;
    this.isTransitioning = false;
    this.isHoveringBuilding = false;
    this.hoverData = {
      active: false,
      screenPos: { x: 0, y: 0 },
      worldPos: new THREE.Vector3(),
      normal: new THREE.Vector3()
    };

    // Parallax
    this.mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    this.parallax = { x: 0, y: 0 };

    // Building and wireframe
    this.buildingGroup = new THREE.Group();
    this.buildingMeshes = [];
    this.wireframeMesh = null;
    this.wireframeMaterial = null;

    // Raycaster
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2(-999, -999);

    // Callbacks
    this.onStageChange = null;
    this.onHoverUpdate = null;
    this.onLoadProgress = null;

    this.init();
  }

  init() {
    // 1. Scene & Renderer
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x080f1a);
    this.scene.fog = new THREE.FogExp2(0x080f1a, 0.045);

    this.camera = new THREE.PerspectiveCamera(
      stages[0].fov,
      this.container.clientWidth / this.container.clientHeight,
      0.1,
      100
    );
    this.camera.position.set(stages[0].camPos.x, stages[0].camPos.y, stages[0].camPos.z);
    this.currentTarget = new THREE.Vector3(stages[0].target.x, stages[0].target.y, stages[0].target.z);
    this.lookAtVector = this.currentTarget.clone();
    this.camera.lookAt(this.lookAtVector);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      stencil: false,
      depth: true
    });
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.container.appendChild(this.renderer.domElement);

    // 2. Lighting Setup
    this.setupLighting();

    // 3. Water Plane Setup
    this.setupWater();

    // 4. Layered Snowfall Particle System
    this.setupSnowfall();

    // 5. Load GLTF Pavilion
    this.scene.add(this.buildingGroup);
    this.loadBuildingModel();

    // 6. Listeners
    window.addEventListener('resize', this.onResize.bind(this));
    window.addEventListener('pointermove', this.onPointerMove.bind(this));
    this.container.addEventListener('pointerleave', this.onPointerLeave.bind(this));

    // 7. Start Animation Loop
    this.clock = new THREE.Clock();
    this.animate();
  }

  setupLighting() {
    // Soft overcast ambient slate blue
    const ambientLight = new THREE.AmbientLight(0x7398b5, 0.85);
    this.scene.add(ambientLight);

    // Key cool light simulating overcast northern winter sky
    const dirLight = new THREE.DirectionalLight(0xd0e8ff, 1.4);
    dirLight.position.set(8, 14, 8);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.bias = -0.0005;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 30;
    dirLight.shadow.camera.left = -3;
    dirLight.shadow.camera.right = 3;
    dirLight.shadow.camera.top = 3;
    dirLight.shadow.camera.bottom = -3;
    this.scene.add(dirLight);

    // Icy-cyan rim light for roof gables and snow edges
    const rimLight = new THREE.DirectionalLight(0x38efdf, 0.7);
    rimLight.position.set(-10, 6, -8);
    this.scene.add(rimLight);

    // Warm vermilion interior pavilion glow (lanterns inside windows)
    this.interiorLantern = new THREE.PointLight(0xff7722, 2.8, 4.5, 1.6);
    this.interiorLantern.position.set(0, 0.42, 0);
    this.scene.add(this.interiorLantern);

    this.interiorLantern2 = new THREE.PointLight(0xffaa44, 1.6, 3.2, 1.5);
    this.interiorLantern2.position.set(0.12, 0.35, 0.12);
    this.scene.add(this.interiorLantern2);

    // Subtle water reflection bounce light
    this.waterBounceLight = new THREE.PointLight(0x225577, 1.2, 5.0, 1.4);
    this.waterBounceLight.position.set(0, -0.2, 0.6);
    this.scene.add(this.waterBounceLight);
  }

  setupWater() {
    // Ground foundation piers under water
    const pierGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.4, 8);
    const pierMat = new THREE.MeshStandardMaterial({
      color: 0x181a1d,
      roughness: 0.9,
      metalness: 0.1
    });
    const pierPositions = [
      [-0.4, -0.15, -0.4], [0.4, -0.15, -0.4],
      [-0.4, -0.15, 0.4],  [0.4, -0.15, 0.4],
      [-0.2, -0.15, 0.0],  [0.2, -0.15, 0.0]
    ];
    pierPositions.forEach(p => {
      const pier = new THREE.Mesh(pierGeo, pierMat);
      pier.position.set(p[0], p[1], p[2]);
      this.scene.add(pier);
    });

    // Custom Animated Ripple Water Shader
    const waterGeo = new THREE.PlaneGeometry(35, 35, 96, 96);
    this.waterMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uDeepColor: { value: new THREE.Color(0x060c16) },
        uShallowColor: { value: new THREE.Color(0x0d2035) },
        uCyanAccent: { value: new THREE.Color(0x2ad5c5) },
        uWarmGlow: { value: new THREE.Color(0xff8833) }
      },
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        varying vec3 vWorldPosition;
        varying vec3 vNormal;

        void main() {
          vUv = uv;
          vec3 pos = position;

          // Ripples composed of multi-frequency waves
          float dist = length(pos.xy);
          float wave1 = sin(dist * 5.0 - uTime * 1.8) * 0.012;
          float wave2 = sin(pos.x * 7.0 + pos.y * 5.0 + uTime * 1.4) * 0.008;
          float wave3 = cos(pos.y * 11.0 - uTime * 2.2) * 0.004;
          
          // Dampen right under building center
          float centerDamp = smoothstep(0.2, 0.8, dist);
          pos.z += (wave1 + wave2 + wave3) * centerDamp;

          vec4 worldPos = modelMatrix * vec4(pos, 1.0);
          vWorldPosition = worldPos.xyz;
          
          // Compute perturbed normal
          vec3 norm = vec3(
            -cos(pos.x * 6.0 + uTime) * 0.04,
            1.0,
            -cos(pos.y * 6.0 + uTime) * 0.04
          );
          vNormal = normalize(normalMatrix * norm);

          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uDeepColor;
        uniform vec3 uShallowColor;
        uniform vec3 uCyanAccent;
        uniform vec3 uWarmGlow;
        varying vec2 vUv;
        varying vec3 vWorldPosition;
        varying vec3 vNormal;

        void main() {
          vec3 viewDir = normalize(cameraPosition - vWorldPosition);
          float fresnel = pow(1.0 - max(dot(viewDir, vNormal), 0.0), 3.5);

          // Distance from building center for warm lantern reflection bounce
          float distCenter = length(vWorldPosition.xz);
          float warmReflect = exp(-distCenter * 1.8) * 0.45;

          // Gentle rippling specular bands
          float spec = pow(max(dot(reflect(-normalize(vec3(8.0, 14.0, 8.0)), vNormal), viewDir), 0.0), 28.0);

          vec3 base = mix(uDeepColor, uShallowColor, fresnel * 0.6);
          base += uWarmGlow * warmReflect * (0.8 + 0.2 * sin(vWorldPosition.x * 12.0 + vWorldPosition.z * 8.0));
          base += uCyanAccent * fresnel * 0.35;
          base += vec3(spec * 0.4);

          // Subtle distance fog
          float fogFactor = smoothstep(6.0, 22.0, length(cameraPosition - vWorldPosition));
          base = mix(base, vec3(0.03, 0.06, 0.1), fogFactor);

          gl_FragColor = vec4(base, 0.95);
        }
      `,
      transparent: true,
      side: THREE.DoubleSide
    });

    const water = new THREE.Mesh(waterGeo, this.waterMaterial);
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.0;
    water.receiveShadow = true;
    this.scene.add(water);
  }

  setupSnowfall() {
    const flakeCount = 1600;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(flakeCount * 3);
    const speeds = new Float32Array(flakeCount);
    const sways = new Float32Array(flakeCount);
    const sizes = new Float32Array(flakeCount);

    for (let i = 0; i < flakeCount; i++) {
      positions[i * 3 + 0] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = Math.random() * 8 + 0.1;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 18;

      speeds[i] = 0.4 + Math.random() * 0.7; // Fall speed
      sways[i] = Math.random() * Math.PI * 2;
      sizes[i] = 0.035 + Math.random() * 0.065;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    geometry.setAttribute('aSway', new THREE.BufferAttribute(sways, 1));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    // Snowflake soft circular texture
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.4, 'rgba(220, 245, 255, 0.8)');
    grad.addColorStop(1, 'rgba(220, 245, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(16, 16, 16, 0, Math.PI * 2);
    ctx.fill();
    const snowTexture = new THREE.CanvasTexture(canvas);

    this.snowMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uTexture: { value: snowTexture }
      },
      vertexShader: `
        uniform float uTime;
        attribute float aSpeed;
        attribute float aSway;
        attribute float aSize;
        varying float vAlpha;

        void main() {
          vec3 pos = position;
          // Fall cycle
          float yOffset = mod(pos.y - uTime * aSpeed, 8.0);
          pos.y = yOffset + 0.1;

          // Wind sway
          pos.x += sin(uTime * 1.1 + aSway) * 0.25;
          pos.z += cos(uTime * 0.9 + aSway) * 0.15;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = aSize * (350.0 / -mvPosition.z);
          vAlpha = smoothstep(0.1, 1.0, pos.y) * (1.0 - smoothstep(6.0, 8.0, pos.y));
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform sampler2D uTexture;
        varying float vAlpha;

        void main() {
          vec4 tex = texture2D(uTexture, gl_PointCoord);
          gl_FragColor = vec4(tex.rgb, tex.a * vAlpha * 0.75);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    this.snowParticles = new THREE.Points(geometry, this.snowMaterial);
    this.scene.add(this.snowParticles);
  }

  loadBuildingModel() {
    const loader = new GLTFLoader();
    loader.load(
      '/models/temple.glb',
      (gltf) => {
        const root = gltf.scene;

        root.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            this.buildingMeshes.push(child);

            // Enhance materials for crisp, clear glass-like architectural polish
            if (child.material) {
              child.material.roughness = Math.min(child.material.roughness || 0.8, 0.75);
              child.material.envMapIntensity = 1.2;
              child.material.needsUpdate = true;
            }
          }
        });

        // Compute bounding box to ground precisely
        const box = new THREE.Box3().setFromObject(root);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        // Center on X and Z, set bottom at y=0.0
        root.position.x = -center.x;
        root.position.z = -center.z;
        root.position.y = -box.min.y;

        this.buildingGroup.add(root);

        // Setup Localized Wireframe Mesh Overlay
        this.setupLocalizedWireframe(root);

        if (this.onLoadProgress) {
          this.onLoadProgress(100);
        }
      },
      (xhr) => {
        if (xhr.lengthComputable && this.onLoadProgress) {
          const percent = Math.round((xhr.loaded / xhr.total) * 100);
          this.onLoadProgress(percent);
        }
      },
      (err) => {
        console.error('Error loading temple GLB:', err);
      }
    );
  }

  setupLocalizedWireframe(rootModel) {
    if (this.buildingMeshes.length === 0) return;

    // Custom shader material for localized cyan wireframe glow
    this.wireframeMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uHitPoint: { value: new THREE.Vector3(0, 0, 0) },
        uRadius: { value: 0.38 },
        uHoverIntensity: { value: 0.0 },
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(0x38efdf) }
      },
      vertexShader: `
        varying vec3 vWorldPos;
        varying vec3 vNormal;

        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPos.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uHitPoint;
        uniform float uRadius;
        uniform float uHoverIntensity;
        uniform float uTime;
        uniform vec3 uColor;

        varying vec3 vWorldPos;
        varying vec3 vNormal;

        void main() {
          if (uHoverIntensity <= 0.001) discard;

          float dist = distance(vWorldPos, uHitPoint);
          // Feathered irregular mask
          float noise = sin(vWorldPos.x * 20.0 + uTime * 2.0) * cos(vWorldPos.y * 20.0) * 0.03;
          float mask = smoothstep(uRadius + noise, 0.02, dist);

          if (mask <= 0.01) discard;

          // Wireframe grid effect on surface
          float grid = abs(sin(vWorldPos.x * 65.0)) * abs(sin(vWorldPos.y * 65.0)) * abs(sin(vWorldPos.z * 65.0));
          float edge = step(0.15, grid);

          float glow = mask * uHoverIntensity;
          vec3 col = uColor * (1.2 + 0.4 * sin(uTime * 3.0));

          gl_FragColor = vec4(col, glow * (0.4 + 0.6 * edge));
        }
      `,
      transparent: true,
      wireframe: true,
      depthTest: true,
      blending: THREE.AdditiveBlending
    });

    // Create wireframe clone
    this.wireframeGroup = new THREE.Group();
    rootModel.traverse((child) => {
      if (child.isMesh) {
        const wireMesh = new THREE.Mesh(child.geometry, this.wireframeMaterial);
        wireMesh.position.copy(child.position);
        wireMesh.rotation.copy(child.rotation);
        wireMesh.scale.copy(child.scale);
        this.wireframeGroup.add(wireMesh);
      }
    });

    this.wireframeGroup.position.copy(rootModel.position);
    this.scene.add(this.wireframeGroup);
  }

  goToStage(stageIndex) {
    if (stageIndex < 0 || stageIndex >= stages.length) return;
    if (this.isTransitioning) return;

    this.isTransitioning = true;
    this.currentStageIndex = stageIndex;
    const targetStage = stages[stageIndex];

    soundEngine.playTransitionWhoosh();

    const duration = 1.35;
    const ease = 'power3.inOut';

    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.currentTarget);
    gsap.killTweensOf(this.camera);

    // Smoothly interpolate camera position
    gsap.to(this.camera.position, {
      x: targetStage.camPos.x,
      y: targetStage.camPos.y,
      z: targetStage.camPos.z,
      duration: duration,
      ease: ease
    });

    // Smoothly interpolate target lookAt
    gsap.to(this.currentTarget, {
      x: targetStage.target.x,
      y: targetStage.target.y,
      z: targetStage.target.z,
      duration: duration,
      ease: ease
    });

    // FOV transition
    if (targetStage.fov && targetStage.fov !== this.camera.fov) {
      gsap.to(this.camera, {
        fov: targetStage.fov,
        duration: duration,
        ease: ease,
        onUpdate: () => this.camera.updateProjectionMatrix()
      });
    }

    gsap.delayedCall(duration, () => {
      this.isTransitioning = false;
    });

    if (this.onStageChange) {
      this.onStageChange(stageIndex, targetStage);
    }
  }

  nextStage() {
    if (this.currentStageIndex < stages.length - 1) {
      this.goToStage(this.currentStageIndex + 1);
      return true;
    }
    return false;
  }

  prevStage() {
    if (this.currentStageIndex > 0) {
      this.goToStage(this.currentStageIndex - 1);
      return true;
    }
    return false;
  }

  onPointerMove(e) {
    const rect = this.container.getBoundingClientRect();
    // Normalized [-1, 1]
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    // Parallax target
    this.mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    this.mouse.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  }

  onPointerLeave() {
    this.pointer.set(-999, -999);
    this.isHoveringBuilding = false;
    if (this.wireframeMaterial) {
      gsap.to(this.wireframeMaterial.uniforms.uHoverIntensity, {
        value: 0.0,
        duration: 0.4
      });
    }
    if (this.onHoverUpdate) {
      this.onHoverUpdate({ active: false });
    }
  }

  checkRaycast() {
    if (this.buildingMeshes.length === 0) return;

    this.raycaster.setFromCamera(this.pointer, this.camera);
    const intersects = this.raycaster.intersectObjects(this.buildingMeshes, true);

    if (intersects.length > 0) {
      const hit = intersects[0];
      const hitPoint = hit.point;

      if (!this.isHoveringBuilding) {
        soundEngine.playInspectionChime();
        this.isHoveringBuilding = true;
      }

      if (this.wireframeMaterial) {
        this.wireframeMaterial.uniforms.uHitPoint.value.copy(hitPoint);
        gsap.to(this.wireframeMaterial.uniforms.uHoverIntensity, {
          value: 1.0,
          duration: 0.35,
          overwrite: 'auto'
        });
      }

      // Project hitPoint to screen space
      const screenPos = hitPoint.clone().project(this.camera);
      const screenX = ((screenPos.x + 1) / 2) * this.container.clientWidth;
      const screenY = ((-screenPos.y + 1) / 2) * this.container.clientHeight;

      if (this.onHoverUpdate) {
        this.onHoverUpdate({
          active: true,
          screenX,
          screenY,
          worldPos: hitPoint,
          distance: hit.distance.toFixed(2),
          normal: hit.face ? hit.face.normal : new THREE.Vector3(0, 1, 0)
        });
      }
    } else {
      if (this.isHoveringBuilding) {
        this.isHoveringBuilding = false;
        if (this.wireframeMaterial) {
          gsap.to(this.wireframeMaterial.uniforms.uHoverIntensity, {
            value: 0.0,
            duration: 0.35,
            overwrite: 'auto'
          });
        }
        if (this.onHoverUpdate) {
          this.onHoverUpdate({ active: false });
        }
      }
    }
  }

  onResize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  animate() {
    requestAnimationFrame(this.animate.bind(this));

    const delta = this.clock.getDelta();
    const elapsedTime = this.clock.getElapsedTime();

    // 1. Update Water & Snow Shader Uniforms
    if (this.waterMaterial) {
      this.waterMaterial.uniforms.uTime.value = elapsedTime;
    }
    if (this.snowMaterial) {
      this.snowMaterial.uniforms.uTime.value = elapsedTime;
    }
    if (this.wireframeMaterial) {
      this.wireframeMaterial.uniforms.uTime.value = elapsedTime;
    }

    // 2. Gentle Lantern Pulse
    if (this.interiorLantern) {
      this.interiorLantern.intensity = 2.6 + Math.sin(elapsedTime * 2.2) * 0.3;
    }

    // 3. Smooth Cursor Parallax
    this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.04;
    this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.04;

    const parallaxX = this.mouse.x * 0.14;
    const parallaxY = -this.mouse.y * 0.08;

    // Blend target lookAt
    this.lookAtVector.lerp(this.currentTarget, 0.08);
    this.camera.lookAt(
      this.lookAtVector.x + parallaxX * 0.3,
      this.lookAtVector.y + parallaxY * 0.3,
      this.lookAtVector.z
    );

    // 4. Raycast Hover Check
    this.checkRaycast();

    // 5. Render Scene
    this.renderer.render(this.scene, this.camera);
  }
}
