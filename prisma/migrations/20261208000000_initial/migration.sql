-- CreateTable
CREATE TABLE "Workspace" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "theme" TEXT NOT NULL DEFAULT 'dark'
);

-- CreateTable
CREATE TABLE "Strain" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "breeder" TEXT NOT NULL DEFAULT '',
    "description" TEXT NOT NULL DEFAULT '',
    "generation" TEXT NOT NULL DEFAULT '',
    "demo" BOOLEAN NOT NULL DEFAULT false
);

-- CreateTable
CREATE TABLE "Space" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "dimensions" TEXT NOT NULL DEFAULT '',
    "equipment" TEXT NOT NULL DEFAULT '',
    "environment" TEXT NOT NULL DEFAULT '',
    "demo" BOOLEAN NOT NULL DEFAULT false
);

-- CreateTable
CREATE TABLE "Plant" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "strainId" TEXT NOT NULL,
    "breeder" TEXT NOT NULL DEFAULT '',
    "batchId" TEXT,
    "lifecycle" TEXT NOT NULL DEFAULT 'Photoperiod',
    "seedType" TEXT NOT NULL DEFAULT 'Feminized',
    "sex" TEXT NOT NULL DEFAULT 'Unknown',
    "germination" TEXT NOT NULL DEFAULT '',
    "sprout" TEXT NOT NULL DEFAULT '',
    "flowering" TEXT NOT NULL DEFAULT '',
    "harvestFrom" TEXT NOT NULL DEFAULT '',
    "harvestTo" TEXT NOT NULL DEFAULT '',
    "durationMin" INTEGER,
    "durationMax" INTEGER,
    "harvested" TEXT NOT NULL DEFAULT '',
    "stage" TEXT NOT NULL DEFAULT 'Seedling',
    "container" TEXT NOT NULL DEFAULT '',
    "medium" TEXT NOT NULL DEFAULT '',
    "notes" TEXT NOT NULL DEFAULT '',
    "tags" TEXT NOT NULL DEFAULT '',
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "demo" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Plant_strainId_fkey" FOREIGN KEY ("strainId") REFERENCES "Strain" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Plant_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "Batch" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Batch" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "strainId" TEXT NOT NULL,
    "breeder" TEXT NOT NULL DEFAULT '',
    "lineage" TEXT NOT NULL DEFAULT '',
    "generation" TEXT NOT NULL DEFAULT '',
    "seedType" TEXT NOT NULL DEFAULT 'Feminized',
    "lifecycle" TEXT NOT NULL DEFAULT 'Photoperiod',
    "quantity" INTEGER NOT NULL DEFAULT 0,
    "original" INTEGER NOT NULL DEFAULT 0,
    "acquired" TEXT NOT NULL DEFAULT '',
    "storage" TEXT NOT NULL DEFAULT '',
    "source" TEXT NOT NULL DEFAULT '',
    "notes" TEXT NOT NULL DEFAULT '',
    "tags" TEXT NOT NULL DEFAULT '',
    "projectId" TEXT,
    "demo" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "Batch_valid_quantity" CHECK ("quantity" >= 0 AND "original" >= 0),
    CONSTRAINT "Batch_strainId_fkey" FOREIGN KEY ("strainId") REFERENCES "Strain" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Batch_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Inventory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "batchId" TEXT NOT NULL,
    "plantId" TEXT,
    "type" TEXT NOT NULL,
    "delta" INTEGER NOT NULL,
    "date" TEXT NOT NULL,
    "notes" TEXT NOT NULL DEFAULT '',
    "demo" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "Inventory_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "Batch" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Inventory_plantId_fkey" FOREIGN KEY ("plantId") REFERENCES "Plant" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Assignment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "plantId" TEXT NOT NULL,
    "spaceId" TEXT NOT NULL,
    "from" TEXT NOT NULL,
    "to" TEXT,
    "demo" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "Assignment_chronology" CHECK ("to" IS NULL OR "to" >= "from"),
    CONSTRAINT "Assignment_plantId_fkey" FOREIGN KEY ("plantId") REFERENCES "Plant" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Assignment_spaceId_fkey" FOREIGN KEY ("spaceId") REFERENCES "Space" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Journal" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "spaceId" TEXT,
    "notes" TEXT NOT NULL DEFAULT '',
    "temperature" REAL,
    "humidity" REAL,
    "ph" REAL,
    "volume" REAL,
    "measurements" TEXT NOT NULL DEFAULT '',
    "tags" TEXT NOT NULL DEFAULT '',
    "demo" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "Journal_spaceId_fkey" FOREIGN KEY ("spaceId") REFERENCES "Space" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "JournalPlant" (
    "journalId" TEXT NOT NULL,
    "plantId" TEXT NOT NULL,

    PRIMARY KEY ("journalId", "plantId"),
    CONSTRAINT "JournalPlant_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES "Journal" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "JournalPlant_plantId_fkey" FOREIGN KEY ("plantId") REFERENCES "Plant" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "motherId" TEXT,
    "fatherId" TEXT,
    "generation" TEXT NOT NULL DEFAULT '',
    "started" TEXT NOT NULL DEFAULT '',
    "crossed" TEXT NOT NULL DEFAULT '',
    "completed" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'Planned',
    "notes" TEXT NOT NULL DEFAULT '',
    "demo" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "Project_motherId_fkey" FOREIGN KEY ("motherId") REFERENCES "Plant" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Project_fatherId_fkey" FOREIGN KEY ("fatherId") REFERENCES "Plant" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Milestone" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectId" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "notes" TEXT NOT NULL DEFAULT '',
    "demo" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "Milestone_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ProjectLink" (
    "fromId" TEXT NOT NULL,
    "toId" TEXT NOT NULL,

    PRIMARY KEY ("fromId", "toId"),
    CONSTRAINT "ProjectLink_fromId_fkey" FOREIGN KEY ("fromId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ProjectLink_toId_fkey" FOREIGN KEY ("toId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ProjectNode" (
    "projectId" TEXT NOT NULL,
    "nodeId" TEXT NOT NULL,

    PRIMARY KEY ("projectId", "nodeId"),
    CONSTRAINT "ProjectNode_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ProjectNode_nodeId_fkey" FOREIGN KEY ("nodeId") REFERENCES "GeneticNode" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "GeneticNode" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "strainId" TEXT,
    "plantId" TEXT,
    "batchId" TEXT,
    "demo" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "GeneticNode_single_record" CHECK ((("strainId" IS NOT NULL) + ("plantId" IS NOT NULL) + ("batchId" IS NOT NULL)) = 1),
    CONSTRAINT "GeneticNode_strainId_fkey" FOREIGN KEY ("strainId") REFERENCES "Strain" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GeneticNode_plantId_fkey" FOREIGN KEY ("plantId") REFERENCES "Plant" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "GeneticNode_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "Batch" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Ancestry" (
    "childId" TEXT NOT NULL,
    "parentId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "demo" BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY ("childId", "role"),
    CONSTRAINT "Ancestry_valid_role" CHECK ("role" IN ('Maternal', 'Paternal', 'Origin') AND "childId" <> "parentId"),
    CONSTRAINT "Ancestry_childId_fkey" FOREIGN KEY ("childId") REFERENCES "GeneticNode" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Ancestry_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "GeneticNode" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Photo" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "date" TEXT NOT NULL,
    "caption" TEXT NOT NULL DEFAULT '',
    "mime" TEXT NOT NULL DEFAULT 'image/webp',
    "original" BLOB,
    "thumbnail" BLOB,
    "demoPath" TEXT,
    "plantId" TEXT,
    "batchId" TEXT,
    "journalId" TEXT,
    "projectId" TEXT,
    "demo" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "Photo_single_record" CHECK ((("plantId" IS NOT NULL) + ("batchId" IS NOT NULL) + ("journalId" IS NOT NULL) + ("projectId" IS NOT NULL)) = 1),
    CONSTRAINT "Photo_plantId_fkey" FOREIGN KEY ("plantId") REFERENCES "Plant" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Photo_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "Batch" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Photo_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES "Journal" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Photo_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Reminder" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "notes" TEXT NOT NULL DEFAULT '',
    "done" BOOLEAN NOT NULL DEFAULT false,
    "demo" BOOLEAN NOT NULL DEFAULT false
);

-- CreateIndex
CREATE UNIQUE INDEX "Strain_name_key" ON "Strain"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Plant_code_key" ON "Plant"("code");

-- CreateIndex
CREATE INDEX "Inventory_batchId_date_idx" ON "Inventory"("batchId", "date");

-- CreateIndex
CREATE INDEX "Assignment_plantId_to_idx" ON "Assignment"("plantId", "to");

-- CreateIndex
CREATE INDEX "Journal_date_idx" ON "Journal"("date");

-- CreateIndex
CREATE UNIQUE INDEX "GeneticNode_strainId_key" ON "GeneticNode"("strainId");

-- CreateIndex
CREATE UNIQUE INDEX "GeneticNode_plantId_key" ON "GeneticNode"("plantId");

-- CreateIndex
CREATE UNIQUE INDEX "GeneticNode_batchId_key" ON "GeneticNode"("batchId");

-- CreateIndex
CREATE INDEX "Ancestry_parentId_idx" ON "Ancestry"("parentId");

-- CreateIndex
CREATE INDEX "Photo_plantId_date_idx" ON "Photo"("plantId", "date");


-- Keep a single current location assignment per plant.
CREATE UNIQUE INDEX "Assignment_plantId_current_key" ON "Assignment"("plantId") WHERE "to" IS NULL;
