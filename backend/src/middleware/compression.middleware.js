import zlib from 'node:zlib';

const COMPRESSIBLE_RE = /^(text\/|application\/(json|javascript|xml|x-javascript|xhtml\+xml)|image\/svg\+xml)/i;
const MAX_BUFFER_BYTES = 2 * 1024 * 1024; // 2MB cap per buffered response

function selectEncoding(acceptEncoding = '') {
  const header = String(acceptEncoding).toLowerCase();
  if (header.includes('br') && typeof zlib.brotliCompress === 'function') return 'br';
  if (header.includes('gzip')) return 'gzip';
  if (header.includes('deflate')) return 'deflate';
  return null;
}

function compressBuffer(encoding, buf, callback) {
  if (encoding === 'br') {
    return zlib.brotliCompress(
      buf,
      { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 } },
      callback
    );
  }
  if (encoding === 'gzip') {
    return zlib.gzip(buf, { level: 6 }, callback);
  }
  return zlib.deflate(buf, { level: 6 }, callback);
}

/**
 * Lightweight zero-dependency HTTP compression middleware using Node's native zlib.
 * Intercepts compressible payloads >= threshold bytes while passing through streams & binaries.
 */
export function compressionMiddleware({ threshold = 1024 } = {}) {
  return (req, res, next) => {
    if (req.method === 'HEAD') return next();
    const encoding = selectEncoding(req.headers['accept-encoding']);
    if (!encoding) return next();

    const existingVary = res.getHeader('Vary');
    if (!existingVary) {
      res.setHeader('Vary', 'Accept-Encoding');
    } else if (!String(existingVary).toLowerCase().includes('accept-encoding')) {
      res.setHeader('Vary', `${existingVary}, Accept-Encoding`);
    }

    const origWrite = res.write.bind(res);
    const origEnd = res.end.bind(res);
    const chunks = [];
    let bufferedBytes = 0;
    let ended = false;
    let passthrough = false;

    const shouldSkip = () => {
      if (res.headersSent) return true;
      if (res.statusCode === 204 || res.statusCode === 304) return true;
      if (res.getHeader('Content-Encoding')) return true;
      const cc = String(res.getHeader('Cache-Control') || '');
      if (cc.includes('no-transform')) return true;
      const contentType = String(res.getHeader('Content-Type') || '');
      return Boolean(contentType) && !COMPRESSIBLE_RE.test(contentType);
    };

    const flushChunks = () => {
      passthrough = true;
      for (const c of chunks) origWrite(c);
      chunks.length = 0;
      bufferedBytes = 0;
    };

    res.write = (chunk, enc, cb) => {
      if (passthrough) return origWrite(chunk, enc, cb);
      const buf = chunk !== undefined && chunk !== null
        ? (Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, enc))
        : null;
      if (shouldSkip() || (buf && bufferedBytes + buf.length > MAX_BUFFER_BYTES)) {
        flushChunks();
        return origWrite(chunk, enc, cb);
      }
      if (buf) {
        chunks.push(buf);
        bufferedBytes += buf.length;
      }
      if (typeof cb === 'function') cb();
      return true;
    };

    res.end = (chunk, enc, cb) => {
      if (ended) return res;
      ended = true;

      let callback = cb;
      let encodingArg = enc;
      let finalChunk = chunk;
      if (typeof chunk === 'function') {
        callback = chunk;
        finalChunk = undefined;
        encodingArg = undefined;
      } else if (typeof enc === 'function') {
        callback = enc;
        encodingArg = undefined;
      }

      if (passthrough) return origEnd(finalChunk, encodingArg, callback);
      if (finalChunk !== undefined && finalChunk !== null) {
        const buf = Buffer.isBuffer(finalChunk) ? finalChunk : Buffer.from(finalChunk, encodingArg);
        if (bufferedBytes + buf.length > MAX_BUFFER_BYTES) {
          flushChunks();
          return origEnd(buf, callback);
        }
        chunks.push(buf);
      }

      const raw = Buffer.concat(chunks);
      chunks.length = 0;
      bufferedBytes = 0;

      if (shouldSkip() || raw.length < threshold) {
        return origEnd(raw, callback);
      }

      return compressBuffer(encoding, raw, (err, compressed) => {
        if (err || !compressed || compressed.length >= raw.length) {
          return origEnd(raw, callback);
        }
        res.removeHeader('Content-Length');
        res.setHeader('Content-Encoding', encoding);
        res.setHeader('Content-Length', String(compressed.length));
        return origEnd(compressed, callback);
      });
    };

    return next();
  };
}
