/* global document, fetch */

// --- Tab switching ---
document.querySelectorAll('.tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach((c) => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
  });
});

// --- Helpers ---
function showResult(id, text, type) {
  const el = document.getElementById(id);
  el.textContent = typeof text === 'string' ? text : JSON.stringify(text, null, 2);
  el.className = 'result ' + type;
}

async function api(method, url, body) {
  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  if (body) {
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(url, opts);
  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}

// --- Setup Tab ---

// Register Company
document.getElementById('form-company').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('company-name').value.trim();
  const { ok, data } = await api('POST', '/api/companies', { name });
  if (ok) {
    showResult('company-result', `Company created! ID: ${data.id}, Name: ${data.name}`, 'success');
    document.getElementById('event-company-id').value = data.id;
  } else {
    showResult('company-result', data.error, 'error');
  }
});

// Create Event
document.getElementById('form-event').addEventListener('submit', async (e) => {
  e.preventDefault();
  const companyId = document.getElementById('event-company-id').value;
  const title = document.getElementById('event-title').value.trim();
  const { ok, data } = await api('POST', `/api/companies/${companyId}/events`, { title });
  if (ok) {
    showResult('event-result', `Event created! ID: ${data.id}, Title: ${data.title}`, 'success');
    document.getElementById('booth-event-id').value = data.id;
    document.getElementById('stamp-event-id').value = data.id;
    document.getElementById('join-event-id').value = data.id;
    document.getElementById('status-event-id').value = data.id;
  } else {
    showResult('event-result', data.error, 'error');
  }
});

// Add Booth
document.getElementById('form-booth').addEventListener('submit', async (e) => {
  e.preventDefault();
  const eventId = document.getElementById('booth-event-id').value;
  const name = document.getElementById('booth-name').value.trim();
  const { ok, data } = await api('POST', `/api/events/${eventId}/booths`, { name });
  if (ok) {
    showResult('booth-result', `Booth added! ID: ${data.id}, Name: ${data.name}`, 'success');
  } else {
    showResult('booth-result', data.error, 'error');
  }
});

// --- Staff Tab ---

// Award Stamp
document.getElementById('form-stamp').addEventListener('submit', async (e) => {
  e.preventDefault();
  const eventId = document.getElementById('stamp-event-id').value;
  const customerCode = document.getElementById('stamp-customer-code').value.trim().toUpperCase();
  const boothId = Number(document.getElementById('stamp-booth-id').value);
  const { ok, data } = await api('POST', `/api/events/${eventId}/stamps`, {
    customer_code: customerCode,
    booth_id: boothId,
  });
  if (ok) {
    showResult(
      'stamp-result',
      `Stamp awarded! Booth: ${data.booth_name} (ID: ${data.booth_id})`,
      'success',
    );
  } else {
    showResult('stamp-result', data.error, 'error');
  }
});

// --- Customer Tab ---

// Track current customer for redeem
let currentCustomer = { eventId: null, code: null };

// Join Event
document.getElementById('form-join').addEventListener('submit', async (e) => {
  e.preventDefault();
  const eventId = document.getElementById('join-event-id').value;
  const { ok, data } = await api('POST', `/api/events/${eventId}/join`);
  if (ok) {
    showResult(
      'join-result',
      `Joined! Your code: ${data.customer_code}\nSave this code to check your stamps!`,
      'success',
    );
    document.getElementById('status-event-id').value = eventId;
    document.getElementById('status-code').value = data.customer_code;
    document.getElementById('stamp-customer-code').value = data.customer_code;
  } else {
    showResult('join-result', data.error, 'error');
  }
});

// Check Status
document.getElementById('form-status').addEventListener('submit', async (e) => {
  e.preventDefault();
  const eventId = document.getElementById('status-event-id').value;
  const code = document.getElementById('status-code').value.trim().toUpperCase();
  const { ok, data } = await api('GET', `/api/events/${eventId}/customers/${code}`);
  if (ok) {
    currentCustomer = { eventId, code };

    let badge = '';
    if (data.redeemed) {
      badge = '<span class="badge redeemed">REDEEMED</span>';
    } else if (data.stamps_needed === 0) {
      badge = '<span class="badge eligible">ELIGIBLE FOR REWARD</span>';
    } else {
      badge = `<span class="badge collecting">${data.stamps_needed} more needed</span>`;
    }

    let html = `<strong>Code:</strong> ${data.customer_code} ${badge}<br>`;
    html += `<strong>Stamps:</strong> ${data.stamp_count} / 4<br>`;
    if (data.redeemed) {
      html += `<strong>Redeemed at:</strong> ${data.redeemed_at}<br>`;
    }
    if (data.booths_visited.length > 0) {
      html += '<strong>Booths visited:</strong><ul class="booths-list">';
      for (const b of data.booths_visited) {
        html += `<li>${b.booth_name} (ID: ${b.booth_id}) — ${b.stamped_at}</li>`;
      }
      html += '</ul>';
    }

    const el = document.getElementById('status-result');
    el.innerHTML = html;
    el.className = 'result info';

    // Show/hide redeem section
    const redeemSection = document.getElementById('redeem-section');
    const redeemResult = document.getElementById('redeem-result');
    redeemResult.textContent = '';
    redeemResult.className = 'result';
    if (!data.redeemed && data.stamps_needed === 0) {
      redeemSection.style.display = 'block';
    } else {
      redeemSection.style.display = 'none';
    }
  } else {
    showResult('status-result', data.error, 'error');
    document.getElementById('redeem-section').style.display = 'none';
  }
});

// Redeem
document.getElementById('btn-redeem').addEventListener('click', async () => {
  const { eventId, code } = currentCustomer;
  if (!eventId || !code) {
    return;
  }
  const { ok, data } = await api('POST', `/api/events/${eventId}/redeem`, {
    customer_code: code,
  });
  if (ok) {
    showResult('redeem-result', `Reward redeemed! Redeemed at: ${data.redeemed_at}`, 'success');
    document.getElementById('redeem-section').style.display = 'none';
    // Refresh status
    document.getElementById('form-status').dispatchEvent(new Event('submit'));
  } else {
    showResult('redeem-result', data.error, 'error');
  }
});
