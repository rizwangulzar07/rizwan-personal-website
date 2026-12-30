const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.navigation');
menuButton.addEventListener('click', () => {
  const isOpen = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  navigation.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));
document.getElementById('year').textContent = new Date().getFullYear();

// Writing archive: category filters, live search and draft information panels.
const writingSearch = document.getElementById('writing-search');
const writingCards = [...document.querySelectorAll('.writing-card')];
const filterButtons = [...document.querySelectorAll('.filter-button')];
const writingEmpty = document.getElementById('writing-empty');
let activeWritingFilter = 'all';
function filterWriting() {
  const query = (writingSearch?.value || '').trim().toLowerCase();
  let visible = 0;
  writingCards.forEach(card => {
    const matchesCategory = activeWritingFilter === 'all' || card.dataset.category === activeWritingFilter;
    const searchable = `${card.dataset.search} ${card.innerText}`.toLowerCase();
    const matchesQuery = !query || searchable.includes(query);
    card.hidden = !(matchesCategory && matchesQuery);
    if (!card.hidden) visible++;
  });
  if (writingEmpty) writingEmpty.hidden = visible !== 0;
}
filterButtons.forEach(button => button.addEventListener('click', () => {
  activeWritingFilter = button.dataset.filter;
  filterButtons.forEach(item => {
    const active = item === button;
    item.classList.toggle('active', active);
    item.setAttribute('aria-pressed', String(active));
  });
  filterWriting();
}));
writingSearch?.addEventListener('input', filterWriting);

const articleDialog = document.getElementById('article-dialog');
document.querySelectorAll('.article-link').forEach(button => button.addEventListener('click', () => {
  document.getElementById('dialog-title').textContent = button.dataset.title;
  document.getElementById('dialog-category').textContent = button.dataset.category;
  document.getElementById('dialog-description').textContent = button.dataset.description;
  articleDialog?.showModal();
}));
document.getElementById('dialog-close')?.addEventListener('click', () => articleDialog?.close());
articleDialog?.addEventListener('click', event => {
  if (event.target === articleDialog) articleDialog.close();
});


// Personal reading shelf. Entries are stored locally in this browser only.
const bookForm = document.getElementById('book-form');
const bookList = document.getElementById('book-list');
const bookSearch = document.getElementById('book-search');
const bookFilters = [...document.querySelectorAll('.book-filter')];
const libraryEmpty = document.getElementById('library-empty');
const BOOK_STORAGE_KEY = 'rizwan-gulzar-reading-shelf-v1';
let books = [];
let activeBookFilter = 'all';
try { books = JSON.parse(localStorage.getItem(BOOK_STORAGE_KEY) || '[]'); } catch { books = []; }
function saveBooks() {
  try { localStorage.setItem(BOOK_STORAGE_KEY, JSON.stringify(books)); } catch { /* Storage may be unavailable in private browsing. */ }
}
function renderBooks() {
  bookList.querySelectorAll('.book-entry').forEach(card => card.remove());
  const query = (bookSearch?.value || '').trim().toLowerCase();
  const filtered = books.filter(book => {
    const matchesStatus = activeBookFilter === 'all' || book.status === activeBookFilter;
    const matchesQuery = !query || `${book.title} ${book.author} ${book.note}`.toLowerCase().includes(query);
    return matchesStatus && matchesQuery;
  });
  if (libraryEmpty) {
    libraryEmpty.hidden = books.length > 0;
    libraryEmpty.querySelector('h3').textContent = books.length ? 'No books match that search.' : 'Your shelf starts here.';
    libraryEmpty.querySelector('p').textContent = books.length ? 'Try another title, author or reading status.' : 'Add a book you are reading, have finished or hope to read. Your list is saved in this browser on this device.';
  }
  filtered.forEach(book => {
    const card = document.createElement('article');
    card.className = 'book-entry';
    const details = document.createElement('div');
    details.className = 'book-entry-main';
    const status = document.createElement('span');
    status.className = 'book-status'; status.textContent = book.status;
    const title = document.createElement('h3'); title.textContent = book.title;
    const author = document.createElement('p'); author.className = 'book-author'; author.textContent = book.author ? `by ${book.author}` : 'Author not added';
    details.append(status, title, author);
    if (book.note) { const note = document.createElement('p'); note.className = 'book-note'; note.textContent = book.note; details.append(note); }
    const remove = document.createElement('button'); remove.className = 'book-remove'; remove.type = 'button'; remove.textContent = 'Remove'; remove.setAttribute('aria-label', `Remove ${book.title}`);
    remove.addEventListener('click', () => { books = books.filter(item => item.id !== book.id); saveBooks(); renderBooks(); });
    card.append(details, remove); bookList.append(card);
  });
}
bookForm?.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(bookForm);
  const title = String(data.get('title') || '').trim();
  if (!title) return;
  books.unshift({ id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, title, author: String(data.get('author') || '').trim(), status: String(data.get('status') || 'Want to read'), note: String(data.get('note') || '').trim() });
  saveBooks(); bookForm.reset(); renderBooks();
});
bookSearch?.addEventListener('input', renderBooks);
bookFilters.forEach(button => button.addEventListener('click', () => {
  activeBookFilter = button.dataset.bookFilter;
  bookFilters.forEach(item => { const active = item === button; item.classList.toggle('active', active); item.setAttribute('aria-pressed', String(active)); });
  renderBooks();
}));
renderBooks();


// Newsletter and collaboration forms use email links until a hosted service is connected.
const newsletterForm = document.getElementById('newsletter-form');
newsletterForm?.addEventListener('submit', event => {
  event.preventDefault();
  const email = String(new FormData(newsletterForm).get('email') || '').trim();
  if (!email) return;
  const subject = encodeURIComponent('Newsletter subscription request');
  const body = encodeURIComponent(`Please add this email address to the newsletter list: ${email}`);
  document.getElementById('newsletter-feedback').textContent = 'Your email app is opening so you can send the subscription request.';
  window.location.href = `mailto:contactrizwangulzar@gmail.com?subject=${subject}&body=${body}`;
});
const contactForm = document.getElementById('contact-form');
contactForm?.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(contactForm);
  const name = String(data.get('name') || '').trim();
  const email = String(data.get('email') || '').trim();
  const topic = String(data.get('topic') || '').trim();
  const message = String(data.get('message') || '').trim();
  const subject = encodeURIComponent(`${topic} — Website enquiry from ${name}`);
  const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nEnquiry: ${topic}\n\n${message}`);
  window.location.href = `mailto:contactrizwangulzar@gmail.com?subject=${subject}&body=${body}`;
});
