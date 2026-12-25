The 3D objects of the site. Edit `scenes.src.js`, then build `scenes.js` in the main folder:

    cd tools/scenes && npm install three@0.188 esbuild
    npx esbuild scenes.src.js --bundle --minify --format=iife --outfile=../../scenes.js

`glyphs.json` holds the outlines of the 3D letters (STIX Two Text and Liberation Serif, both under the SIL Open Font License).
Do not commit `node_modules`.
