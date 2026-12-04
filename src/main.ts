import * as THREE from "three";

enum Face {
  up = "U",
  down = "D",
  front = "F",
  back = "B",
  right = "R",
  left = "L",
}

const colors: Record<Face, number> = {
  // White
  [Face.up]: 0xffffff,
  // Yellow
  [Face.down]: 0xffd500,
  // Green
  [Face.front]: 0x009b48,
  // Blue
  [Face.back]: 0x0046ad,
  // Red
  [Face.right]: 0xb71234,
  // Orange
  [Face.left]: 0xff8000,
};

// Order matters: three.js keeps the sides of a box as +x, -x, +y, -y, +z, -z.
const cubeSides = [
  Face.right,
  Face.left,
  Face.up,
  Face.down,
  Face.front,
  Face.back,
];

class Rubik {
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly cube: THREE.Group;

  public constructor() {
    this.scene = new THREE.Scene();
    this.camera = Rubik.createCamera();
    this.renderer = Rubik.createRenderer();
    this.cube = Rubik.createCube();

    this.scene.add(this.cube);
  }

  private static createCamera(): THREE.PerspectiveCamera {
    const aspect = window.innerWidth / window.innerHeight;
    const fieldOfView = 75;
    const near = 0.1;
    const far = 1000;
    const camera = new THREE.PerspectiveCamera(fieldOfView, aspect, near, far);
    const distance = 6;
    camera.position.setZ(distance);
    return camera;
  }

  private static createRenderer(): THREE.WebGLRenderer {
    const renderer = new THREE.WebGLRenderer();
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);
    return renderer;
  }

  private static createCube(): THREE.Group {
    const cube = new THREE.Group();
    cube.add(Rubik.createCore());
    for (const piece of Rubik.createPieces()) {
      cube.add(piece);
    }
    return cube;
  }

  // A black box just under the surface fills the gaps between the pieces.
  // That keeps the colored inner sides of the pieces hidden.
  private static createCore(): THREE.Mesh {
    const size = 2.936;
    const geometry = new THREE.BoxGeometry(size, size, size);
    const material = new THREE.MeshBasicMaterial({ color: 0x000000 });
    return new THREE.Mesh(geometry, material);
  }

  // 27 small cubes, each a little smaller than its cell so a gap shows.
  private static createPieces(): THREE.Mesh[] {
    const size = 0.94;
    const geometry = new THREE.BoxGeometry(size, size, size);
    const materials = Rubik.createMaterials();
    const positions = Rubik.createPositions();
    const pieces: THREE.Mesh[] = [];
    for (const position of positions) {
      const piece = new THREE.Mesh(geometry, materials);
      piece.position.copy(position);
      pieces.push(piece);
    }
    return pieces;
  }

  // The 27 cell centers, 3 along each axis.
  private static createPositions(): THREE.Vector3[] {
    const lowest = -1;
    const highest = 1;
    const step = 1;
    const positions: THREE.Vector3[] = [];
    for (let column = lowest; column <= highest; column += step) {
      for (let row = lowest; row <= highest; row += step) {
        for (let layer = lowest; layer <= highest; layer += step) {
          const position = new THREE.Vector3(column, row, layer);
          positions.push(position);
        }
      }
    }
    return positions;
  }

  private static createMaterials(): THREE.MeshBasicMaterial[] {
    const materials: THREE.MeshBasicMaterial[] = [];
    for (const face of cubeSides) {
      const material = new THREE.MeshBasicMaterial({ color: colors[face] });
      materials.push(material);
    }
    return materials;
  }

  public start(): void {
    this.renderer.setAnimationLoop(this.animate);
  }

  private readonly animate = (time: number): void => {
    const pitchDivisor = 2000;
    const yawDivisor = 1000;
    const pitch = time / pitchDivisor;
    const yaw = time / yawDivisor;
    const roll = 0;
    this.cube.rotation.set(pitch, yaw, roll);

    this.renderer.render(this.scene, this.camera);
  };
}

const rubik = new Rubik();
rubik.start();
