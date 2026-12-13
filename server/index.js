import { config } from './config.js';
import { createApp } from './app.js';

const app = createApp();

app.listen(config.port, '127.0.0.1', () => {
  console.log(
    `[R&B Food Handler Platform] listening on http://127.0.0.1:${config.port} (${config.nodeEnv})`
  );
  if (!config.chromeExecutablePath) {
    console.warn('[WARN] Chrome/Chromium not detected. Set CHROME_EXECUTABLE_PATH in .env for PDF certificates.');
  }
  if (!config.line.channelSecret) {
    console.info('[INFO] LINE_CHANNEL_SECRET not set yet — LINE webhook awaits configuration in .env.');
  }
});
