/* ==========================================================================
   KeyQuest Arcade — Visual QWERTY Keyboard & Finger Zone Guide
   ========================================================================== */
window.KeyQuest = window.KeyQuest || {};

(function (KQ) {
  const ROWS = [
    [
      { key: '1', shift: '!', zone: 'lp' },
      { key: '2', shift: '@', zone: 'lr' },
      { key: '3', shift: '#', zone: 'lm' },
      { key: '4', shift: '$', zone: 'li' },
      { key: '5', shift: '%', zone: 'li' },
      { key: '6', shift: '^', zone: 'ri' },
      { key: '7', shift: '&', zone: 'ri' },
      { key: '8', shift: '*', zone: 'rm' },
      { key: '9', shift: '(', zone: 'rr' },
      { key: '0', shift: ')', zone: 'rp' },
      { key: '-', shift: '_', zone: 'rp' }
    ],
    [
      { key: 'q', shift: 'Q', zone: 'lp' },
      { key: 'w', shift: 'W', zone: 'lr' },
      { key: 'e', shift: 'E', zone: 'lm' },
      { key: 'r', shift: 'R', zone: 'li' },
      { key: 't', shift: 'T', zone: 'li' },
      { key: 'y', shift: 'Y', zone: 'ri' },
      { key: 'u', shift: 'U', zone: 'ri' },
      { key: 'i', shift: 'I', zone: 'rm' },
      { key: 'o', shift: 'O', zone: 'rr' },
      { key: 'p', shift: 'P', zone: 'rp' }
    ],
    [
      { key: 'a', shift: 'A', zone: 'lp' },
      { key: 's', shift: 'S', zone: 'lr' },
      { key: 'd', shift: 'D', zone: 'lm' },
      { key: 'f', shift: 'F', zone: 'li', bump: true },
      { key: 'g', shift: 'G', zone: 'li' },
      { key: 'h', shift: 'H', zone: 'ri' },
      { key: 'j', shift: 'J', zone: 'ri', bump: true },
      { key: 'k', shift: 'K', zone: 'rm' },
      { key: 'l', shift: 'L', zone: 'rr' },
      { key: ';', shift: ':', zone: 'rp' },
      { key: "'", shift: '"', zone: 'rp' }
    ],
    [
      { key: 'ShiftLeft', label: 'Shift', zone: 'lp', special: 'shift' },
      { key: 'z', shift: 'Z', zone: 'lp' },
      { key: 'x', shift: 'X', zone: 'lr' },
      { key: 'c', shift: 'C', zone: 'lm' },
      { key: 'v', shift: 'V', zone: 'li' },
      { key: 'b', shift: 'B', zone: 'li' },
      { key: 'n', shift: 'N', zone: 'ri' },
      { key: 'm', shift: 'M', zone: 'ri' },
      { key: ',', shift: '<', zone: 'rm' },
      { key: '.', shift: '>', zone: 'rr' },
      { key: '/', shift: '?', zone: 'rp' },
      { key: 'ShiftRight', label: 'Shift', zone: 'rp', special: 'shift' }
    ],
    [
      { key: ' ', label: 'SPACE', zone: 'thumb', special: 'space' }
    ]
  ];

  const ZONE_NAMES = {
    lp: 'Left Pinky Finger',
    lr: 'Left Ring Finger',
    lm: 'Left Middle Finger',
    li: 'Left Index Finger',
    ri: 'Right Index Finger',
    rm: 'Right Middle Finger',
    rr: 'Right Ring Finger',
    rp: 'Right Pinky Finger',
    thumb: 'Either Thumb'
  };

  const CHAR_LOOKUP = {};
  for (const row of ROWS) {
    for (const def of row) {
      if (!def.special) {
        CHAR_LOOKUP[def.key] = { base: def.key, needsShift: false, zone: def.zone };
        if (def.shift) {
          CHAR_LOOKUP[def.shift] = { base: def.key, needsShift: true, zone: def.zone };
        }
      } else if (def.special === 'space') {
        CHAR_LOOKUP[' '] = { base: ' ', needsShift: false, zone: 'thumb' };
      }
    }
  }

  let keyElements = new Map();
  let onVirtualKeyCallback = null;

  function render(container, onKeyTap) {
    container.innerHTML = '';
    keyElements = new Map();
    onVirtualKeyCallback = onKeyTap;

    for (const row of ROWS) {
      const rowEl = document.createElement('div');
      rowEl.className = 'kb-row';

      for (const def of row) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.tabIndex = -1; // Keep physical keyboard play clean without tab clutter
        btn.className = `kb-key zone-${def.zone}`;
        if (def.bump) btn.classList.add('is-home-bump');
        if (def.special === 'shift') btn.classList.add('is-wide-shift');
        if (def.special === 'space') btn.classList.add('is-space');

        if (def.special) {
          btn.textContent = def.label;
          btn.dataset.key = def.key;
        } else {
          const isAlpha = /^[a-z]$/.test(def.key);
          if (!isAlpha && def.shift) {
            const topSpan = document.createElement('span');
            topSpan.className = 'kb-shift-char';
            topSpan.textContent = def.shift;
            btn.appendChild(topSpan);
          }
          const mainSpan = document.createElement('span');
          mainSpan.textContent = isAlpha ? def.key.toUpperCase() : def.key;
          btn.appendChild(mainSpan);
          btn.dataset.key = def.key;
        }

        // Allow touch/mouse kids to tap keys directly too
        if (def.special !== 'shift') {
          btn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            if (typeof onVirtualKeyCallback === 'function') {
              onVirtualKeyCallback(def.key);
            }
          });
        }

        keyElements.set(def.key, btn);
        rowEl.appendChild(btn);
      }

      container.appendChild(rowEl);
    }
  }

  function highlightTarget(char) {
    for (const el of keyElements.values()) {
      el.classList.remove('is-target');
    }
    if (!char) return null;

    const info = CHAR_LOOKUP[char];
    if (!info) return null;

    const baseBtn = keyElements.get(info.base);
    if (baseBtn) baseBtn.classList.add('is-target');

    let shiftNote = '';
    if (info.needsShift) {
      const isLeftHand = info.zone.startsWith('l');
      const shiftKey = isLeftHand ? 'ShiftRight' : 'ShiftLeft';
      const shiftBtn = keyElements.get(shiftKey);
      if (shiftBtn) shiftBtn.classList.add('is-target');
      shiftNote = isLeftHand ? ' + Right Shift' : ' + Left Shift';
    }

    return {
      displayKey: char === ' ' ? 'SPACE' : char,
      fingerText: (ZONE_NAMES[info.zone] || 'Finger') + shiftNote
    };
  }

  function flashKey(rawKey, isCorrect) {
    const info = CHAR_LOOKUP[rawKey];
    const baseKey = info ? info.base : rawKey;
    const btn = keyElements.get(baseKey);
    if (!btn) return;

    const cls = isCorrect ? 'is-pressed' : 'is-wrong-flash';
    btn.classList.add(cls);
    window.setTimeout(() => {
      btn.classList.remove(cls);
    }, 180);
  }

  KQ.Keyboard = {
    render,
    highlightTarget,
    flashKey
  };
})(window.KeyQuest);
