require("http").createServer((q, s) => { s.setHeader("content-type", "text/html"); s.end(`<!doctype html><title>${q.headers.host}${q.url}</title><p>${q.url}`); }).listen(8765, "127.0.0.1");
