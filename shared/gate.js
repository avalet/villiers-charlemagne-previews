(function () {
  async function sha256Hex(str) {
    const buf = new TextEncoder().encode(str);
    const hashBuf = await crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(hashBuf))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }

  document.addEventListener('DOMContentLoaded', () => {
    const company = document.body.dataset.company || 'cette entreprise';
    const expectedHash = (document.body.dataset.hash || '').trim().toLowerCase();
    const accent = document.body.dataset.accent || '';
    const storageKey = 'preview_unlocked_' + expectedHash.slice(0, 12);

    function unlock(skipAnim) {
      document.body.classList.remove('gate-locked');
      const gate = document.getElementById('preview-gate');
      if (gate) {
        if (skipAnim) {
          gate.remove();
        } else {
          gate.classList.add('gate-unlocked');
          setTimeout(() => gate.remove(), 560);
        }
      }
      if (!document.getElementById('preview-watermark')) {
        const badge = document.createElement('div');
        badge.id = 'preview-watermark';
        badge.className = 'preview-watermark';
        badge.innerHTML = `<span>Maquette privée &bull; ${company}</span><button type="button" id="relock-btn">Verrouiller</button>`;
        document.body.appendChild(badge);
        document.getElementById('relock-btn').addEventListener('click', () => {
          sessionStorage.removeItem(storageKey);
          location.reload();
        });
      }
      window.dispatchEvent(new Event('preview-unlocked'));
    }

    if (sessionStorage.getItem(storageKey) === '1') {
      unlock(true);
      return;
    }

    const gate = document.createElement('div');
    gate.id = 'preview-gate';
    if (accent) gate.style.setProperty('--g-accent', accent);
    gate.innerHTML = `
      <form class="gate-card" id="gate-form" autocomplete="off">
        <div class="gate-meta">
          <span class="gate-badge">Maquette privée</span>
          <span class="gate-code">Accès restreint</span>
        </div>
        <h1 class="gate-title">${company}</h1>
        <p class="gate-subtitle">Cet aperçu de refonte est réservé exclusivement à l'équipe de <strong>${company}</strong>. Veuillez saisir le mot de passe transmis par e-mail et confirmer la mention ci-dessous.</p>

        <div class="gate-field">
          <label for="gate-password">Mot de passe d'accès</label>
          <input class="gate-input" type="password" id="gate-password" placeholder="Saisissez le mot de passe" required autofocus>
        </div>

        <label class="gate-legal" for="gate-consent">
          <input type="checkbox" id="gate-consent">
          <span>
            Je reconnais que l'ensemble des textes, photographies, logos et marques présentés dans cette maquette appartiennent exclusivement à <strong>${company}</strong>. Cette page est une maquette de démonstration privée, non indexée, réalisée uniquement à titre de proposition de refonte à l'attention de <strong>${company}</strong>. Son contenu n'est ni revendiqué, ni partagé publiquement, ni utilisé à des fins commerciales sans l'accord écrit préalable de son propriétaire.
          </span>
        </label>

        <button type="submit" class="gate-btn" id="gate-submit" disabled>Accéder à la maquette</button>
        <div class="gate-error" id="gate-error" role="alert"></div>
      </form>
    `;
    document.body.appendChild(gate);

    const pwInput = document.getElementById('gate-password');
    const consentInput = document.getElementById('gate-consent');
    const submitBtn = document.getElementById('gate-submit');
    const errorEl = document.getElementById('gate-error');

    function syncButton() {
      submitBtn.disabled = !(consentInput.checked && pwInput.value.trim().length > 0);
    }

    pwInput.addEventListener('input', () => {
      errorEl.textContent = '';
      syncButton();
    });
    consentInput.addEventListener('change', () => {
      errorEl.textContent = '';
      syncButton();
    });

    document.getElementById('gate-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!consentInput.checked) {
        errorEl.textContent = 'Veuillez cocher la case de confirmation avant de continuer.';
        return;
      }
      const entered = pwInput.value.trim();
      const hashed = await sha256Hex(entered);
      if (hashed === expectedHash) {
        sessionStorage.setItem(storageKey, '1');
        unlock(false);
      } else {
        errorEl.textContent = 'Mot de passe incorrect. Veuillez vérifier le mot de passe reçu par e-mail.';
        pwInput.select();
      }
    });
  });
})();
