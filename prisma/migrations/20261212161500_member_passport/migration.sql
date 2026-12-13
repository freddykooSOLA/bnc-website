-- CreateTable
CREATE TABLE "MemberPassport" (
    "memberId" TEXT NOT NULL,
    "matches" JSONB NOT NULL DEFAULT '[]',
    "schools" JSONB NOT NULL DEFAULT '[]',
    "coachCert" JSONB NOT NULL DEFAULT '{}',
    "refereeCert" JSONB NOT NULL DEFAULT '{}',
    "basketballSelf" JSONB NOT NULL DEFAULT '{}',
    "athleticSelf" JSONB NOT NULL DEFAULT '{}',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MemberPassport_pkey" PRIMARY KEY ("memberId")
);

-- AddForeignKey
ALTER TABLE "MemberPassport" ADD CONSTRAINT "MemberPassport_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "Member"("id") ON DELETE CASCADE ON UPDATE CASCADE;
