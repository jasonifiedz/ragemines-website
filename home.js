const statusLabel = document.querySelector('#status');
async function checkServer(host) {
  try {
    const response = await fetch('https://api.mcstatus.io/v2/status/java/' + host, {
      signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) return null;
    const data = await response.json();
    return data.online && Number.isFinite(data.players?.online) ? data.players.online : null;
  } catch {
    return null;
  }
}

async function updateStatus() {
  const counts = await Promise.all(['play.ragemines.com', 'ragemines.minekeep.gg'].map(checkServer));
  statusLabel.classList.toggle('online', counts[0] !== null);
  if (counts.includes(null)) {
    statusLabel.textContent = counts[0] !== null ? 'Server online' : 'Status unavailable';
    return;
  }
  const total = counts[0] + counts[1];
  statusLabel.textContent = total === 1 ? '1 player online' : total + ' players online';
}
updateStatus();
setInterval(updateStatus, 60000);

for (const button of document.querySelectorAll('.address')) {
  const host = button.querySelector('strong');
  const feedback = button.querySelector('[aria-live]');
  let reset;
  button.addEventListener('click', async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(host.textContent);
      button.classList.add('done');
      feedback.textContent = 'Copied!';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(host);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      feedback.textContent = 'Copy manually';
    }
    reset = setTimeout(() => {
      button.classList.remove('done');
      feedback.textContent = 'Copy';
    }, 2500);
  });
}

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
}

const photos = [...document.querySelectorAll('.gallery img')];
const viewer = document.querySelector('#viewer');
const tour = document.querySelector('.tour');
function carousel(container, images) {
  const image = container.querySelector('img');
  const caption = container.querySelector('.caption strong');
  const counter = container.querySelector('.caption small');
  let index = 0;
  function show(next) {
    index = (next + images.length) % images.length;
    image.src = images[index].src;
    image.alt = caption.textContent = images[index].alt;
    if (counter) counter.textContent = [index + 1, images.length].map(n => String(n).padStart(2, '0')).join(' / ');
  }
  for (const button of container.querySelectorAll('[data-step]')) {
    button.onclick = () => show(index + Number(button.dataset.step));
  }
  container.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  });
  return {show, current: () => index};
}

const full = carousel(viewer, photos);
const preview = carousel(tour, photos.slice(0, 4));
function openPhoto(index) {
  full.show(index);
  viewer.showModal();
}
tour.querySelector('.enlarge').onclick = () => openPhoto(preview.current());
photos.forEach((photo, index) => {
  photo.parentElement.onclick = () => openPhoto(index);
});
