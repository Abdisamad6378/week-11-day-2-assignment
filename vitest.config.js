import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      // server.js only calls app.listen(), the tests import app.js instead.
      exclude: ['node_modules/', 'tests/', '*.config.js', 'server.js'],
    },
  },
});
