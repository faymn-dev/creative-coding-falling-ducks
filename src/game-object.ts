import type { Scene } from "./scene";

export class GameObject {
  tags: string[] = [];
  scene!: Scene;
  __queueFree = false;

  mount() {}
  update() {}
  render() {}

  remove() {
    this.__queueFree = true;
  }
}
