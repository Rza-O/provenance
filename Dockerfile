# Search service: Bun + the BM25 segment baked in (the host's disk is not persistent).
FROM oven/bun:1.4.5-slim

WORKDIR /app

# Segments change only on reindex, code changes more often: code goes last so its edits reuse the segment layer.
COPY data/segments ./segments
COPY indexer/src ./src

ENV SEGMENTS_DIR=/app/segments

# The image's built-in non-root user: a hijacked process can't modify the image's files.
USER bun
EXPOSE 4000
CMD ["bun", "src/server.ts"]