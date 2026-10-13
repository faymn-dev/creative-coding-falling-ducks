import { Duck } from "./duck";
import type { GameObject } from "./game-object";

export class Scene {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;

  width: number = 0;
  height: number = 0;

  gameObjects: GameObject[] = [];

  images: Record<string, HTMLImageElement> = {};

  frameCount = 0;

  floor = true;

  constructor() {
    this.canvas = document.querySelector("canvas")!;
    this.ctx = this.canvas.getContext("2d")!;
  }

  add(gameObject: GameObject) {
    gameObject.scene = this;
    gameObject.mount();
    this.gameObjects.push(gameObject);
  }

  find(tag: string) {
    return this.gameObjects.find((gameObject) => gameObject.tags.includes(tag)) || null;
  }

  findAll(tag: string) {
    return this.gameObjects.filter((gameObject) => gameObject.tags.includes(tag));
  }

  private resize() {
    this.width = innerWidth;
    this.height = innerHeight;

    this.canvas.width = this.width;
    this.canvas.height = this.height;
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
  }

  async mount() {
    this.resize();
    addEventListener("resize", this.resize.bind(this));
    addEventListener("keydown", (e) => {
      if (e.key === " ") {
        this.add(new Duck());
      } else if (e.key === "ArrowDown") {
        this.floor = false;
      }
    });

    await this.loadImages();
  }

  private async loadImages() {
    this.images = {
      duck: await Scene.loadImage("/duck.png"),
    };
  }

  static loadImage(path: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = path;
    });
  }

  start() {
    const animate = () => {
      requestAnimationFrame(animate);

      this.frameCount += 1;

      if (this.gameObjects.length < 50 && this.frameCount % 4 === 0 && this.floor) {
        this.add(new Duck());
      }

      if (this.gameObjects.length === 0) {
        this.floor = true;
      }

      for (let i = this.gameObjects.length - 1; i >= 0; i--) {
        const gameObject = this.gameObjects[i];
        if (gameObject.__queueFree) {
          this.gameObjects.splice(i, 1);
        }
      }

      for (const gameObject of this.gameObjects) {
        gameObject.update();
      }

      this.ctx.clearRect(0, 0, this.width, this.height);
      for (const gameObject of this.gameObjects) {
        gameObject.render();
      }
    };

    requestAnimationFrame(animate);
  }
}
