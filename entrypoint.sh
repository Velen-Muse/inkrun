#!/bin/sh
# Pterodactyl passes the panel's startup command in $STARTUP
CMD=$(echo "${STARTUP:-node /app/server.mjs}" | sed -e 's/{{/${/g' -e 's/}}/}/g')
eval "exec $CMD"
