const SAFE_HTML_PROP = '__safeHtml';

function isSafeHtml(value) {
  return Boolean(value && typeof value === 'object' && value[SAFE_HTML_PROP] === true);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function serialize(value) {
  if (value === undefined || value === null || value === false) {
    return '';
  }
  if (Array.isArray(value)) {
    return value.map(serialize).join('');
  }
  if (isSafeHtml(value)) {
    return value.markup;
  }
  return escapeHtml(value);
}

export function html(strings, ...values) {
  let markup = '';
  for (let i = 0; i < strings.length; i++) {
    markup += strings[i];
    if (i < values.length) {
      markup += serialize(values[i]);
    }
  }
  return Object.freeze({ [SAFE_HTML_PROP]: true, markup });
}

export function fragment(content) {
  const markup = serialize(content);
  const parsed = new DOMParser().parseFromString(markup, 'text/html');
  const result = document.createDocumentFragment();
  result.append(...Array.from(parsed.body.childNodes));
  return result;
}

export function render(container, content) {
  container.replaceChildren(fragment(content));
}

export function clear(container) {
  container.replaceChildren();
}
