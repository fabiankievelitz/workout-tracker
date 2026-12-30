import { escapeHtml } from '../core/format.js';
import { MAX_NOTE } from '../core/limits.js';
import { noteTarget } from '../core/workout.js';
import { ACTIONS, DIALOGS } from '../ui/registry.js';
import { view } from '../ui/view.js';
import { $ } from '../ui/dom.js';
import { button, dialogHead } from '../ui/parts.js';
import { backDialog, openDialog } from '../ui/dialog.js';
import { render } from '../ui/page.js';

/* Note of a workout: without an ID of the running one. Saved while typing so that nothing gets lost. translate=no: own text is never translated */
Object.assign(DIALOGS, {
  notiz: ({ id }) =>
    dialogHead('Notiz') +
    `<div class="db"><textarea class="in" id="nt" data-note maxlength="${MAX_NOTE}" rows="6" translate="no" aria-label="Notiz zum Workout" style="height:auto;padding:10px 12px;resize:none;font:inherit">${escapeHtml(noteTarget(id)?.note || '')}</textarea></div><div class="df">${button('ntok', 'Fertig', 'pri')}</div>`,
});
Object.assign(ACTIONS, {
  notiz: id => {
    openDialog('notiz', { id: id || null });
    $('#nt').focus();
  },
  ntok: () => {
    const h = noteTarget(view.stack.at(-1).id);
    if (h && !h.note?.trim()) delete h.note;
    backDialog();
    render();
  },
});
