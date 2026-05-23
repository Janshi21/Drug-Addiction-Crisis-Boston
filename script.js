/* -----------------------------
   SCROLL PROGRESS
------------------------------ */

window.addEventListener('scroll', () => {

  const scrollTop =
    document.documentElement.scrollTop;

  const height =
    document.documentElement.scrollHeight -
    document.documentElement.clientHeight;

  const scrolled = (scrollTop / height) * 100;

  document.getElementById('progress')
    .style.width = scrolled + '%';

});

/* -----------------------------
   NAVIGATION
------------------------------ */

function goTo(id){

  document.getElementById(id)
    .scrollIntoView({
      behavior:'smooth'
    });

}

/* -----------------------------
   CHAPTER 1 ANIMATION
------------------------------ */

const scenes = [

  {
    number:'2,357',
    desc:'opioid-related overdose deaths in Massachusetts in 2022'
  },

  {
    number:'4,245',
    desc:'Boston EMS narcotic-related incidents in 2022'
  },

  {
    number:'93%',
    desc:'of fatal overdoses involved fentanyl'
  },

  {
    number:'38%',
    desc:'drop in overdose deaths in 2024'
  }

];

let currentScene = 0;

setInterval(() => {

  currentScene =
    (currentScene + 1) % scenes.length;

  document.getElementById('bign')
    .innerText = scenes[currentScene].number;

  document.getElementById('bigd')
    .innerText = scenes[currentScene].desc;

}, 3500);

/* -----------------------------
   PICTOGRAM
------------------------------ */

const picoWrap =
  document.getElementById('pico-wrap');

for(let i = 0; i < 120; i++){

  const div = document.createElement('div');

  div.classList.add('pico');

  if(i < 35){
    div.style.background =
      'rgba(214,48,49,.8)';
  }

  picoWrap.appendChild(div);

}

/* -----------------------------
   LEAFLET MAP
------------------------------ */

const map = L.map('the-map', {

  center:[42.3215,-71.0750],
  zoom:12

});

/* TILE LAYER */

L.tileLayer(
  'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
  {
    attribution:'© OpenStreetMap © CARTO'
  }
).addTo(map);

/* -----------------------------
   NEIGHBORHOODS
------------------------------ */

const neighborhoods = [

  {
    name:'Roxbury',
    coords:[
      [42.335,-71.075],
      [42.332,-71.065],
      [42.320,-71.062],
      [42.308,-71.072],
      [42.312,-71.090],
      [42.325,-71.095]
    ],
    overdoses:312,
    income:32400,
    color:'#d63031'
  },

  {
    name:'Dorchester',
    coords:[
      [42.332,-71.058],
      [42.320,-71.062],
      [42.290,-71.058],
      [42.275,-71.070],
      [42.275,-71.085],
      [42.290,-71.095],
      [42.308,-71.072]
    ],
    overdoses:198,
    income:44100,
    color:'#fdcb6e'
  },

  {
    name:'Back Bay',
    coords:[
      [42.360,-71.075],
      [42.358,-71.064],
      [42.347,-71.067],
      [42.348,-71.080]
    ],
    overdoses:31,
    income:112000,
    color:'#00b894'
  }

];

/* DRAW POLYGONS */

neighborhoods.forEach(nb => {

  const polygon = L.polygon(
    nb.coords,
    {
      color:nb.color,
      fillColor:nb.color,
      fillOpacity:0.35,
      weight:1.5
    }
  ).addTo(map);

  polygon.bindPopup(`

    <div style="
      color:white;
      font-family:sans-serif;
    ">

      <h3>${nb.name}</h3>

      <p>
        Overdoses: ${nb.overdoses}
      </p>

      <p>
        Median Income:
        $${nb.income.toLocaleString()}
      </p>

    </div>

  `);

});

/* -----------------------------
   NARCAN SITES
------------------------------ */

const narcanSites = [

  [42.3312,-71.0801],
  [42.3350,-71.0703],
  [42.3398,-71.0721],
  [42.3188,-71.0689]

];

const narcanLayer = L.layerGroup();

narcanSites.forEach(site => {

  L.circleMarker(site, {

    radius:7,
    fillColor:'#00b894',
    color:'#00b894',
    fillOpacity:1

  })
  .bindPopup('Narcan Distribution Site')
  .addTo(narcanLayer);

});

narcanLayer.addTo(map);

/* -----------------------------
   TREATMENT CENTERS
------------------------------ */

const treatmentSites = [

  [42.3355,-71.0730],
  [42.3340,-71.0810],
  [42.3200,-71.0700]

];

const treatmentLayer = L.layerGroup();

treatmentSites.forEach(site => {

  L.circleMarker(site, {

    radius:9,
    fillColor:'#fdcb6e',
    color:'#fdcb6e',
    fillOpacity:1

  })
  .bindPopup('Treatment Center')
  .addTo(treatmentLayer);

});

treatmentLayer.addTo(map);

/* -----------------------------
   TOGGLES
------------------------------ */

document
  .getElementById('tog-narcan')
  .addEventListener('change', e => {

    if(e.target.checked){

      narcanLayer.addTo(map);

    } else {

      map.removeLayer(narcanLayer);

    }

});

document
  .getElementById('tog-treat')
  .addEventListener('change', e => {

    if(e.target.checked){

      treatmentLayer.addTo(map);

    } else {

      map.removeLayer(treatmentLayer);

    }

});

/* -----------------------------
   YEAR SLIDER
------------------------------ */

const slider =
  document.getElementById('yr-slider');

const yearDisp =
  document.getElementById('yr-disp');

slider.addEventListener('input', () => {

  yearDisp.innerText = slider.value;

});

/* -----------------------------
   D3 LINE CHART
------------------------------ */

d3.csv(
  'data/overdose_deaths.csv'
).then(data => {

  data.forEach(d => {

    d.year = +d.year;
    d.deaths = +d.deaths;

  });

  buildLineChart(data);

});

function buildLineChart(data){

  const svg =
    d3.select('#ma-line-svg');

  const width = 500;
  const height = 250;

  svg
    .attr('viewBox', `0 0 ${width} ${height}`);

  const margin = {
    top:20,
    right:20,
    bottom:40,
    left:50
  };

  const x = d3.scaleLinear()
    .domain(
      d3.extent(data, d => d.year)
    )
    .range([
      margin.left,
      width - margin.right
    ]);

  const y = d3.scaleLinear()
    .domain([
      0,
      d3.max(data, d => d.deaths)
    ])
    .range([
      height - margin.bottom,
      margin.top
    ]);

  /* AXIS */

  svg.append('g')
    .attr(
      'transform',
      `translate(0,${height - margin.bottom})`
    )
    .call(
      d3.axisBottom(x)
      .tickFormat(d3.format('d'))
    );

  svg.append('g')
    .attr(
      'transform',
      `translate(${margin.left},0)`
    )
    .call(
      d3.axisLeft(y)
    );

  /* LINE */

  const line = d3.line()

    .x(d => x(d.year))

    .y(d => y(d.deaths))

    .curve(d3.curveMonotoneX);

  svg.append('path')

    .datum(data)

    .attr('fill','none')

    .attr('stroke','#d63031')

    .attr('stroke-width',3)

    .attr('d', line);

  /* DOTS */

  svg.selectAll('circle')

    .data(data)

    .enter()

    .append('circle')

    .attr('cx', d => x(d.year))

    .attr('cy', d => y(d.deaths))

    .attr('r',5)

    .attr('fill','#00b894');

}

/* -----------------------------
   D3 BAR CHART
------------------------------ */

d3.csv(
  'data/boston_ems.csv'
).then(data => {

  data.forEach(d => {

    d.year = +d.year;
    d.ems = +d.ems;
    d.narcan = +d.narcan;

  });

  buildBarChart(data);

});

function buildBarChart(data){

  const svg =
    d3.select('#ems-bar-svg');

  const width = 500;
  const height = 250;

  svg
    .attr('viewBox', `0 0 ${width} ${height}`);

  const margin = {
    top:20,
    right:20,
    bottom:40,
    left:50
  };

  const x = d3.scaleBand()

    .domain(data.map(d => d.year))

    .range([
      margin.left,
      width - margin.right
    ])

    .padding(0.2);

  const y = d3.scaleLinear()

    .domain([
      0,
      d3.max(data, d => d.narcan)
    ])

    .range([
      height - margin.bottom,
      margin.top
    ]);

  /* AXIS */

  svg.append('g')

    .attr(
      'transform',
      `translate(0,${height-margin.bottom})`
    )

    .call(d3.axisBottom(x));

  svg.append('g')

    .attr(
      'transform',
      `translate(${margin.left},0)`
    )

    .call(d3.axisLeft(y));

  /* EMS BARS */

  svg.selectAll('.ems')

    .data(data)

    .enter()

    .append('rect')

    .attr('x', d => x(d.year))

    .attr('y', d => y(d.ems))

    .attr('width', x.bandwidth()/2)

    .attr(
      'height',
      d => height - margin.bottom - y(d.ems)
    )

    .attr('fill','#d63031');

  /* NARCAN BARS */

  svg.selectAll('.narcan')

    .data(data)

    .enter()

    .append('rect')

    .attr(
      'x',
      d => x(d.year) + x.bandwidth()/2
    )

    .attr('y', d => y(d.narcan))

    .attr('width', x.bandwidth()/2)

    .attr(
      'height',
      d => height - margin.bottom - y(d.narcan)
    )

    .attr('fill','#00b894');

}

/* -----------------------------
   COUNTER
------------------------------ */

let count = 0;

const target = 14382;

const counter =
  document.getElementById(
    'survivor-counter'
  );

function updateCounter(){

  count += 120;

  if(count < target){

    counter.innerText =
      count.toLocaleString();

    requestAnimationFrame(
      updateCounter
    );

  } else {

    counter.innerText =
      target.toLocaleString();

  }

}

updateCounter();