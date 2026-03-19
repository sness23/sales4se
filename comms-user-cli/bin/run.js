#!/usr/bin/env node

import('../dist/index.js').catch((error) => {
  console.error('Error starting comms-user-cli:', error);
  process.exit(1);
});
