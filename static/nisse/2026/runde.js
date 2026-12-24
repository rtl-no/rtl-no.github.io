// The invitation fragment stays in the browser. Each visit has four
// three-character base36 fields: cabin, minutes since midnight, map x and y.
function showRoute() {
  const code = location.hash.slice(1);
  const section = document.querySelector('section');
  const missing = document.querySelector('#missing');
  const map = document.querySelector('.map');
  const times = document.querySelector('#times');
  map.querySelectorAll('button').forEach(el => el.remove());
  times.replaceChildren();
  missing.hidden = false;
  section.hidden = true;
  if (!/^[a-z0-9]{60}$/.test(code)) return;
  const stops = code.match(/.{12}/g).map(row =>
    row.match(/.../g).map(value => parseInt(value, 36)));
  if (stops.some(([n,m,x,y]) => !n || n > 999 || m >= 1440 ||
    x < 280 || x > 770 || y < 110 || y > 420)) return;
  const two = value => String(value).padStart(2, '0');
  stops.forEach(([number,minutes,x,y],i) => {
    const time = two(Math.floor(minutes / 60)) + '.' + two(minutes % 60);
    const pin = document.createElement('button');
    pin.style.left = (x - 225) / 6 + '%';
    pin.style.top = (y - 42) / 4.12 + '%';
    pin.textContent = number;
    pin.setAttribute('aria-label','Hytte ' + number + ' klokken ' + time);
    const row = document.createElement('button');
    row.innerHTML = '<i>' + (i+1) + '</i> Hytte ' + number + '<strong>' + time + '</strong>';
    pin.onclick = row.onclick = () => {
      section.querySelectorAll('button').forEach(el =>
        el.setAttribute('aria-pressed', String(el === pin || el === row)));
    };
    map.append(pin);
    times.append(row);
    if (!i) pin.click();
  });
  missing.hidden = true;
  section.hidden = false;
}
window.addEventListener('hashchange', showRoute);
showRoute();
