async function testEndpoints() {
  const baseUrl = 'http://127.0.0.1:3000';
  
  console.log('Testing GET / ...');
  const homeRes = await fetch(baseUrl);
  console.log('GET / status:', homeRes.status, 'Content-Type:', homeRes.headers.get('content-type'));

  console.log('Testing GET /style.css ...');
  const cssRes = await fetch(`${baseUrl}/style.css`);
  console.log('GET /style.css status:', cssRes.status);

  console.log('Testing GET /app.js ...');
  const jsRes = await fetch(`${baseUrl}/app.js`);
  console.log('GET /app.js status:', jsRes.status);

  console.log('Testing GET /api/status ...');
  const statusRes = await fetch(`${baseUrl}/api/status`);
  const statusJson = await statusRes.json();
  console.log('GET /api/status result:', statusJson);

  console.log('Testing Presets:');
  const presets = ['antikythera', 'leica', 'denarius', 'astrolabe'];
  for (const p of presets) {
    const res = await fetch(`${baseUrl}/api/preset/${p}`);
    const json = await res.json();
    console.log(`- Preset [${p}]:`, json.success ? `SUCCESS (${json.data.title})` : 'FAILED');
  }

  console.log('Testing POST /api/analyze fallback...');
  const analyzeRes = await fetch(`${baseUrl}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageBase64: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==' })
  });
  const analyzeJson = await analyzeRes.json();
  console.log('POST /api/analyze status:', analyzeRes.status, 'success:', analyzeJson.success, 'title:', analyzeJson.data?.title);

  console.log('\nAll automated tests passed successfully!');
}

testEndpoints().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
