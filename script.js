const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

camera.position.z = 180;

const ambientLight = new THREE.AmbientLight(0x404040, 5);
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0xffffff, 2, 500);
pointLight.position.set(50, 50, 50);
scene.add(pointLight);

const params = {
    expansion: 1.0,
    rotationSpeed: 0.005,
    wireframe: false,
    autoBreathing: true,
    rainbow: true
};

const gui = new dat.GUI();
gui.add(params, 'expansion', 1, 5).name('Explosion').listen();
gui.add(params, 'rotationSpeed', 0, 0.05).name('Spin Speed');
gui.add(params, 'wireframe').name('Wireframe').onChange(val => {
    cubes.forEach(c => c.material.wireframe = val);
});
gui.add(params, 'autoBreathing').name('Auto Breathe');
gui.add(params, 'rainbow').name('Rainbow Mode');

const initialSize = 80;
const maxIterations = 3;
let cubes = [];

function createMengerSponge(size, x, y, z, iteration) {
    if (iteration >= maxIterations) {
        const geometry = new THREE.BoxGeometry(size, size, size);
        const material = new THREE.MeshStandardMaterial({ 
            color: 0x0077ff, 
            roughness: 0.4,
            metalness: 0.6
        });
        
        const cube = new THREE.Mesh(geometry, material);
        cube.position.set(x, y, z);
        
        cube.userData = { 
            originalX: x, 
            originalY: y, 
            originalZ: z 
        };

        scene.add(cube);
        cubes.push(cube);
        return;
    }

    const newSize = size / 3;

    for (let ix = -1; ix <= 1; ix++) {
        for (let iy = -1; iy <= 1; iy++) {
            for (let iz = -1; iz <= 1; iz++) {
                const numFaces = Math.abs(ix) + Math.abs(iy) + Math.abs(iz);
                
                if (numFaces === 1 || numFaces === 0) {
                    continue;
                }

                const newX = x + ix * newSize;
                const newY = y + iy * newSize;
                const newZ = z + iz * newSize;

                createMengerSponge(newSize, newX, newY, newZ, iteration + 1);
            }
        }
    }
}

createMengerSponge(initialSize, 0, 0, 0, 0);

const group = new THREE.Group();
cubes.forEach(cube => {
    scene.remove(cube);
    group.add(cube);
});
scene.add(group);

let time = 0;

function animate() {
    requestAnimationFrame(animate);
    time += 0.02;

    if (params.autoBreathing) {
        params.expansion = 1 + Math.sin(time) * 0.5 + 0.5;
    }

    if (params.rainbow) {
        const hue = (time * 0.1) % 1;
        cubes.forEach((cube, index) => {
            cube.material.color.setHSL((hue + index * 0.0001) % 1, 0.8, 0.5);
        });
    } else {
        cubes.forEach(cube => cube.material.color.setHex(0x0077ff));
    }

    cubes.forEach(cube => {
        cube.position.x = cube.userData.originalX * params.expansion;
        cube.position.y = cube.userData.originalY * params.expansion;
        cube.position.z = cube.userData.originalZ * params.expansion;
    });

    group.rotation.x += params.rotationSpeed;
    group.rotation.y += params.rotationSpeed * 0.6;

    renderer.render(scene, camera);
}

animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});