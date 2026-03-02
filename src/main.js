import * as THREE from "three";

import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

// Loading progress tracking
export const loadingProgress = {
  total: 0,
  loaded: 0,
  checkComplete: () => {
    if (
      loadingProgress.loaded === loadingProgress.total &&
      loadingProgress.total > 0
    ) {
      const loadingDiv = document.getElementById("loading");
      if (loadingDiv) {
        loadingDiv.style.opacity = "0";
        loadingDiv.style.transition = "opacity 0.5s";
        setTimeout(() => {
          loadingDiv.style.display = "none";
        }, 500);
      }
    }
  },
};

const models = [
  {
    path: `${import.meta.env.BASE_URL}mazda_miata_mx-5_na.glb`,
    label: "Mazda Miata MX-5 NA (1990-2005) by © Lexyc16",
    link: "https://en.wikipedia.org/wiki/Mazda_MX-5_(NA)",
  },
  {
    path: `${import.meta.env.BASE_URL}1989_mazda_mx-5.glb`,
    label: "Mazda MX-5 NA (1990-2005) by © Outpiston",
    link: "https://en.wikipedia.org/wiki/Mazda_MX-5_(NA)",
  },
  {
    path: `${import.meta.env.BASE_URL}2015_mazda_mx-5_speedster.glb`,
    label: "Mazda MX-5 Speedster (2015-now) by © Outpiston",
    link: "https://en.wikipedia.org/wiki/Mazda_MX-5_(ND)",
  },
  {
    path: `${import.meta.env.BASE_URL}2015_mazda_mx-5_spyder.glb`,
    label: "Mazda MX-5 Spyder (2015-now) by © Outpiston",
    link: "https://en.wikipedia.org/wiki/Mazda_MX-5_(ND)",
  },
  {
    path: `${import.meta.env.BASE_URL}mazda_mx-5_nb.glb`,
    label: "Mazda MX-5 NB (1998-2005) by © Nieve5677",
    link: "https://en.wikipedia.org/wiki/Mazda_MX-5_(NB)",
  },
];

const scenes = [];
const cameras = [];
const renderers = [];
const controls = [];

// Set total models to load (models + logo in loading.js)
loadingProgress.total = models.length;

models.forEach((modelData, index) => {
  // Create scene
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);

  // Add lights
  const ambientLight = new THREE.AmbientLight(0xffffff, 2.0);
  scene.add(ambientLight);
  const directionalLight = new THREE.DirectionalLight(0xffffff, 2.0);
  directionalLight.position.set(5, 5, 5);
  scene.add(directionalLight);
  if (index === 4) {
    ambientLight.intensity = 1.0;
    directionalLight.intensity = 1.0;
  }

  // Create camera
  const container = document.getElementById(`canvas-${index}`);
  container.innerHTML = ""; // Clear any existing content
  const width = container.clientWidth;
  const height = container.clientHeight;
  const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
  camera.position.set(0, 0, 25);

  // Create renderer
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setSize(width, height);
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setClearColor(0x000000, 1);
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  container.appendChild(renderer.domElement);

  // Create controls
  const ctrl = new OrbitControls(camera, renderer.domElement);
  ctrl.target.set(0, 0, 0);
  ctrl.autoRotate = true;
  ctrl.autoRotateSpeed = 2;

  // Detect if mobile
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  
  if (isMobile) {
    // On mobile, implement smart touch handling for both scrolling and dragging
    let touchStartX = 0;
    let touchStartY = 0;
    let isRotating = false;
    
    ctrl.enableZoom = false;
    ctrl.enablePan = false;
    ctrl.enableRotate = true;
    
    renderer.domElement.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      isRotating = false;
    }, false);
    
    renderer.domElement.addEventListener('touchmove', (e) => {
      if (!isRotating) {
        const deltaX = Math.abs(e.touches[0].clientX - touchStartX);
        const deltaY = Math.abs(e.touches[0].clientY - touchStartY);
        // If horizontal movement is greater than vertical, enable rotation
        if (deltaX > deltaY && deltaX > 10) {
          isRotating = true;
        } else if (deltaY > 10) {
          // Vertical movement - allow scroll
          ctrl.enableRotate = false;
        }
      }
    }, false);
    
    renderer.domElement.addEventListener('touchend', () => {
      ctrl.enableRotate = true;
      isRotating = false;
    }, false);
  } else {
    // Desktop: Full interaction
    ctrl.enableZoom = true;
    ctrl.enablePan = true;
    ctrl.enableRotate = true;
  }

  // Load model
  const loader = new GLTFLoader();
  loader.load(
    modelData.path,
    (gltf) => {
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);
      const scale = 30 / maxDim;
      model.scale.setScalar(scale);
      const scaledBox = new THREE.Box3().setFromObject(model);
      const scaledCenter = scaledBox.getCenter(new THREE.Vector3());
      model.position.sub(scaledCenter);
      if (index === 4) {
        model.rotation.x = -Math.PI / 2;
        model.position.y = -2;
      }
      scene.add(model);

      // Update loading progress
      loadingProgress.loaded++;
      loadingProgress.checkComplete();
    },
    undefined,
    (error) => {
      console.error(`Error loading ${modelData.path}:`, error);
    },
  );

  // Create label
  const labelDiv = document.createElement("div");
  labelDiv.textContent = modelData.label;
  labelDiv.className =
    "absolute bottom-2.5 left-1/2 -translate-x-1/2 text-white text-xs md:text-sm font-bold bg-black/50 px-2 md:px-3 py-2 rounded pointer-events-none max-w-[90%]";
  container.style.position = "relative";
  container.appendChild(labelDiv);

  scenes.push(scene);
  cameras.push(camera);
  renderers.push(renderer);
  controls.push(ctrl);
});

// Handle window resize
window.addEventListener("resize", () => {
  renderers.forEach((renderer, index) => {
    const container = document.getElementById(`canvas-${index}`);
    const width = container.clientWidth;
    const height = container.clientHeight;
    const camera = cameras[index];
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  });
});

// Animation loop
function animate() {
  requestAnimationFrame(animate);

  renderers.forEach((renderer, index) => {
    controls[index].update();
    renderer.render(scenes[index], cameras[index]);
  });
}

animate();
