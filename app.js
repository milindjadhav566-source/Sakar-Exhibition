const $ = id => document.getElementById(id);
const form = $('login'), dialog = $('book');
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
let user = read('sakar-user', null), booked = read('sakar-bookings', {}), current, stall;

const el = (tag, text, parent) => {
  const node = document.createElement(tag);
  node.textContent = text;
  parent.append(node);
  return node;
};
const day = d => new Date(d + 'T00:00').toLocaleDateString('en-IN', { dateStyle: 'long' });
const taken = e => [...e.taken, ...(booked[e.id] || [])];
const showUser = () => {
  if (!user) return;
  for (const key in user) if (form.elements[key]) form.elements[key].value = user[key];
  $('who').textContent = `Logged in as ${user.name}, ${user.city}`;
};
form.onsubmit = ev => {
  ev.preventDefault();
  user = Object.fromEntries(new FormData(form));
  write('sakar-user', user);
  showUser();
  $('upcoming').scrollIntoView();
};
$('fill').onclick = () => {
  const demo = { name: 'Demo Visitor', phone: '9000000000', email: 'demo@example.com', city: 'Lalbaug' };
  for (const key in demo) form.elements[key].value = demo[key];
};

function open(e) {
  if (!user) { $('who').textContent = 'Login first, then book your slot.'; return $('account').scrollIntoView(); }
  current = e; stall = null;
  $('pick').hidden = false; $('done').hidden = true;
  $('bt').textContent = `${e.location}: choose a stall`;
  $('info').textContent = `${day(e.date)}. Sample price: ₹${e.price}`;
  $('sum').textContent = 'No stall selected.';
  $('confirm').disabled = true;
  $('stalls').replaceChildren();
  for (let n = 1; n <= e.slots; n++) {
    const b = el('button', n, $('stalls'));
    b.disabled = taken(e).includes(n);
    b.setAttribute('aria-pressed', 'false');
    b.onclick = () => {
      stall = n;
      for (const x of $('stalls').children) x.setAttribute('aria-pressed', x === b);
      $('sum').textContent = `Stall ${n}: ₹${e.price} (demo, nothing to pay)`;
      $('confirm').disabled = false;
    };
  }
  dialog.showModal();
}
$('confirm').onclick = () => {
  (booked[current.id] ||= []).push(stall);
  write('sakar-bookings', booked);
  const ref = 'DEMO-' + Date.now().toString(36).toUpperCase();
  $('msg').textContent = `Thank you, ${user.name}. Stall ${stall} at ${current.location} on ${day(current.date)} is booked in this demo. Reference: ${ref}. No payment was taken and no email was sent.`;
  $('pick').hidden = true; $('done').hidden = false;
  render();
};
for (const b of dialog.querySelectorAll('.close')) b.onclick = () => dialog.close();

function render() {
  $('events').replaceChildren();
  $('gallery').replaceChildren();
  SAKAR.upcoming.forEach(e => {
    const card = el('article', '', $('events'));
    card.className = 'stall';
    el('h3', e.location, card);
    el('p', day(e.date), card);
    el('p', e.venue, card);
    const left = e.slots - taken(e).length;
    el('p', `Sample price: ₹${e.price}. Slots left: ${left}`, card);
    const button = el('button', left ? 'Book your slot' : 'Fully booked', card);
    button.disabled = !left;
    button.onclick = () => open(e);
  });
  SAKAR.past.forEach(p => {
    const figure = el('figure', '', $('gallery'));
    const img = el('img', '', figure);
    img.src = p.photo;
    img.alt = p.title;
    el('figcaption', p.title, figure);
  });
}
showUser();
render();
