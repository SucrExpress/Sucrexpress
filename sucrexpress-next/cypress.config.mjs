import { defineConfig } from 'cypress';
import createBundler from '@bahmutov/cypress-esbuild-preprocessor';
import { addCucumberPreprocessorPlugin } from '@badeball/cypress-cucumber-preprocessor';
import { createEsbuildPlugin } from '@badeball/cypress-cucumber-preprocessor/esbuild';

export default defineConfig({
  projectId: 'htwuxx',
  video: false,
  screenshotOnRunFailure: true,
  env: {
    sqaEmail: process.env.SQA_EMAIL || '',
    sqaPassword: process.env.SQA_PASSWORD || '',
  },
  e2e: {
    baseUrl: process.env.SQA_BASE_URL || 'http://127.0.0.1:8080',
    supportFile: false,
    specPattern: 'cypress/e2e/**/*.feature',
    async setupNodeEvents(on, config) {
      await addCucumberPreprocessorPlugin(on, config);
      on('file:preprocessor', createBundler({ plugins: [createEsbuildPlugin(config)] }));
      return config;
    },
  },
});
