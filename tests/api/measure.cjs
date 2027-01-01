// Preload only in the isolated scale fixture. Keep SQL parameters and sessions out of logs.
const { Client } = require("pg");
const { performance } = require("node:perf_hooks");
const query = Client.prototype.query;
Client.prototype.query = function (...args) {
  const text = args[0]?.text ?? args[0];
  if (typeof text === "string" && text.includes("WITH matches AS")) {
    const start = performance.now();
    const report = () => process.send?.({ queryMs: performance.now() - start });
    const callback = args.at(-1);
    if (typeof callback === "function") {
      args[args.length - 1] = function (...values) {
        report();
        return callback.apply(this, values);
      };
    } else {
      return query.apply(this, args).finally(report);
    }
  }
  return query.apply(this, args);
};
setInterval(() => {
  const { rss, heapUsed } = process.memoryUsage();
  const { user, system } = process.cpuUsage();
  process.send?.({ rss, heapUsed, cpuMs: (user + system) / 1000 });
}, 2000).unref();
