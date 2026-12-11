# Qdrant

Qdrant stores one vector per dish so the chat can find the right dish from a
sentence ("something light with chicken, no dairy").

1. Create a free cluster at https://cloud.qdrant.io and copy the cluster URL and API key.
2. Put them in `.env` as `QDRANT_URL` and `QDRANT_API_KEY`, and add `OPENAI_API_KEY`.
3. Run `node qdrant/setup.mjs`. It creates the collection `dejo_menu` and uploads
   every dish from `js/app.js`, so the vectors always match the menu you see.
4. Re-run it whenever you change the menu.

The n8n workflow calls Qdrant over plain HTTP (`/collections/dejo_menu/points/search`),
so there is no extra n8n node to install.
