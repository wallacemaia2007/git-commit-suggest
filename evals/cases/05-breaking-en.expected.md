refactor(api)!: remove the public getUser alias

-
- Remove the getUser export
- Keep fetchUser as the user retrieval entry point

BREAKING CHANGE: replace getUser imports and calls with fetchUser.
