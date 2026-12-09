ALTER TABLE "Project" ADD COLUMN "motherProjectId" TEXT REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Project" ADD COLUMN "fatherProjectId" TEXT REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

UPDATE "Project" AS child SET "motherProjectId" = (
  SELECT parent."id" FROM "Project" AS parent
  WHERE lower(trim(parent."name")) = lower(trim(child."motherName")) AND parent."id" <> child."id"
) WHERE child."motherId" IS NULL AND child."motherName" <> '' AND (
  SELECT count(*) FROM "Project" AS parent WHERE lower(trim(parent."name")) = lower(trim(child."motherName"))
) = 1;

UPDATE "Project" AS child SET "fatherProjectId" = (
  SELECT parent."id" FROM "Project" AS parent
  WHERE lower(trim(parent."name")) = lower(trim(child."fatherName")) AND parent."id" <> child."id"
) WHERE child."fatherId" IS NULL AND child."fatherName" <> '' AND (
  SELECT count(*) FROM "Project" AS parent WHERE lower(trim(parent."name")) = lower(trim(child."fatherName"))
) = 1;

UPDATE "Project" SET "motherName" = '' WHERE "motherProjectId" IS NOT NULL;
UPDATE "Project" SET "fatherName" = '' WHERE "fatherProjectId" IS NOT NULL;

CREATE INDEX "Project_motherProjectId_idx" ON "Project"("motherProjectId");
CREATE INDEX "Project_fatherProjectId_idx" ON "Project"("fatherProjectId");
