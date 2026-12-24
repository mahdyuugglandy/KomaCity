# KOMA Bridge

Paper plugin source for the KOMA website. See the root `README.md` for setup and the API signing contract.

Build with Java 21 and Maven:

```bash
mvn package
```

Install `target/koma-bridge-1.0.0.jar` into the Paper server's `plugins/` folder, start once, then configure `plugins/KomaBridge/config.yml` with the HTTPS website endpoint and the same shared secret configured as `BRIDGE_SHARED_SECRET` on the website.
