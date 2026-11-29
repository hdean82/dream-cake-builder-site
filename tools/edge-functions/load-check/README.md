Hourly database load check. Deployed as the `load-check` edge function; scheduled by pg_cron job `dcb-hourly-load` (17 past each hour).
The logic is the SQL function public.dcb_load_check() (migration hourly_load_check_v1). The function only emails support@ when it reports send=true.
