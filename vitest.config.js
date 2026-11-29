import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      // Write the report even when tests fail, so CI can upload it for debugging.
      reportOnFailure: true,
      // server.js only calls app.listen(), the tests import app.js instead.
      exclude: ['node_modules/', 'tests/', '*.config.js', 'server.js'],
    },
  },
});
