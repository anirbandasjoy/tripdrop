# Tiny scheduler: calls the protected cleanup endpoint on a fixed interval.
FROM alpine:3.22
RUN apk add --no-cache curl tini && adduser -S -u 1001 cleaner
COPY run-cleanup.sh /usr/local/bin/run-cleanup.sh
RUN chmod 755 /usr/local/bin/run-cleanup.sh
USER cleaner
ENTRYPOINT ["/sbin/tini", "--"]
CMD ["/usr/local/bin/run-cleanup.sh"]
