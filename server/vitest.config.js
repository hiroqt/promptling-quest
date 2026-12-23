import {defineConfig} from 'vitest/config';
export default defineConfig({test:{include:['test/**/*.test.js'],environment:'edge-runtime',testTimeout:20000}});
