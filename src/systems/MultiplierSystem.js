export default class MultiplierSystem {
  constructor() {
    this.value = 1;
    this._timer = 0;
    this._timeout = 3000; // ms to hold combo
  }

  onKill() {
    this.value = Math.min(this.value + 1, 9);
    this._timer = this._timeout;
    return this.value;
  }

  update(delta) {
    if (this._timer > 0) {
      this._timer -= delta;
      if (this._timer <= 0) {
        this.value = 1;
      }
    }
  }

  reset() {
    this.value = 1;
    this._timer = 0;
  }
}
