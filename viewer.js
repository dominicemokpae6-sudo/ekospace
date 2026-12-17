// 3D model viewer built on three.js — handles .glb loading, animation, and a placeholder for empty slots.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export class Viewer {
  constructor(el, { accent = '#c6ff3d', mini = false } = {}) {
    this.el = el;
    this.mini = mini;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.01, 2000);

    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x332255, 2.2));
    const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(5, 10, 7); this.scene.add(key);
    this.rim = new THREE.DirectionalLight(accent, 3); this.rim.position.set(-6, 3, -8); this.scene.add(this.rim);

    // glowing floor ring
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 96),
      new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: .35, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; this.ring = ring; this.scene.add(ring);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = mini ? 2 : 1.2;
    this.controls.enableZoom = !mini;
    this.controls.enablePan = !mini;

    this.clock = new THREE.Clock();
    this.mixer = null;
    this.model = null;
    this.playing = true;

    this._resize = () => this.resize();
    this.ro = new ResizeObserver(this._resize); this.ro.observe(el);
    this.resize();
    this._alive = true;
    const loop = () => {
      if (!this._alive) return;
      requestAnimationFrame(loop);
      const dt = this.clock.getDelta();
      if (this.mixer && this.playing) this.mixer.update(dt);
      if (this.placeholder) { this.placeholder.rotation.x += dt * .4; this.placeholder.rotation.y += dt * .6; }
      this.controls.update();
      this.renderer.render(this.scene, this.camera);
    };
    loop();
  }

  resize() {
    const w = this.el.clientWidth || 300, h = this.el.clientHeight || 300;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  }

  setAccent(hex) { this.rim.color.set(hex); this.ring.material.color.set(hex); if (this.placeholder) this.placeholder.material.color.set(hex); }

  clear() {
    if (this.model) { this.scene.remove(this.model); this.model = null; }
    if (this.placeholder) { this.scene.remove(this.placeholder); this.placeholder = null; }
    this.mixer = null;
  }

  bounds(obj) {
    // only visible meshes; skinned meshes measured in their posed shape
    obj.updateMatrixWorld(true);
    const box = new THREE.Box3(), tmp = new THREE.Box3();
    obj.traverse(o => {
      if (!o.isMesh || !o.visible) return;
      if (o.isSkinnedMesh) { o.skeleton.update(); o.computeBoundingBox(); tmp.copy(o.boundingBox).applyMatrix4(o.matrixWorld); }
      else tmp.setFromObject(o);
      box.union(tmp);
    });
    return box.isEmpty() ? new THREE.Box3().setFromObject(obj) : box;
  }

  frame(obj) {
    const box = this.bounds(obj);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const s = 2 / Math.max(size.x, size.y, size.z || 1); // normalise to ~2 units
    obj.scale.multiplyScalar(s);
    obj.position.sub(center.multiplyScalar(s));
    obj.position.y += size.y * s / 2 - 0.0; // sit on ring
    this.ring.position.y = 0;
    this.camera.position.set(2.2, 1.4, 3.2);
    this.controls.target.set(0, size.y * s / 2, 0);
    this.controls.update();
  }

  load(url, onProgress) {
    this.clear();
    return new Promise((resolve, reject) => {
      new GLTFLoader().load(url, (gltf) => {
        this.model = gltf.scene;
        // hide flat helper planes (tiny 4-vertex meshes like ground planes)
        this.model.traverse(o => {
          if (o.isMesh && o.geometry?.attributes?.position?.count <= 4) o.visible = false;
        });
        this.frame(this.model);
        this.scene.add(this.model);
        this.animations = gltf.animations;
        if (gltf.animations.length) {
          this.mixer = new THREE.AnimationMixer(this.model);
          gltf.animations.forEach(a => this.mixer.clipAction(a).play());
        }
        resolve(gltf);
      }, (e) => onProgress && e.total && onProgress(e.loaded / e.total),
      (err) => { this.showPlaceholder(); reject(err); });
    });
  }

  showPlaceholder() {
    this.clear();
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 1),
      new THREE.MeshBasicMaterial({ color: this.ring.material.color, wireframe: true }));
    m.position.y = 1; this.placeholder = m; this.scene.add(m);
    this.camera.position.set(2.2, 1.4, 3.2); this.controls.target.set(0, 1, 0); this.controls.update();
  }

  toggleWire() {
    this.wire = !this.wire;
    this.model?.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => m.wireframe = this.wire); });
    return this.wire;
  }
  togglePlay() { this.playing = !this.playing; return this.playing; }
  toggleSpin() { this.controls.autoRotate = !this.controls.autoRotate; return this.controls.autoRotate; }
  reset() { if (this.model) { this.model.scale.set(1,1,1); this.model.position.set(0,0,0); this.frame(this.model); } }
  screenshot() { this.renderer.render(this.scene, this.camera); return this.renderer.domElement.toDataURL('image/png'); }

  dispose() {
    this._alive = false; this.ro.disconnect(); this.controls.dispose();
    this.renderer.dispose(); this.renderer.domElement.remove();
  }
}
