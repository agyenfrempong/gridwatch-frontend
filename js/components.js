// Reusable HTML builders used on several pages.

const AREA_SUGGESTIONS = [
  'East Legon', 'Madina', 'Adenta', 'Haatso', 'Dzorwulu', 'Osu', 'Labadi', 'Spintex',
  'Tema Community 25', 'Kasoa', 'Achimota', 'Dansoman', 'Kumasi - Adum', 'Kumasi - KNUST',
  'Takoradi', 'Cape Coast', 'Tamale', 'Ho',
];

// <datalist> so area inputs suggest common neighbourhoods but still allow any text
function areaDatalist() {
  if (document.getElementById('areaList')) return;
  const dl = document.createElement('datalist');
  dl.id = 'areaList';
  dl.innerHTML = AREA_SUGGESTIONS.map((a) => `<option value="${esc(a)}">`).join('');
  document.body.appendChild(dl);
}

// One outage report card. options: { showOwnerActions, onChange }
function reportCard(r) {
  const me = Auth.user;
  const isOwner = me && me.id === r.user_id;
  const canModerate = me && (isOwner || me.role === 'admin');
  const recent = Date.now() - new Date(r.created_at) < 24 * 3600 * 1000;
  const canConfirm = me && !isOwner && recent;

  return `
  <article class="card report status-${STATUS_CLASS[r.status]}" data-id="${r.id}">
    <div class="report-top">
      <span class="report-area">📍 ${esc(r.area)}</span>
      <span>${statusBadge(r.status)} ${r.is_verified ? '<span class="badge verified">✔ Verified</span>' : ''}</span>
    </div>
    ${r.notes ? `<p>${esc(r.notes)}</p>` : ''}
    <div class="report-meta">
      <span title="${esc(formatDate(r.created_at))}">🕒 ${timeAgo(r.created_at)}</span>
      ${r.estimated_duration ? `<span>⏳ Est. ${esc(r.estimated_duration)}</span>` : ''}
      <span>👤 ${esc(r.reporter_name || 'Unknown')}</span>
      <span>👍 ${r.confirmations || 0} confirmation${r.confirmations === 1 ? '' : 's'}</span>
    </div>
    <div class="report-actions">
      ${canConfirm
        ? `<button class="btn btn-sm ${r.confirmed_by_me ? 'active' : 'btn-ghost'}" data-action="confirm">
             ${r.confirmed_by_me ? '✔ Confirmed' : '👍 I can confirm'}
           </button>`
        : ''}
      ${!me && recent ? '<a class="btn btn-sm btn-ghost" href="login.html">Log in to confirm</a>' : ''}
      ${canModerate ? '<button class="btn btn-sm btn-ghost" data-action="edit">Edit</button>' : ''}
      ${canModerate ? '<button class="btn btn-sm btn-danger" data-action="delete">Delete</button>' : ''}
    </div>
  </article>`;
}

// Hooks up confirm / edit / delete buttons inside a container of report cards.
// `reports` is the array currently shown; `reload` re-fetches after a change.
function wireReportActions(container, reports, reload) {
  container.onclick = async (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const id = Number(btn.closest('[data-id]').dataset.id);
    const report = reports.find((r) => r.id === id);
    const action = btn.dataset.action;

    try {
      if (action === 'confirm') {
        btn.disabled = true;
        const res = await api(`/reports/${id}/confirm`, { method: 'POST' });
        toast(res.confirmed ? 'Thanks! Report confirmed.' : 'Confirmation removed.');
        reload();
      } else if (action === 'delete') {
        if (!confirm('Delete this report?')) return;
        await api(`/reports/${id}`, { method: 'DELETE' });
        toast('Report deleted.');
        reload();
      } else if (action === 'edit') {
        openReportModal(report, reload);
      }
    } catch (err) {
      toast(err.message, 'error');
      btn.disabled = false;
    }
  };
}

// Modal form used to create or edit a report
function openReportModal(report, onSaved) {
  areaDatalist();
  let bg = document.getElementById('reportModal');
  if (!bg) {
    bg = document.createElement('div');
    bg.id = 'reportModal';
    bg.className = 'modal-bg';
    document.body.appendChild(bg);
  }
  const r = report || { area: Auth.user?.area || '', status: 'Outage', estimated_duration: '', notes: '' };
  bg.innerHTML = `
    <form class="card modal" id="reportForm">
      <h2>${report ? 'Edit report' : 'Report power status'}</h2>
      <div class="field">
        <label for="rArea">Area / Neighbourhood *</label>
        <input id="rArea" list="areaList" required maxlength="100" value="${esc(r.area)}" placeholder="e.g. East Legon">
      </div>
      <div class="form-row">
        <div class="field">
          <label for="rStatus">Status *</label>
          <select id="rStatus">
            ${['Outage', 'Low Voltage', 'Power On'].map((s) => `<option ${s === r.status ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="rDuration">Estimated duration</label>
          <input id="rDuration" maxlength="50" value="${esc(r.estimated_duration || '')}" placeholder="e.g. 2 hours">
        </div>
      </div>
      <div class="field">
        <label for="rNotes">Notes</label>
        <textarea id="rNotes" maxlength="500" placeholder="What are you seeing? e.g. whole street off, lights flickering...">${esc(r.notes || '')}</textarea>
      </div>
      <p class="small muted">The time of your report is recorded automatically.</p>
      <p class="error-msg" id="rError"></p>
      <div class="report-actions">
        <button class="btn btn-primary" type="submit">${report ? 'Save changes' : 'Post report'}</button>
        <button class="btn btn-ghost" type="button" id="rCancel">Cancel</button>
      </div>
    </form>`;
  bg.classList.add('show');
  bg.querySelector('#rCancel').onclick = () => bg.classList.remove('show');
  bg.onclick = (e) => { if (e.target === bg) bg.classList.remove('show'); };

  bg.querySelector('#reportForm').onsubmit = async (e) => {
    e.preventDefault();
    const body = {
      area: bg.querySelector('#rArea').value,
      status: bg.querySelector('#rStatus').value,
      estimated_duration: bg.querySelector('#rDuration').value,
      notes: bg.querySelector('#rNotes').value,
    };
    try {
      if (report) await api(`/reports/${report.id}`, { method: 'PUT', body });
      else await api('/reports', { method: 'POST', body });
      bg.classList.remove('show');
      toast(report ? 'Report updated.' : 'Report posted. Thank you!');
      onSaved && onSaved();
    } catch (err) {
      bg.querySelector('#rError').textContent = err.message;
    }
  };
}

function advisoryCard(a) {
  return `
  <div class="card sev-${esc(a.severity)}">
    <div class="report-top">
      <h3 style="margin:0">📢 ${esc(a.title)}</h3>
      <span class="badge neutral">${esc(a.severity)}</span>
    </div>
    <p style="margin-top:8px">${esc(a.message)}</p>
    <div class="report-meta">
      <span>📍 ${a.area ? esc(a.area) : 'All areas'}</span>
      <span>🕒 ${timeAgo(a.created_at)}</span>
      <span>Official advisory</span>
    </div>
  </div>`;
}
