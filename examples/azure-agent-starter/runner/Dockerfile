FROM node:24-bookworm-slim AS tools
RUN npm install --global @openai/codex@0.174.0 && codex --version

FROM ghcr.io/actions/actions-runner:2.338.2
USER root
COPY --from=tools /usr/local/ /usr/local/
RUN apt-get update \
    && apt-get install -y --no-install-recommends bubblewrap gh ripgrep \
    && rm -rf /var/lib/apt/lists/*
USER runner
RUN codex --version && node --version && git --version
