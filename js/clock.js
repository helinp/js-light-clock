var showHsl = false;

/**
 * Convertit une couleur HSL en RGB.
 * 
 * @param {number} h La teinte (Hue), comprise entre 0 et 1.
 * @param {number} l La luminosité (Lightness), comprise entre 0 et 1.
 * @param {number} s La saturation (Saturation), comprise entre 0 et 1.
 * @returns {number[]} Le tableau [r, g, b] représentant les composantes de la couleur en RGB.
 */
function hlsToRgb(h, l, s) {
  let r, g, b;
  if (s === 0) {
    r = g = b = l; // Dans le cas où la saturation est nulle, la couleur est un gris.
  } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

/**
* Cartographie une valeur d'un intervalle à un autre.
* 
* @param {number} value La valeur à cartographier.
* @param {number} start1 La borne inférieure de l'intervalle d'origine.
* @param {number} stop1 La borne supérieure de l'intervalle d'origine.
* @param {number} start2 La borne inférieure de l'intervalle de destination.
* @param {number} stop2 La borne supérieure de l'intervalle de destination.
* @returns {number} La valeur cartographiée dans l'intervalle de destination.
*/
function map(value, start1, stop1, start2, stop2) {
  return start2 + (stop2 - start2) * ((value - start1) / (stop1 - start1));
}

function getComplementaryRgb(r, g, b) {
  return [255 - r, 255 - g, 255 - b];
}

/**
 * Convertit l'heure actuelle en une couleur HSL.
 *  
 * @param {number} hour L'heure actuelle, comprise entre 0 et 23 -> devient la luminosité.
 * @param {number} minute La minute actuelle, comprise entre 0 et 59 -> devient la teinte.
 * @param {number} second La seconde actuelle, comprise entre 0 et 59 -> devient la saturation.
 * @returns {number[]} Le tableau [h, l, s] représentant les composantes de la couleur en HSL.
 * 
 */
function timeToHls(hour, minute, second) {
  let l;
  if (hour <= 11) {
    // De minuit à midi - Augmente la luminosité
    l = map(hour, 0, 11, 0, 100) / 100;
  } else {
    // De midi à minuit - Diminue la luminosité
    l = map(hour, 12, 23, 100, 0) / 100;
  }

  const h = map(minute, 0, 59, 0, 359) / 360;
  const s = map(second, 0, 59, 0, 100) / 100;

  return [h, l, s];
}

/**
* Met à jour l'horloge et change la couleur de fond en fonction de l'heure.
*/
function updateClock() {
  const now = new Date();
  const [h, l, s] = timeToHls(now.getHours(), now.getMinutes(), now.getSeconds());
  const [r, g, b] = hlsToRgb(h, l, s);
  const textLuminosity = getComplementaryLuminosityForText(l);
  const grayLevel = Math.round(textLuminosity * 255);

  document.body.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
  //document.getElementById('time').style.webkitTextStrokeColor = `rgba(${grayLevel}, ${grayLevel}, ${grayLevel}, .3)`;
  document.getElementById('time').style.webkitTextStrokeColor = `rgb(${getComplementaryRgb(r, g, b)})`;

  if (showHsl) {
    document.getElementById('time').innerText = `L${Math.round(l * 100)}%:H${Math.round(h * 360)}:S${Math.round(s * 100)}%`;
  } else {
    document.getElementById('time').innerText = now.toLocaleTimeString();
  }

  // update title 
  document.title = 'LHS Clock ' + now.toLocaleTimeString();
}

/**
 * Calcule une luminosité complémentaire ajustée finement pour le texte, basée sur la luminosité de la couleur de fond.
 * 
 * @param {number} backgroundLuminosity La luminosité de la couleur de fond, comprise entre 0 et 1.
 * @returns {number} La luminosité ajustée pour le texte, garantissant un contraste optimal.
 */
function getComplementaryLuminosityForText(backgroundLuminosity) {
  // Inverse la luminosité pour le contraste, puis ajuste légèrement pour éviter les extrêmes
  let textLuminosity = 1 - backgroundLuminosity;

  // Ajuste finement la luminosité pour éviter les valeurs trop extrêmes et améliorer la lisibilité
  textLuminosity = textLuminosity < 0.5 ? Math.max(textLuminosity, 0.2) : Math.min(textLuminosity, 0.8);

  return textLuminosity;
}


// Définit une mise à jour de l'horloge chaque seconde.
setInterval(updateClock, 1000);

document.addEventListener('DOMContentLoaded', (event) => {
  document.getElementById('time').addEventListener('mouseover', () => {
    showHsl = true;
    document.getElementById('time').style.fontSize = '15vh';
    updateClock(showHsl);
  }
  );
  document.getElementById('time').addEventListener('mouseleave', () => {
    showHsl = false;
    document.getElementById('time').style.fontSize = '25vh';
    updateClock(showHsl);
  }
  );
});
