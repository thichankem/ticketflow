import { createMockServer } from './mock-server.js';
import { ApiClient } from './api-client.js';

let sharedServerInstance = null;
let sharedApiUrl = process.env.API_URL || null;

export async function getTestApiUrl() {
  if (sharedApiUrl) {
    return sharedApiUrl;
  }

  if (process.env.TEST_MODE !== 'mock') {
    // Check if live server is reachable at default localhost:3000
    try {
      const res = await fetch('http://localhost:3000/api/events', { signal: AbortSignal.timeout(500) });
      if (res.status < 500) {
        sharedApiUrl = 'http://localhost:3000/api';
        console.log('[test-env] Live server detected and active at http://localhost:3000/api');
        return sharedApiUrl;
      }
      if (process.env.REQUIRE_LIVE_SERVER === 'true' || process.env.REQUIRE_LIVE_SERVER === '1') {
        throw new Error(`[test-env] Live server returned HTTP ${res.status} (>= 500), but REQUIRE_LIVE_SERVER=true strictly forbids mock fallback.`);
      }
    } catch (err) {
      if (process.env.REQUIRE_LIVE_SERVER === 'true' || process.env.REQUIRE_LIVE_SERVER === '1') {
        if (err.message && err.message.includes('REQUIRE_LIVE_SERVER')) throw err;
        throw new Error(`[test-env] Live server is strictly required by REQUIRE_LIVE_SERVER=true, but unreachable: ${err.message}`);
      }
      console.log('[test-env] Live server offline. Spawning isolated mock test server for E2E harness...');
    }
  }

  if (process.env.REQUIRE_LIVE_SERVER === 'true' || process.env.REQUIRE_LIVE_SERVER === '1') {
    throw new Error('[test-env] Live server is strictly required by REQUIRE_LIVE_SERVER=true, but fallback mock server creation was attempted.');
  }

  if (!sharedServerInstance) {
    const mock = createMockServer();
    const running = await mock.listen(0);
    sharedServerInstance = running;
    sharedApiUrl = running.url;
  }

  return sharedApiUrl;
}

export async function getFrontendUrl() {
  const apiUrl = await getTestApiUrl();
  return process.env.FRONTEND_URL || apiUrl.replace(/\/api$/, '');
}

export async function createTestClient() {
  const url = await getTestApiUrl();
  return new ApiClient(url);
}

export async function createFrontendClient() {
  const frontendUrl = await getFrontendUrl();
  return new ApiClient(frontendUrl);
}

export async function teardownTestEnv() {
  if (sharedServerInstance) {
    await sharedServerInstance.close();
    sharedServerInstance = null;
    sharedApiUrl = null;
  }
}
