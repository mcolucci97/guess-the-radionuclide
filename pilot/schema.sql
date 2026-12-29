CREATE TABLE IF NOT EXISTS pilot (
 study TEXT NOT NULL, token TEXT NOT NULL, pid TEXT UNIQUE NOT NULL, arm TEXT NOT NULL,
 sequence TEXT NOT NULL, version TEXT NOT NULL, phase TEXT NOT NULL, created INTEGER NOT NULL,
 pre TEXT, game TEXT, post TEXT, delayed TEXT, post_at INTEGER, updated INTEGER NOT NULL,
 PRIMARY KEY(study,token)
);
