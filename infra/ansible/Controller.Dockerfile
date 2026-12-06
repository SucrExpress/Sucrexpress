FROM python:3.12-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssh-client git \
    && rm -rf /var/lib/apt/lists/*

RUN pip install --no-cache-dir 'ansible-core>=2.18,<2.20'

WORKDIR /work
ENTRYPOINT ["ansible-playbook"]
