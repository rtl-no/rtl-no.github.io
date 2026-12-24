// Hytte, besøksstart og posisjon i kartets koordinatsystem.
const stops = [
  [384, '17.30', 495, 218],
  [391, '17.40', 513, 237],
  [516, '18.00', 331, 395],
  [372, '18.20', 477, 391],
  [461, '18.30', 651, 123],
  [188, '18.45', 744, 309]
];

// Fjern koden fra gamle invitasjoner når lenken åpnes.
if (/^#[a-z0-9]{60}$/.test(location.hash)) {
  history.replaceState(null, '', location.pathname + location.search);
}

function showRoute() {
  const section = document.querySelector('section');
  const map = document.querySelector('.map');
  const times = document.querySelector('#times');
  stops.forEach(([number,time,x,y],i) => {
    const pin = document.createElement('button');
    pin.style.left = (x - 225) / 6 + '%';
    pin.style.top = (y - 42) / 4.12 + '%';
    pin.textContent = number;
    pin.setAttribute('aria-label','Hytte ' + number + ' klokken ' + time);
    const row = document.createElement('button');
    row.innerHTML = '<i>' + (i+1) + '</i> Hytte ' + number + '<strong>' + time + '</strong>';
    pin.onclick = row.onclick = () => {
      document.querySelector('#details').href = 'kart/#' + number;
      section.querySelectorAll('button').forEach(el =>
        el.setAttribute('aria-pressed', String(el === pin || el === row)));
    };
    map.append(pin);
    times.append(row);
    if (!i) pin.click();
  });

  section.hidden = false;
}

if (document.querySelector('#times')) showRoute();
