function articleFor(post) {
  const article = document.createElement('article');
  article.className = 'blog-post';
  const title = document.createElement('h2');
  title.textContent = post.title;
  const date = document.createElement('time');
  date.dateTime = post.createdAt;
  date.textContent = new Date(post.createdAt).toLocaleDateString(undefined, { year:'numeric', month:'long', day:'numeric' });
  const body = document.createElement('p');
  body.textContent = post.body;
  article.append(title, date, body);
  return article;
}

export function mountJournal(signal) {
  const list = document.querySelector('#blog-list');
  const form = document.querySelector('#blog-form');
  form.closest('details').hidden = false;
  const status = document.querySelector('#blog-status');
  const reveal = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle('reading', entry.isIntersecting);
  }) : null;
  signal.addEventListener('abort', () => reveal?.disconnect(), { once:true });
  let revision = 0;
  async function load() {
    const current = ++revision;
    const response = await fetch('/api/blog', { cache:'no-store', signal });
    if (!response.ok) throw new Error('Could not load the journal.');
    const { posts } = await response.json();
    if (signal.aborted || current !== revision) return;
    reveal?.disconnect();
    const entries = posts.map(articleFor);
    if (!entries.length) {
      const empty = document.createElement('p');
      empty.className = 'blog-empty'; empty.textContent = 'New writing will appear here soon.';
      entries.push(empty);
    }
    list.replaceChildren(...entries);
    entries.forEach(entry => reveal?.observe(entry));
  }
  load().catch(() => { if (!signal.aborted) list.textContent = 'Posts are temporarily unavailable.'; });
  const submit = form.querySelector('button');
  submit.disabled = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true; status.textContent = 'Publishing…';
    try {
      const response = await fetch('/api/blog', { method:'POST', headers:{'Content-Type':'application/json'}, signal,
        body:JSON.stringify(Object.fromEntries(new FormData(form))) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not publish the post.');
      revision++;
      list.querySelector('.blog-empty')?.remove();
      const article = articleFor(result.post);
      list.prepend(article); reveal?.observe(article);
      form.reset(); status.textContent = 'Post published.';
    } catch (error) { if (!signal.aborted) status.textContent = error.message; }
    finally { submit.disabled = false; }
  }, { signal });
}
