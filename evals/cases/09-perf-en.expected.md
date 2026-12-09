perf(search): use a set for selected item membership

- Build the selected ID set once before filtering
- Replace repeated array membership checks with set lookups
