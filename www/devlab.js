/* Device Lab (dev only) */
  const SIZES = [
    { set: 'phone',  label: 'Xiaomi 14 · 393×852',        w: 393,  h: 852 },
    { set: 'tablet', label: 'iPad portrait · 768×1024',  w: 768,  h: 1024 },
    { set: 'tablet', label: 'iPad landscape · 1024×768', w: 1024, h: 768 },
    { set: 'phone',  label: 'Phone landscape · 852×393', w: 852,  h: 393 }
  ];

  const PAGES = [
    { file: 'index.html',         name: 'Menu' },
    { file: 'aircond/index.html', name: 'Play Aircond' },
    { file: 'food/index.html',    name: 'Food Eating' },
    { file: 'train/index.html',   name: 'Train Driving' },
    { file: 'breath/index.html',  name: 'Breathing & Blood' },
    { file: 'aircare/index.html', name: 'Inside the Aircon' },
    { file: 'toilet/index.html',  name: 'Toilet' },
    { file: 'indah/index.html',   name: 'Indah Water' },
    { file: 'hood/index.html',    name: 'Kitchen Hood' },
    { file: 'laundry/index.html', name: 'Laundry Day' },
    { file: 'tree/index.html',    name: 'From Seed to Tree' },
    { file: 'sandwich/index.html', name: 'Breakfast Sandwich' },
    { file: 'waterhome/index.html', name: 'Water at Home' },
    { file: 'cycle/index.html',   name: 'Water Cycle' },
    { file: 'weather/index.html', name: 'Weather Station' },
    { file: 'engine/index.html',  name: 'How a Car Engine Works' },
    { file: 'electric/index.html', name: 'Electricity' },
    { file: 'magnet/index.html',  name: 'Magnets' },
    { file: 'light/index.html',   name: 'Light & Shadow' },
    { file: 'sunbear/index.html', name: 'Sun Bear' },
    { file: 'speaker/index.html', name: 'Speaker' },
    { file: 'computer/index.html',name: 'Computer' },
    { file: 'power/index.html',   name: 'Power Journey' },
    { file: 'safety/index.html',  name: 'Electrical Safety' },
    { file: 'motor/index.html',   name: 'Electric Motor' },
    { file: 'camera/index.html',  name: 'Photo Camera' },
    { file: 'testpanel/index.html', name: 'Test & Check Panel' },
    { file: 'kitlab/index.html', name: 'Electromagnet Kit Lab' },
    { file: 'ear/index.html', name: 'How the Ear Hears' },
    { file: 'eye/index.html', name: 'How the Eye Sees' },
    { file: 'rainbow/index.html', name: 'Rainbow & Light' },
    { file: 'baggage/index.html', name: 'Airport Baggage' },
    { file: 'restaurant/index.html', name: 'Bunny Restaurant' },
    { file: 'teeth/index.html', name: 'Brush Your Teeth' },
    { file: 'biomes/index.html', name: 'Earth\u2019s Biomes' },
    { file: 'telegraph/index.html', name: 'Morse Telegraph' },
    { file: 'blood/index.html', name: 'Blood Cells' },
    { file: 'flow/index.html', name: 'Blood Flow & Breathing' },
    { file: 'plant/index.html', name: 'How Plants Make Oxygen' },
    { file: 'thunder/index.html', name: 'Why Thunder Happens' },
    { file: 'gps/index.html', name: 'How GPS Works' },
    { file: 'carwash/index.html', name: 'Car Wash & Pump' },
    { file: 'temp/index.html', name: 'What is Temperature?' },
    { file: 'season/index.html', name: 'Day, Night & Seasons' },
    { file: 'eclipse/index.html', name: 'Eclipses & Moon Phases' },
    { file: 'quake/index.html', name: 'Earthquakes' }
  ];

  const row = document.getElementById('row');

  function build() {
    row.innerHTML = '';
    const on = {};
    document.querySelectorAll('.bar button').forEach(b => { on[b.dataset.set] = b.classList.contains('on'); });

    SIZES.filter(s => on[s.set]).forEach(size => {
      PAGES.forEach(page => {
        const d = document.createElement('div');
        d.className = 'device';
        d.innerHTML = '<div class="label">' + size.label + ' — ' + page.name + '</div>' +
          '<div class="frame' + (size.set === 'tablet' ? ' tablet' : '') + '">' +
          '<iframe src="' + page.file + '" width="' + size.w + '" height="' + size.h + '" title="' + page.name + '"></iframe></div>';
        row.appendChild(d);
      });
    });
  }

  document.querySelectorAll('.bar button').forEach(b => {
    b.addEventListener('click', () => { b.classList.toggle('on'); build(); });
  });

  build();
