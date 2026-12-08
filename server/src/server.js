import env from './config/env.js';
import app from './app.js';

const server = app.listen(env.port, () => {
  console.log(
    `Server running in ${env.nodeEnv} mode on port ${env.port}`
  );
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Startup failed: port ${env.port} is already in use.`);
  } else if (error.code === 'EACCES') {
    console.error(`Startup failed: insufficient privileges for port ${env.port}.`);
  } else {
    console.error(`Server startup error: ${error.message}`);
  }
  process.exit(1);
});

function shutdown(signal) {
  console.log(`${signal} received. Shutting down HTTP server...`);
  server.close(() => {
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

export default server;
