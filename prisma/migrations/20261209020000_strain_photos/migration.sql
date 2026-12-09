PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;

CREATE TABLE "new_Photo" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "date" TEXT NOT NULL,
    "caption" TEXT NOT NULL DEFAULT '',
    "mime" TEXT NOT NULL DEFAULT 'image/webp',
    "original" BLOB,
    "thumbnail" BLOB,
    "demoPath" TEXT,
    "strainId" TEXT,
    "plantId" TEXT,
    "batchId" TEXT,
    "journalId" TEXT,
    "projectId" TEXT,
    "demo" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "Photo_single_record" CHECK ((("strainId" IS NOT NULL) + ("plantId" IS NOT NULL) + ("batchId" IS NOT NULL) + ("journalId" IS NOT NULL) + ("projectId" IS NOT NULL)) = 1),
    CONSTRAINT "Photo_strainId_fkey" FOREIGN KEY ("strainId") REFERENCES "Strain" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Photo_plantId_fkey" FOREIGN KEY ("plantId") REFERENCES "Plant" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Photo_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "Batch" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Photo_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES "Journal" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Photo_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO "new_Photo" ("id", "date", "caption", "mime", "original", "thumbnail", "demoPath", "plantId", "batchId", "journalId", "projectId", "demo")
SELECT "id", "date", "caption", "mime", "original", "thumbnail", "demoPath", "plantId", "batchId", "journalId", "projectId", "demo" FROM "Photo";
DROP TABLE "Photo";
ALTER TABLE "new_Photo" RENAME TO "Photo";
CREATE INDEX "Photo_plantId_date_idx" ON "Photo"("plantId", "date");
CREATE INDEX "Photo_strainId_date_idx" ON "Photo"("strainId", "date");

PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
