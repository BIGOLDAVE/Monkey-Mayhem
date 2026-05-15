export default class HUD {
  constructor(scene) {
    this.scene = scene;
    this._el = document.getElementById('hud');
    this._el.innerHTML = '';
    this._el.style.cssText = `
      position:absolute; top:0; left:0; width:100%; height:100%;
      pointer-events:none; font-family:'Courier New',monospace;
    `;

    // Score top-right
    this._scoreEl = this._make('div', {
      position: 'absolute', top: '12px', right: '16px',
      fontSize: '20px', color: '#ffe066', textShadow: '1px 1px 0 #000',
    });
    // Wave top-left
    this._waveEl = this._make('div', {
      position: 'absolute', top: '12px', left: '16px',
      fontSize: '20px', color: '#88ff88', textShadow: '1px 1px 0 #000',
    });
    // Multiplier center-top
    this._multEl = this._make('div', {
      position: 'absolute', top: '10px', left: '50%', transform: 'translateX(-50%)',
      fontSize: '26px', fontWeight: 'bold', color: '#ff8800',
      textShadow: '2px 2px 0 #000', display: 'none',
    });
    // HP hearts bottom-left
    this._hpEl = this._make('div', {
      position: 'absolute', bottom: '14px', left: '16px',
      fontSize: '22px',
    });
    // Weapon bottom-right
    this._weaponEl = this._make('div', {
      position: 'absolute', bottom: '14px', right: '16px',
      fontSize: '18px', color: '#fff', textShadow: '1px 1px 0 #000',
      textAlign: 'right',
    });
    // Flash message center
    this._flashEl = this._make('div', {
      position: 'absolute', top: '50%', left: '50%',
      transform: 'translate(-50%, -50%)',
      fontSize: '28px', fontWeight: 'bold', color: '#fff',
      textShadow: '2px 2px 0 #000', display: 'none',
      textAlign: 'center',
    });
  }

  _make(tag, styles) {
    const el = document.createElement(tag);
    Object.assign(el.style, styles);
    this._el.appendChild(el);
    return el;
  }

  update({ score, wave, hp, maxHp, multiplier, weaponName, ammo }) {
    this._scoreEl.textContent = `Score: ${score}`;
    this._waveEl.textContent = `Wave ${wave}`;

    // Hearts
    const hearts = '♥'.repeat(hp) + '♡'.repeat(maxHp - hp);
    this._hpEl.innerHTML = `<span style="color:#ff4444">${'♥'.repeat(hp)}</span><span style="color:#555">${'♡'.repeat(maxHp - hp)}</span>`;

    // Multiplier
    if (multiplier > 1) {
      this._multEl.style.display = 'block';
      this._multEl.textContent = `×${multiplier} COMBO!`;
    } else {
      this._multEl.style.display = 'none';
    }

    // Weapon
    this._weaponEl.textContent = `[${weaponName}]  ${ammo}`;
  }

  flash(msg, duration = 2000) {
    this._flashEl.textContent = msg;
    this._flashEl.style.display = 'block';
    clearTimeout(this._flashTimeout);
    this._flashTimeout = setTimeout(() => {
      this._flashEl.style.display = 'none';
    }, duration);
  }

  destroy() {
    this._el.innerHTML = '';
  }
}
