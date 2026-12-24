// Kartverkets adressepunkter i EUREF89. 384 og 384B er separate adresser.
const points = {
  384: [61.3307271, 12.5843917, false],
  391: [61.3304135, 12.5855473, false],
  516: [61.3252860, 12.5750028, true],
  372: [61.3258472, 12.5840506, false],
  461: [61.3340000, 12.5941862, false],
  188: [61.3287324, 12.6003692, true]
};
const el = selector => document.querySelector(selector);
const notice = el('#notice');
let map, target, neighbours, position, selected;
const addresses = new Map();
if (window.L) {
  map = L.map('map', {minZoom: 14, maxZoom: 21});
  const tiles = L.tileLayer('https://cache.kartverket.no/v1/wmts/1.0.0/topo/default/webmercator/{z}/{y}/{x}.png', {
    maxNativeZoom: 18, maxZoom: 21, attribution: '© Kartverket, Geovekst og kommunene'
  }).addTo(map);
  tiles.on('tileerror', () => notice.textContent = 'Kartdata mangler. Prøv veibeskrivelsen eller feltkartet nedenfor.');
  L.control.scale({imperial:false}).addTo(map);
  target = L.layerGroup().addTo(map);
  neighbours = L.layerGroup().addTo(map);
  position = L.layerGroup().addTo(map);
  map.on('moveend', drawNeighbours);
} else {
  el('#map').hidden = el('#center').hidden = el('#gps').hidden = true;
  notice.textContent = 'Kunne ikke laste kartet. Bruk veibeskrivelsen eller feltkartet.';
}
function drawNeighbours() {
  neighbours.clearLayers();
  if (map.getZoom() < 17) return;
  const used = [map.latLngToContainerPoint(selected)];
  for (const [num, coords] of addresses) {
    if (!map.getBounds().contains(coords)) continue;
    const p = map.latLngToContainerPoint(coords);
    if (used.some(q => Math.abs(q.x-p.x)<48 && Math.abs(q.y-p.y)<38)) continue;
    used.push(p);
    L.marker(coords, {interactive:false,keyboard:false,icon:L.divIcon({
      className:'near',html:num,iconSize:[38,22]
    })}).addTo(neighbours);
  }
}
function center() {
  map.setView(selected, 18, {animate:false});
}
function choose() {
  const [n,time] = stops.find(([id]) => '#' + id === location.hash) || stops[0];
  const [lat,lon,verified] = points[n];
  const area = n === 188 ? 'Ryskdalen' : 'Solberglia';
  selected = [lat,lon];
  document.querySelectorAll('nav button').forEach(btn => btn.setAttribute('aria-pressed', btn.value === String(n)));
  el('h1').textContent = area + ' · ' + n;
  el('strong').textContent = time;
  el('#go').href = 'https://www.google.com/maps/dir/?api=1&destination=' + selected.join(',') + '&travelmode=driving';
  el('#point').textContent = area + ' hytteområde ' + n + ', 2423 Østby · ' + selected.join(', ');
  const landmarks = {
    384: 'Velg 384 uten B. Hytta ligger sørvest for 384B.',
    391: 'Se etter hytta øst for 389 og nord for 393.',
    516: 'Hytta ligger på sørsiden av veien, overfor 517.',
    372: 'Hytta ligger vest for svingen, mellom 370 og 374.',
    461: 'Hytta ligger sør for veien, sørøst for 460 og nord for 467.',
    188: 'Hytta ligger vest for veien, nord for 190.'
  };
  el('#info').textContent = landmarks[n] + ' Rød ring viser adressepunktet, som kan avvike fra inngangen.' +
    (verified ? '' : ' Kartverket har ikke merket dette punktet som verifisert. Sjekk nummeret på hytta.');
  if (!map) return;
  notice.textContent = '';
  target.clearLayers();
  center();
  for (const [radius,color] of [[22,'white'],[19,'#bc1222']]) {
    L.circleMarker(selected,{radius,color,weight:4,fill:false,interactive:false}).addTo(target);
  }
  L.marker(selected,{interactive:false,keyboard:false,zIndexOffset:1000,icon:L.divIcon({
    className:n === 384 ? 'pin west' : 'pin',html:String(n),iconSize:[62,34],iconAnchor:n === 384 ? [92,17] : [31,65]
  })}).addTo(target);
  drawNeighbours();
}
for (const [n,time] of stops) {
  const button = document.createElement('button');
  button.value = n;
  button.innerHTML = n + '<span>' + time + '</span>';
  button.onclick = () => location.hash === '#' + n ? choose() : location.hash = n;
  el('nav').append(button);
}
window.addEventListener('hashchange', choose);
choose();
el('#center').onclick = center;
el('#gps').onclick = () => {
  if (!navigator.geolocation) {
    notice.textContent = 'Posisjon er ikke tilgjengelig i denne nettleseren.';
    return;
  }
  notice.textContent = 'Finner posisjonen din …';
  navigator.geolocation.getCurrentPosition(({coords}) => {
    position.clearLayers();
    const here = L.latLng(coords.latitude,coords.longitude);
    const distance = Math.round(here.distanceTo(selected));
    notice.textContent = 'Blå prikk viser målt posisjon (±' + Math.round(coords.accuracy) + ' m). ' + distance + ' m i luftlinje til hytta.';
    L.circle(here,{radius:coords.accuracy,weight:1}).addTo(position);
    L.circleMarker(here,{radius:7,color:'white',fillColor:'#0066de',fillOpacity:1}).addTo(position);
    if (distance < 2000) map.fitBounds([here,selected],{padding:[50,80],maxZoom:19});
    else notice.textContent = 'Du er mer enn 2 km unna. Kartet viser hytta.';
  }, () => notice.textContent = 'Fant ikke posisjonen din. Sjekk posisjonstilgangen i nettleseren.',
  {enableHighAccuracy:true,timeout:12000});
};
if (map) for (const area of ['Solberglia','Ryskdalen']) {
  fetch('https://ws.geonorge.no/adresser/v1/sok?sok=' + area + '&kommunenummer=3421&treffPerSide=500')
    .then(r => r.json()).then(data => {
      for (const a of data.adresser) {
        const label = String(a.nummer) + (a.bokstav || '');
        if (/^[0-9]{1,3}[A-Z]?$/.test(label)) addresses.set(label,[a.representasjonspunkt.lat,a.representasjonspunkt.lon]);
      }
      drawNeighbours();
    }).catch(() => notice.textContent = 'Enkelte nabonumre kunne ikke hentes.');
}
