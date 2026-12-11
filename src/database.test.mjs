import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { beforeAll, afterAll, describe, it, expect } from "vitest";
let db;
const alice = "11111111-1111-4111-8111-111111111111",
  bob = "22222222-2222-4222-8222-222222222222";
const account = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  other = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const asUser = async (id) => {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id]);
  await db.exec("set role authenticated");
};
beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create schema auth; create schema storage; create role authenticated; create table auth.users(id uuid primary key,raw_user_meta_data jsonb default '{}'); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$; create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]); create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text,name text); alter table storage.objects enable row level security; create function storage.foldername(name text) returns text[] language sql immutable as $$ select string_to_array(name,'/') $$; grant usage on schema public,auth,storage to authenticated;`,
  );
  for (const name of ["001_spendrova.sql", "002_backup.sql", "003_daily_expenses.sql"])
    await db.exec(
      await readFile(
        new URL("../supabase/migrations/" + name, import.meta.url),
        "utf8",
      ),
    );
  await db.exec(
    "grant select,insert,update,delete on all tables in schema public to authenticated; grant select,insert,update,delete on storage.objects to authenticated;",
  );
  await db.query("insert into auth.users(id) values($1),($2)", [alice, bob]);
  await asUser(alice);
  await db.query(
    "insert into accounts(id,user_id,name,opening_balance) values($1,$2,$3,$4)",
    [account, alice, "Savings", 10000],
  );
  await asUser(bob);
  await db.query("insert into accounts(id,user_id,name) values($1,$2,$3)", [
    other,
    bob,
    "Private account",
  ]);
  await asUser(alice);
}, 30000);
afterAll(async () => {
  await db?.close();
});
describe("PostgreSQL migration and data security", () => {
  it("catches up daily schedules idempotently and respects pause", async () => {
    const {rows:[r]}=await db.query("insert into transactions(user_id,name,amount,date,type,account_id,recurring,frequency,next_date) values($1,'Daily estimate',1000,current_date-2,'expense',$2,true,'Daily',current_date-1) returning id",[alice,account]);
    await db.query("select process_recurring()");await db.query("select process_recurring()");
    const entries=await db.query("select * from transactions where id=$1 or occurrence_key like $2",[r.id,'transaction:'+r.id+':%']);
    expect(entries.rows).toHaveLength(3);
    expect(entries.rows.reduce((sum,t)=>sum+Number(t.amount),0)).toBe(3000);
    await db.query("update transactions set recurring=false,next_date=current_date-1 where id=$1",[r.id]);
    await db.query("select process_recurring()");
    expect((await db.query("select * from transactions where id=$1 or occurrence_key like $2",[r.id,'transaction:'+r.id+':%'])).rows).toHaveLength(3);
    await db.query("delete from transactions where id=$1 or occurrence_key like $2",[r.id,'transaction:'+r.id+':%']);
  });
  it("creates a profile on signup and isolates it", async () => {
    const result = await db.query("select * from profiles");
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0].id).toBe(alice);
  });
  it("supports transaction create/read/update/delete with numeric precision", async () => {
    const {
      rows: [r],
    } = await db.query(
      "insert into transactions(user_id,name,amount,date,type,account_id) values($1,'Coffee',0.10,'2026-12-05','expense',$2) returning *",
      [alice, account],
    );
    expect(Number(r.amount)).toBe(0.1);
    await db.query("update transactions set amount=0.20 where id=$1", [r.id]);
    expect(
      Number(
        (await db.query("select amount from transactions where id=$1", [r.id]))
          .rows[0].amount,
      ),
    ).toBe(0.2);
    await db.query("delete from transactions where id=$1", [r.id]);
    expect(
      (await db.query("select * from transactions where id=$1", [r.id])).rows,
    ).toHaveLength(0);
  });
  it("isolates user records and rejects cross-user account references", async () => {
    expect((await db.query("select * from accounts")).rows).toHaveLength(1);
    await expect(
      db.query("insert into accounts(user_id,name) values($1,'Intruder')", [
        bob,
      ]),
    ).rejects.toThrow();
    await expect(
      db.query(
        "insert into transactions(user_id,name,amount,date,type,account_id) values($1,'Leak',10,'2026-12-05','expense',$2)",
        [alice, other],
      ),
    ).rejects.toThrow();
    expect(
      (
        await db.query(
          "update accounts set name='Wrong' where id=$1 returning *",
          [other],
        )
      ).rows,
    ).toHaveLength(0);
  });
  it("validates money, transfer destinations and budget periods", async () => {
    await expect(
      db.query(
        "insert into transactions(user_id,name,amount,date,type,account_id) values($1,'Invalid',-1,'2026-12-05','expense',$2)",
        [alice, account],
      ),
    ).rejects.toThrow();
    await expect(
      db.query(
        "insert into transactions(user_id,name,amount,date,type,account_id,destination_id) values($1,'Invalid',1,'2026-12-05','transfer',$2,$2)",
        [alice, account],
      ),
    ).rejects.toThrow();
    await expect(
      db.query(
        "insert into budgets(user_id,name,amount,start_date,end_date) values($1,'Invalid',100,'2026-12-05','2026-12-01')",
        [alice],
      ),
    ).rejects.toThrow();
  });
  it("supports CRUD for categories, budgets, goals, subscriptions and bills", async () => {
    const specs = [
      ["categories", "name", "'Custom'"],
      ["budgets", "name,amount,notes", "'Food',100,'Plan'"],
      ["goals", "name,target,date", "'Trip',1000,'2027-01-01'"],
      [
        "subscriptions",
        "name,amount,next_date,account_id",
        `'Music',100,'2099-01-01','${account}'`,
      ],
      [
        "bills",
        "name,amount,date,account_id",
        `'Power',100,'2099-01-01','${account}'`,
      ],
    ];
    for (const [table, cols, vals] of specs) {
      const {
        rows: [r],
      } = await db.query(
        `insert into ${table}(user_id,${cols}) values($1,${vals}) returning id`,
        [alice],
      );
      await db.query(`update ${table} set name='Updated' where id=$1`, [r.id]);
      expect(
        (await db.query(`select name from ${table} where id=$1`, [r.id]))
          .rows[0].name,
      ).toBe("Updated");
      await db.query(`delete from ${table} where id=$1`, [r.id]);
      expect(
        (await db.query(`select * from ${table} where id=$1`, [r.id])).rows,
      ).toHaveLength(0);
    }
  });
  it("funds goals atomically and prevents overdrafts or cross-user goal events", async () => {
    const {
      rows: [g],
    } = await db.query(
      "insert into goals(user_id,name,target,date) values($1,'Emergency',1000,'2027-12-01') returning id",
      [alice],
    );
    await db.query("select fund_goal($1,250.50)", [g.id]);
    await db.query("select fund_goal($1,-50.25)", [g.id]);
    expect(
      Number(
        (await db.query("select saved from goals where id=$1", [g.id])).rows[0]
          .saved,
      ),
    ).toBe(200.25);
    await expect(
      db.query("select fund_goal($1,-300)", [g.id]),
    ).rejects.toThrow();
    expect(
      (await db.query("select * from goal_events where goal_id=$1", [g.id]))
        .rows,
    ).toHaveLength(2);
    await asUser(bob);
    await expect(
      db.query(
        "insert into goal_events(user_id,goal_id,amount) values($1,$2,100)",
        [bob, g.id],
      ),
    ).rejects.toThrow();
    await asUser(alice);
  });
  it("records a bill only once and creates its next occurrence", async () => {
    const {
      rows: [b],
    } = await db.query(
      "insert into bills(user_id,name,amount,date,account_id,recurring) values($1,'Internet',999,'2026-12-01',$2,true) returning id",
      [alice, account],
    );
    await db.query("select pay_bill($1)", [b.id]);
    await db.query("select pay_bill($1)", [b.id]);
    expect(
      (await db.query("select * from transactions where name='Internet'")).rows,
    ).toHaveLength(1);
    expect(
      (
        await db.query(
          "select * from bills where name='Internet' and status='Pending'",
        )
      ).rows,
    ).toHaveLength(1);
  });
  it("deduplicates subscription and recurring-income catch-up", async () => {
    await db.query(
      "insert into subscriptions(user_id,name,amount,next_date,account_id) values($1,'Streaming',149,current_date,$2)",
      [alice, account],
    );
    await db.query(
      "insert into transactions(user_id,name,amount,date,type,account_id,recurring,next_date) values($1,'Salary',1000,current_date-40,'income',$2,true,current_date)",
      [alice, account],
    );
    await db.exec("select process_recurring();select process_recurring();");
    expect(
      (await db.query("select * from transactions where name='Streaming'"))
        .rows,
    ).toHaveLength(1);
    expect(
      (await db.query("select * from transactions where name='Salary'")).rows,
    ).toHaveLength(2);
  });
  it("restricts receipts to the owner folder", async () => {
    await db.query(
      "insert into storage.objects(bucket_id,name) values('receipts',$1)",
      [alice + "/receipt.pdf"],
    );
    await asUser(bob);
    expect((await db.query("select * from storage.objects")).rows).toHaveLength(
      0,
    );
    await expect(
      db.query(
        "insert into storage.objects(bucket_id,name) values('receipts',$1)",
        [alice + "/other.pdf"],
      ),
    ).rejects.toThrow();
    await asUser(alice);
  });
  it("restores a backup atomically, remaps demo IDs and retains other users", async () => {
    const payload = {
      accounts: [{ id: "demo-a", name: "Restored", opening_balance: 20 }],
      categories: [],
      transactions: [
        {
          id: "demo-t",
          name: "Restored purchase",
          amount: 10,
          date: "2026-12-05",
          type: "expense",
          account_id: "demo-a",
        },
      ],
      goals: [],
      budgets: [],
      subscriptions: [],
      bills: [],
    };
    await db.query("select restore_backup($1)", [payload]);
    expect((await db.query("select * from transactions")).rows).toHaveLength(1);
    expect((await db.query("select * from accounts")).rows[0].name).toBe(
      "Restored",
    );
    payload.transactions[0].amount = -20;
    await expect(
      db.query("select restore_backup($1)", [payload]),
    ).rejects.toThrow();
    expect(
      Number(
        (await db.query("select amount from transactions")).rows[0].amount,
      ),
    ).toBe(10);
    await asUser(bob);
    expect((await db.query("select * from accounts")).rows[0].name).toBe(
      "Private account",
    );
    await asUser(alice);
  });
});
