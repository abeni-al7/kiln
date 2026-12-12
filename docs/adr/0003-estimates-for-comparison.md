# 3. Estimate seconds, and say they are estimates

A replay that says "6 steps rerun" does not tell anyone whether to care. A `WORKDIR` and an `npm ci` are not the same.

Each step gets a rough cost from the commands it runs, from a short table (package installs 25 to 45 seconds, compilers 25 to 90, a download 5, others 2). The page and CLI always say the numbers are estimates and use them only to compare two builds of the same change. A `# kiln: 90s` comment overrides a step with a measured time. Kiln does not try to model network speed, image size or CPU.
