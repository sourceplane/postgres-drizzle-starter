import { getSql } from './db'

// Three sample profiles (the template's three, renamed to people who do not
// exist, with avatars the app serves from public/avatars/), written by the
// page the first time it finds the table empty. Upstream also created the
// table here (`CREATE TABLE IF NOT EXISTS`) when the first select failed; that
// is the migrations' job now (packages/db, applied by db-migrate before the
// Worker serves), because two first requests racing through that DDL can both
// miss the table and one of them fails on Postgres's own catalog (`duplicate
// key value violates unique constraint "pg_type_typname_nsp_index"`). What is
// left is data, and it is safe to race: each insert is `ON CONFLICT (email) DO
// NOTHING` against the table's unique index, so any number of concurrent first
// requests leave exactly these three rows.
export async function seed() {
  const sql = await getSql()

  const profiles = await Promise.all([
    sql`
          INSERT INTO profiles (name, email, image)
          VALUES ('Amara Okafor', 'amara@example.com', '/avatars/amara.svg')
          ON CONFLICT (email) DO NOTHING;
      `,
    sql`
          INSERT INTO profiles (name, email, image)
          VALUES ('Kenji Watanabe', 'kenji@example.com', '/avatars/kenji.svg')
          ON CONFLICT (email) DO NOTHING;
      `,
    sql`
          INSERT INTO profiles (name, email, image)
          VALUES ('Sofia Lindqvist', 'sofia@example.com', '/avatars/sofia.svg')
          ON CONFLICT (email) DO NOTHING;
      `,
  ])
  console.log(`Seeded ${profiles.length} users`)

  return {
    insertedUsers: profiles,
  }
}
