const state = { token: null, page: 1, status: '' }

const $ = (id) => document.getElementById(id)

async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  if (state.token) headers.Authorization = 'Bearer ' + state.token
  return fetch(path, { ...options, headers })
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]))
}

function showToast(message) {
  const toast = $('toast')
  toast.textContent = message
  toast.classList.remove('hidden')
  clearTimeout(showToast.timer)
  showToast.timer = setTimeout(() => toast.classList.add('hidden'), 4000)
}

async function loadReferrals() {
  const params = new URLSearchParams({ page: String(state.page), limit: '5' })
  if (state.status) params.set('status', state.status)

  const res = await api('/api/referrals?' + params.toString())
  if (!res.ok) {
    showToast('Failed to load referrals')
    return
  }
  const body = await res.json()

  const rows = body.data.map((r) => `
    <tr data-testid="referral-row">
      <td>${r.id}</td>
      <td>${escapeHtml(r.patientName)}</td>
      <td>${escapeHtml(r.email)}</td>
      <td>${r.dateOfInjury}</td>
      <td><span class="status status-${r.status.toLowerCase()}">${r.status}</span></td>
    </tr>`).join('')

  $('referrals-body').innerHTML = rows || '<tr><td colspan="5" class="empty">No referrals found</td></tr>'
  $('page-label').textContent = 'Page ' + state.page
  $('prev-page').disabled = state.page <= 1
}

$('login-form').addEventListener('submit', async (e) => {
  e.preventDefault()
  const res = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username: $('username').value, password: $('password').value })
  })
  if (!res.ok) {
    $('login-error').classList.remove('hidden')
    return
  }
  const body = await res.json()
  state.token = body.token
  $('login-error').classList.add('hidden')
  $('login-section').classList.add('hidden')
  $('app-section').classList.remove('hidden')
  loadReferrals()
})

$('referral-form').addEventListener('submit', async (e) => {
  e.preventDefault()
  await api('/api/referrals', {
    method: 'POST',
    body: JSON.stringify({
      patientName: $('patient-name').value,
      email: $('email').value,
      dateOfInjury: $('date-of-injury').value
    })
  })
  showToast('Referral created successfully')
  e.target.reset()
  loadReferrals()
})

$('zip-code').addEventListener('input', async (e) => {
  const zip = e.target.value.trim()
  if (!/^\d{5}$/.test(zip)) return
  const res = await fetch('https://api.zippopotam.us/us/' + zip)
  if (res.ok) {
    const body = await res.json()
    const place = body.places && body.places[0]
    if (place) {
      $('zip-location').textContent = place['place name'] + ', ' + place['state abbreviation']
    }
  }
})

$('status-filter').addEventListener('change', (e) => {
  state.status = e.target.value
  state.page = 1
  loadReferrals()
})

$('prev-page').addEventListener('click', () => {
  if (state.page > 1) {
    state.page--
    loadReferrals()
  }
})

$('next-page').addEventListener('click', () => {
  state.page++
  loadReferrals()
})
