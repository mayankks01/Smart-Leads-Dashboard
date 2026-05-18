const axios = require('axios');

const API_BASE = process.env.API_BASE || 'http://localhost:5000';

const waitFor = async (url, timeout = 60000) => {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      const res = await axios.get(url);
      if (res.status === 200) return true;
    } catch (e) {
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
  throw new Error(`Timed out waiting for ${url}`);
};

const run = async () => {
  console.log('Waiting for API health...');
  await waitFor(`${API_BASE}/health`);
  console.log('API healthy');

  const rand = Math.floor(Math.random() * 100000);
  const email = `smoke${rand}@example.com`;

  console.log('Registering user', email);
  const reg = await axios.post(`${API_BASE}/api/auth/register`, { name: 'Smoke Tester', email, password: 'Password123!', role: 'admin' });
  if (reg.status !== 201) throw new Error('Register failed');

  const token = reg.data.data.token;
  console.log('Registered, token received');

  const me = await axios.get(`${API_BASE}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
  if (me.status !== 200) throw new Error('Me endpoint failed');
  console.log('Me returned user:', me.data.data.user.email);

  console.log('Creating a lead');
  const lead = await axios.post(
    `${API_BASE}/api/leads`,
    { name: 'Smoke Lead', email: `lead${rand}@example.com`, status: 'New', source: 'Website' },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (lead.status !== 201) throw new Error('Create lead failed');
  console.log('Lead created');

  console.log('Listing leads');
  const list = await axios.get(`${API_BASE}/api/leads`, { headers: { Authorization: `Bearer ${token}` } });
  if (list.status !== 200) throw new Error('List leads failed');
  console.log('Leads count:', list.data.data.length);

  console.log('Exporting CSV');
  // Only admins can export; if the registered user is not admin, skip this check.
  if (me.data.data.user.role === 'admin') {
    const csv = await axios.get(`${API_BASE}/api/leads/export`, { headers: { Authorization: `Bearer ${token}` }, responseType: 'text' });
    if (csv.status !== 200) throw new Error('CSV export failed');
    console.log('CSV length:', csv.data.length);
  } else {
    console.log('Skipping CSV export: user is not admin');
  }

  console.log('Smoke tests passed');
};

run().catch((err) => {
  console.error('Smoke tests failed:', err);
  process.exit(1);
});
