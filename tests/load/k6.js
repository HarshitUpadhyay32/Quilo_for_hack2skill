/* global __ENV */
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 5,
  duration: '10s',
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export default function () {
  const newRunRes = http.post(`${BASE_URL}/api/new-run`, '{}', {
    headers: { 'Content-Type': 'application/json' },
  });
  check(newRunRes, { 'new-run status 200': (r) => r.status === 200 });

  const body = newRunRes.json();
  if (body && body.stateToken) {
    const tutorRes = http.post(
      `${BASE_URL}/api/tutor`,
      JSON.stringify({
        stateToken: body.stateToken,
        message: 'First mid is 4 with value 23.',
      }),
      { headers: { 'Content-Type': 'application/json' } }
    );
    check(tutorRes, { 'tutor status 200': (r) => r.status === 200 });
  }
  sleep(0.5);
}
