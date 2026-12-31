
import * as THREE from "three";

// ==========================================
// 1. BASIC SETUP
// ==========================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8eafc5);
scene.fog = new THREE.Fog(0x9aa9a5, 70, 190);

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    300
);

camera.position.set(0, 1.7, 12);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance"
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

document.getElementById("game").appendChild(renderer.domElement);

// ==========================================
// 2. LIGHTING
// ==========================================

const ambient = new THREE.HemisphereLight(
    0xc9e2ff,
    0x66513a,
    2
);
scene.add(ambient);

const sunlight = new THREE.DirectionalLight(0xffe0ad, 2.5);
sunlight.position.set(-35, 55, 25);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(1024, 1024);
sunlight.shadow.camera.left = -70;
sunlight.shadow.camera.right = 70;
sunlight.shadow.camera.top = 70;
sunlight.shadow.camera.bottom = -70;
scene.add(sunlight);

// ==========================================
// 3. MATERIALS
// ==========================================

const materials = {
    sand: new THREE.MeshStandardMaterial({ color: 0xb99b6b }),
    darkSand: new THREE.MeshStandardMaterial({ color: 0x8d7652 }),
    concrete: new THREE.MeshStandardMaterial({ color: 0x777b76 }),
    darkConcrete: new THREE.MeshStandardMaterial({ color: 0x454b48 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x343d38 }),
    olive: new THREE.MeshStandardMaterial({ color: 0x515b3e }),
    lightOlive: new THREE.MeshStandardMaterial({ color: 0x73794e }),
    wood: new THREE.MeshStandardMaterial({ color: 0x76583b }),
    black: new THREE.MeshStandardMaterial({ color: 0x171b19 }),
    glass: new THREE.MeshStandardMaterial({
        color: 0x344b52,
        metalness: 0.3,
        roughness: 0.3
    })
};

// ==========================================
// 4. HELPER FUNCTIONS
// ==========================================

function box(x, y, z, width, height, depth, material, parent = scene) {
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        material
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);

    return mesh;
}

function cylinder(x, y, z, radiusTop, radiusBottom, height, material, parent = scene) {
    const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(
            radiusTop,
            radiusBottom,
            height,
            8
        ),
        material
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);

    return mesh;
}

// ==========================================
// 5. TERRAIN
// ==========================================

const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(220, 220),
    materials.sand
);

ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Ground details
for (let i = 0; i < 100; i++) {
    const x = Math.random() * 180 - 90;
    const z = Math.random() * 180 - 90;
    const size = Math.random() * 2 + 0.5;

    box(
        x,
        0.025,
        z,
        size,
        0.04,
        size * 0.7,
        materials.darkSand
    );
}

// ==========================================
// 6. DISTANT MOUNTAINS
// ==========================================

for (let i = 0; i < 16; i++) {
    const mountain = new THREE.Mesh(
        new THREE.ConeGeometry(
            Math.random() * 18 + 12,
            Math.random() * 30 + 20,
            5
        ),
        new THREE.MeshStandardMaterial({
            color: i % 2 === 0 ? 0x777b70 : 0x666d66
        })
    );

    const angle = (i / 16) * Math.PI * 2;
    mountain.position.set(
        Math.cos(angle) * 105,
        10,
        Math.sin(angle) * 105
    );

    mountain.scale.y = 1.2;
    scene.add(mountain);
}

// ==========================================
// 7. MILITARY BUNKER
// ==========================================

function createBunker(x, z) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    scene.add(group);

    box(0, 2, 0, 16, 4, 12, materials.concrete, group);
    box(0, 4.1, 0, 17, 0.5, 13, materials.darkConcrete, group);

    // Entrance
    box(0, 1.4, 6.1, 3, 2.8, 0.3, materials.black, group);

    // Windows
    for (const side of [-1, 1]) {
        box(
            side * 5,
            2.5,
            6.15,
            2,
            0.8,
            0.2,
            materials.black,
            group
        );
    }

    // Number 01 sign
    const sign = box(
        0,
        3.2,
        6.2,
        2.4,
        0.7,
        0.15,
        materials.olive,
        group
    );

    sign.userData.label = "01";

    // Roof equipment
    box(5, 4.8, -3, 2, 0.8, 2, materials.metal, group);

    return group;
}

createBunker(0, -32);

// ==========================================
// 8. WATCHTOWER
// ==========================================

function createWatchtower(x, z) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    scene.add(group);

    const legPositions = [
        [-2, -2],
        [2, -2],
        [-2, 2],
        [2, 2]
    ];

    for (const [lx, lz] of legPositions) {
        box(
            lx,
            4,
            lz,
            0.5,
            8,
            0.5,
            materials.metal,
            group
        );
    }

    box(0, 8, 0, 6, 0.5, 6, materials.wood, group);

    box(0, 10, 0, 6, 3.5, 6, materials.olive, group);

    box(0, 12, 0, 7, 0.4, 7, materials.darkConcrete, group);

    // Observation windows
    for (let i = -1; i <= 1; i++) {
        box(i * 1.6, 10.2, 3.05, 1, 1, 0.1, materials.black, group);
    }

    // Ladder
    for (let i = 0; i < 8; i++) {
        box(-3.1, i + 0.7, 2, 0.15, 0.12, 1.5, materials.metal, group);
    }

    return group;
}

createWatchtower(-25, -25);
createWatchtower(32, -35);

// ==========================================
// 9. MILITARY CONTAINERS
// ==========================================

function createContainer(x, z, rotation = 0) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotation;
    scene.add(group);

    box(0, 1.4, 0, 12, 2.8, 3, materials.olive, group);

    for (let i = -5; i <= 5; i++) {
        box(
            i,
            1.4,
            1.56,
            0.08,
            2.5,
            0.08,
            materials.darkConcrete,
            group
        );
    }

    box(0, 2.9, 0, 12.1, 0.15, 3.1, materials.darkConcrete, group);

    return group;
}

createContainer(19, -15);
createContainer(34, -15, Math.PI / 2);
createContainer(-34, 3, Math.PI / 2);

// ==========================================
// 10. SANDBAGS
// ==========================================

function createSandbags(x, z, count = 5, rotation = 0) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotation;
    scene.add(group);

    const bagMaterial = new THREE.MeshStandardMaterial({
        color: 0x9b8a68
    });

    for (let i = 0; i < count; i++) {
        const bag = new THREE.Mesh(
            new THREE.BoxGeometry(1.7, 0.7, 0.8),
            bagMaterial
        );

        bag.position.set(i * 1.5, 0.4, 0);
        bag.rotation.y = Math.random() * 0.08;
        bag.castShadow = true;
        group.add(bag);
    }

    return group;
}

createSandbags(-10, 4, 7);
createSandbags(10, -4, 7);
createSandbags(-25, -5, 5, Math.PI / 2);
createSandbags(25, 8, 5, Math.PI / 2);

// ==========================================
// 11. MILITARY TRUCK
// ==========================================

function createTruck(x, z) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    scene.add(group);

    // Main body
    box(0, 1.6, 0, 4.5, 1.8, 8, materials.olive, group);

    // Cabin
    box(0, 2.8, 2.2, 4.2, 1.8, 3, materials.olive, group);

    // Windshield
    box(0, 3, 3.75, 3.4, 1, 0.1, materials.glass, group);

    // Wheels
    for (const wx of [-2.2, 2.2]) {
        for (const wz of [-2.5, 2.5]) {
            const wheel = cylinder(
                wx,
                0.9,
                wz,
                0.85,
                0.85,
                0.5,
                materials.black,
                group
            );

            wheel.rotation.z = Math.PI / 2;
        }
    }

    // Front bumper
    box(0, 0.8, 4.1, 4.8, 0.3, 0.4, materials.metal, group);

    return group;
}

createTruck(24, 18);

// ==========================================
// 12. BARRIERS AND FENCES
// ==========================================

function createBarrier(x, z, rotation = 0) {
    const barrier = box(
        x,
        0.8,
        z,
        4,
        1.6,
        0.8,
        materials.concrete
    );

    barrier.rotation.y = rotation;
    return barrier;
}

for (let i = 0; i < 7; i++) {
    createBarrier(-15 + i * 5, 22);
}

function createFence(x, z, length, rotation = 0) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotation;
    scene.add(group);

    box(0, 1.5, 0, length, 0.12, 0.12, materials.metal, group);
    box(0, 0.5, 0, length, 0.12, 0.12, materials.metal, group);

    const posts = Math.floor(length / 3);

    for (let i = 0; i <= posts; i++) {
        box(
            -length / 2 + i * 3,
            1,
            0,
            0.15,
            2,
            0.15,
            materials.metal,
            group
        );
    }

    return group;
}

createFence(-45, -15, 35);
createFence(45, -15, 35);
createFence(0, -55, 90);

// ==========================================
// 13. ENEMY TARGETS
// ==========================================

const enemies = [];

function createEnemy(x, z) {
    const enemy = new THREE.Group();
    enemy.position.set(x, 0, z);
    scene.add(enemy);

    const uniform = new THREE.MeshStandardMaterial({
        color: 0x4d5841
    });

    const skin = new THREE.MeshStandardMaterial({
        color: 0xb58d6b
    });

    const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 1.1, 0.45),
        uniform
    );
    body.position.y = 1.35;
    enemy.add(body);

    const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.3, 10, 8),
        skin
    );
    head.position.y = 2.1;
    enemy.add(head);

    const helmet = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 10, 6),
        materials.olive
    );
    helmet.position.y = 2.3;
    helmet.scale.y = 0.6;
    enemy.add(helmet);

    for (const side of [-1, 1]) {
        const leg = new THREE.Mesh(
            new THREE.BoxGeometry(0.28, 0.9, 0.35),
            uniform
        );
        leg.position.set(side * 0.2, 0.45, 0);
        enemy.add(leg);

        const arm = new THREE.Mesh(
            new THREE.BoxGeometry(0.25, 0.9, 0.3),
            uniform
        );
        arm.position.set(side * 0.5, 1.4, 0);
        enemy.add(arm);
    }

    enemy.userData.health = 100;
    enemy.userData.enemy = true;

    enemy.traverse((object) => {
        if (object.isMesh) {
            object.userData.enemy = enemy;
        }
    });

    enemies.push(enemy);
    return enemy;
}

createEnemy(-8, -15);
createEnemy(8, -20);
createEnemy(-18, -35);
createEnemy(18, -40);
createEnemy(0, -48);
createEnemy(35, 5);

// ==========================================
// 14. PLAYER SETTINGS
// ==========================================

const player = {
    health: 100,
    armor: 50,
    speed: 5,
    sprintSpeed: 8,
    jumpSpeed: 7,
    velocityY: 0,
    grounded: true
};

const keys = {};

let ammo = 30;
let reserveAmmo = 120;
let kills = 0;
let isReloading = false;
let canShoot = true;
let gameStarted = false;

const clock = new THREE.Clock();
const raycaster = new THREE.Raycaster();

const startButton = document.getElementById("startButton");
const menu = document.getElementById("menu");

// ==========================================
// 15. START GAME
// ==========================================

startButton.addEventListener("click", () => {
    gameStarted = true;
    renderer.domElement.requestPointerLock();
});

document.addEventListener("pointerlockchange", () => {
    if (document.pointerLockElement === renderer.domElement) {
        menu.style.display = "none";
    } else {
        menu.style.display = "flex";
    }
});

// ==========================================
// 16. KEYBOARD INPUT
// ==========================================

document.addEventListener("keydown", (event) => {
    keys[event.code] = true;

    if (event.code === "Space") {
        event.preventDefault();

        if (player.grounded && gameStarted) {
            player.velocityY = player.jumpSpeed;
            player.grounded = false;
        }
    }

    if (event.code === "KeyR") {
        reload();
    }
});

document.addEventListener("keyup", (event) => {
    keys[event.code] = false;
});

// ==========================================
// 17. MOUSE LOOK
// ==========================================

document.addEventListener("mousemove", (event) => {
    if (document.pointerLockElement !== renderer.domElement) return;

    const sensitivity = 0.002;

    camera.rotation.order = "YXZ";
    camera.rotation.y -= event.movementX * sensitivity;
    camera.rotation.x -= event.movementY * sensitivity;

    camera.rotation.x = THREE.MathUtils.clamp(
        camera.rotation.x,
        -Math.PI / 2,
        Math.PI / 2
    );
});

// ==========================================
// 18. PLAYER MOVEMENT
// ==========================================

const playerDirection = new THREE.Vector3();
const forward = new THREE.Vector3();
const right = new THREE.Vector3();

function updateMovement(delta) {
    if (document.pointerLockElement !== renderer.domElement) return;

    const movingForward = keys["KeyW"];
    const movingBackward = keys["KeyS"];
    const movingLeft = keys["KeyA"];
    const movingRight = keys["KeyD"];

    forward.set(0, 0, -1);
    forward.applyQuaternion(camera.quaternion);
    forward.y = 0;
    forward.normalize();

    right.set(1, 0, 0);
    right.applyQuaternion(camera.quaternion);
    right.y = 0;
    right.normalize();

    playerDirection.set(0, 0, 0);

    if (movingForward) playerDirection.add(forward);
    if (movingBackward) playerDirection.sub(forward);
    if (movingRight) playerDirection.add(right);
    if (movingLeft) playerDirection.sub(right);

    if (playerDirection.length() > 0) {
        playerDirection.normalize();

        const speed = keys["ShiftLeft"]
            ? player.sprintSpeed
            : player.speed;

        camera.position.addScaledVector(
            playerDirection,
            speed * delta
        );
    }

    // Jump physics
    player.velocityY -= 18 * delta;
    camera.position.y += player.velocityY * delta;

    if (camera.position.y <= 1.7) {
        camera.position.y = 1.7;
        player.velocityY = 0;
        player.grounded = true;
    }

    // Map boundary
    camera.position.x = THREE.MathUtils.clamp(
        camera.position.x,
        -95,
        95
    );

    camera.position.z = THREE.MathUtils.clamp(
        camera.position.z,
        -95,
        95
    );
}

// ==========================================
// 19. SHOOTING
// ==========================================

function shoot() {
    if (!gameStarted) return;
    if (document.pointerLockElement !== renderer.domElement) return;
    if (!canShoot || isReloading) return;

    if (ammo <= 0) {
        reload();
        return;
    }

    ammo--;
    updateHUD();

    canShoot = false;

    raycaster.setFromCamera(
        new THREE.Vector2(0, 0),
        camera
    );

    const targets = [];

    for (const enemy of enemies) {
        if (enemy.parent) {
            enemy.traverse((object) => {
                if (object.isMesh) targets.push(object);
            });
        }
    }

    const hits = raycaster.intersectObjects(targets, false);

    if (hits.length > 0 && hits[0].distance < 80) {
        const enemy = hits[0].object.userData.enemy;

        if (enemy && enemy.parent) {
            enemy.userData.health -= 25;

            if (enemy.userData.health <= 0) {
                scene.remove(enemy);

                const index = enemies.indexOf(enemy);
                if (index !== -1) enemies.splice(index, 1);

                kills++;
                updateHUD();
            }
        }
    }

    setTimeout(() => {
        canShoot = true;
    }, 100);
}

document.addEventListener("mousedown", (event) => {
    if (event.button === 0) shoot();
});

// ==========================================
// 20. RELOAD
// ==========================================

function reload() {
    if (isReloading) return;
    if (ammo === 30) return;
    if (reserveAmmo <= 0) return;

    isReloading = true;
    document.getElementById("reloadText").textContent = "RELOADING...";

    setTimeout(() => {
        const needed = 30 - ammo;
        const amount = Math.min(needed, reserveAmmo);

        ammo += amount;
        reserveAmmo -= amount;

        isReloading = false;
        updateHUD();
    }, 1500);
}

// ==========================================
// 21. HUD
// ==========================================

function updateHUD() {
    document.getElementById("health").textContent = player.health;
    document.getElementById("armor").textContent = player.armor;
    document.getElementById("ammo").textContent = ammo;
    document.getElementById("kills").textContent = kills;

    document.getElementById("reloadText").textContent =
        isReloading ? "RELOADING..." : "";
}

// ==========================================
// 22. SIMPLE DAMAGE TEST
// ==========================================

function takeDamage(amount) {
    if (player.armor > 0) {
        const absorbed = Math.min(player.armor, amount);
        player.armor -= absorbed;
        amount -= absorbed;
    }

    player.health = Math.max(0, player.health - amount);

    updateHUD();

    const flash = document.getElementById("damageFlash");
    flash.style.background = "rgba(180, 20, 20, 0.35)";

    setTimeout(() => {
        flash.style.background = "rgba(180, 20, 20, 0)";
    }, 150);
}

// ==========================================
// 23. GAME LOOP
// ==========================================

function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);

    updateMovement(delta);

    renderer.render(scene, camera);
}

updateHUD();
animate();

// ==========================================
// 24. WINDOW RESIZE
// ==========================================

window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});
