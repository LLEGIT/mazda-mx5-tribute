import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { loadingProgress } from "./main.js";

const loadingDiv = document.getElementById("loading");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);
camera.position.z = 5;

const renderer = new THREE.WebGLRenderer({ alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.domElement.style.position = "absolute";
renderer.domElement.style.top = "0";
renderer.domElement.style.left = "0";
renderer.domElement.style.zIndex = "-1";
loadingDiv.appendChild(renderer.domElement);

// Add lights
const ambientLight = new THREE.AmbientLight(0xffffff, 2.0);
scene.add(ambientLight);
const directionalLight = new THREE.DirectionalLight(0xffffff, 2.0);
directionalLight.position.set(5, 5, 5);
scene.add(directionalLight);

// Load Mazda logo model
const loader = new GLTFLoader();
let logo = null;

// Increment total for logo
loadingProgress.total++;

loader.load(
  `${import.meta.env.BASE_URL}mazda_logo.glb`,
  (gltf) => {
    logo = gltf.scene;
    const box = new THREE.Box3().setFromObject(logo);
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    const scale = 3 / maxDim;
    logo.scale.setScalar(scale);
    const scaledBox = new THREE.Box3().setFromObject(logo);
    const scaledCenter = scaledBox.getCenter(new THREE.Vector3());
    logo.position.sub(scaledCenter);
    scene.add(logo);

    // Update loading progress
    loadingProgress.loaded++;
    loadingProgress.checkComplete();
  },
  undefined,
  (error) => {
    console.error("Error loading Mazda logo:", error);
    // Still increment loaded count on error so loading screen can disappear
    loadingProgress.loaded++;
    loadingProgress.checkComplete();
  },
);

function animate() {
  requestAnimationFrame(animate);
  if (logo) {
    logo.rotation.y += 0.01;
  }
  renderer.render(scene, camera);
}

animate();
