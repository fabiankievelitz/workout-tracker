import { esc } from '../core/format.js';
import { NOTL } from '../core/limits.js';
import { notizZu } from '../core/workout.js';
import { A, DLG } from '../ui/registry.js';
import { view } from '../ui/view.js';
import { $ } from '../ui/dom.js';
import { btn, head } from '../ui/parts.js';
import { back, open } from '../ui/dialog.js';
import { render } from '../ui/page.js';

Object.assign(DLG, {
  notiz: ({ id }) =>
    head('Notiz') +
    `<div class="db"><textarea class="in" id="nt" data-note maxlength="${NOTL}" rows="6" translate="no" aria-label="Notiz zum Workout" style="height:auto;padding:10px 12px;resize:none;font:inherit">${esc(notizZu(id)?.note || '')}</textarea></div><div class="df">${btn('ntok', 'Fertig', 'pri')}</div>`,
});
Object.assign(A, {
  notiz: id => {
    open('notiz', { id: id || null });
    $('#nt').focus();
  },
  ntok: () => {
    const h = notizZu(view.stack.at(-1).id);
    if (h && !h.note?.trim()) delete h.note;
    back();
    render();
  },
});
