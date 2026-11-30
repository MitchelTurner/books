create table manuscripts (
  id text not null,
  owner text not null,
  stage text not null,
  document jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (id, owner, stage)
);

create index manuscripts_owner_stage on manuscripts (owner, stage);

create table print_jobs (
  id text not null,
  owner text not null,
  stage text not null,
  spec jsonb not null,
  quote jsonb not null,
  status text not null,
  created_at timestamptz not null default now(),
  primary key (id, owner, stage)
);

create index print_jobs_owner_stage on print_jobs (owner, stage, created_at desc);
