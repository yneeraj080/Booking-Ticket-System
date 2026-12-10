import { createApp } from './app.js';
import { assertProductionConfig, config } from './config.js';

assertProductionConfig();

const app = createApp();

app.listen(config.port, () => {
  console.log(`API listening on http://localhost:${config.port}`);
});
