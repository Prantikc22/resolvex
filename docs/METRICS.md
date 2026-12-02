# Metrics

All events are first-party (`analytics_events`) and contain no content. Run in the Supabase SQL editor.

**North star — weekly active users completing a useful work action**

```sql
select date_trunc('week', created_at) as week, count(distinct user_id) as wau_with_outcome
from analytics_events
where name in ('action_completed', 'task_completed', 'dictation_completed')
group by 1 order by 1 desc;
```

**Activation: signup → first dictation (and time to it)**

```sql
with first as (
  select u.id, u.created_at as signed_up,
         min(e.created_at) filter (where e.name = 'dictation_completed') as first_dictation
  from auth.users u left join analytics_events e on e.user_id = u.id
  group by u.id, u.created_at
)
select count(*) as signups,
       count(first_dictation) as activated,
       round(100.0 * count(first_dictation) / nullif(count(*), 0), 1) as activation_pct,
       percentile_cont(0.5) within group (order by extract(epoch from first_dictation - signed_up) / 60) as median_minutes_to_first_dictation
from first;
```

**Dictation completion rate**

```sql
select count(*) filter (where name = 'dictation_completed') * 1.0
     / nullif(count(*) filter (where name in ('dictation_completed', 'dictation_failed')), 0) as completion_rate
from analytics_events where created_at > now() - interval '7 days';
```

**Dictation minutes per active user (cloud)**

```sql
select date_trunc('week', created_at) as week,
       sum(amount) / 60.0 / nullif(count(distinct user_id), 0) as minutes_per_user
from usage_events where metric = 'voice_seconds' and feature = 'dictation'
group by 1 order by 1 desc;
```

**Meetings captured · memory searches · plans · actions completed vs failed**

```sql
select name, count(*) from analytics_events
where created_at > now() - interval '30 days'
  and name in ('meeting_captured', 'memory_searched', 'plan_created', 'action_approved', 'action_completed', 'action_failed')
group by name;
```

**Free → paid conversion and retention**

```sql
select count(*) filter (where plan = 'pro') * 100.0 / count(*) as pct_pro from workspaces where kind = 'personal';
select status, count(*) from subscriptions group by status;
```

**AI and infrastructure cost per customer (last 30 days)**

```sql
select w.plan, count(distinct u.workspace_id) as workspaces,
       round(sum(u.cost_usd)::numeric, 4) as provider_cost_usd,
       round((sum(u.cost_usd) / nullif(count(distinct u.workspace_id), 0))::numeric, 4) as cost_per_workspace
from usage_events u join workspaces w on w.id = u.workspace_id
where u.metric = 'provider_cost' and u.created_at > now() - interval '30 days'
group by w.plan;
```

**User-reported time saved** — `time_saved_feedback` events (properties: minutes, rating) can be sent from the client via `POST /api/analytics`.
