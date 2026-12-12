# 4. Build the suggestion from the original lines

A suggested Dockerfile that drops comments, reflows every line or reorders things it did not need to will not be adopted.

The suggestion is assembled from the original text in chunks (each step with the comments and blank lines above it), in the original order, with three kinds of change only: a merged `apt-get` step, a manifest copy and install inserted above the whole-project copy (with only the install part of a chained `RUN` moved), and lines added to `.dockerignore`. Kiln does not restructure multi-stage builds or rewrite Rust builds, where caching dependencies needs a dummy source tree; those cases are left to the findings.
