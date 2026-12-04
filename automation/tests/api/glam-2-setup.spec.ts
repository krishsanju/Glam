import { test, expect } from '../../fixtures/test';

test.describe('GLAM-2: Backend Setup', () => {
  test('should return "Hello World!" from the root endpoint', async ({ api }) => {
    const response = await api.get('/');

    expect(response.status()).toBe(200);
    expect(await response.text()).toBe('Hello World!');
  });
});
