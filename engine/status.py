# Cheap gate for each scheduled run. Prints one of: UPLOAD, PRODUCE, UPLOAD+PRODUCE, NOTHING_TO_DO (plus the reason).
import csv,json,datetime as dt
from zoneinfo import ZoneInfo
now=dt.datetime.now(dt.timezone.utc)
S=json.load(open('state.json'));rows=list(csv.DictReader(open('calendar.csv')))
def t(s): return dt.datetime.fromisoformat(s) if s else None
pt=ZoneInfo('America/Los_Angeles')
# Windsor free plan quota resets at midnight Pacific
last_reset=now.astimezone(pt).replace(hour=0,minute=0,second=0,microsecond=0).astimezone(dt.timezone.utc)
uploads_today=1 if S.get('last_upload_utc') and t(S['last_upload_utc'])>=last_reset else 0  # free plan: 1/day, so 'any upload since reset' is enough
blocked=t(S.get('quota_blocked_until_utc')) and now<t(S['quota_blocked_until_utc'])
rendered=[r for r in rows if r['status']=='rendered']
future=[r for r in rows if r['status']=='scheduled' and t(r['planned_publish'])>now]
stale=[r for r in rows if r['status']=='in_progress' and t(r['note'].replace('claimed ','').strip() or '2000-01-01T00:00:00+00:00')<now-dt.timedelta(hours=2)]
can_upload=bool(rendered) and uploads_today<S['uploads_per_day'] and not blocked
need_produce=len(rendered)+len(future)<S['buffer_target'] and not any(r['status']=='in_progress' and r not in stale for r in rows)
out=[x for x,c in (('UPLOAD',can_upload),('PRODUCE',need_produce)) if c]
print('+'.join(out) or 'NOTHING_TO_DO',f'| rendered={len(rendered)} future_scheduled={len(future)} uploads_since_PT_midnight={uploads_today} quota_blocked={bool(blocked)}')
