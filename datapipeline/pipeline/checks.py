from datetime import datetime as dt, timedelta
import pandas as pd
from . import config as C


def run(db: dict) -> list[tuple[str, bool, str]]:
    out = []

    def check(name, ok, detail=""):
        out.append((name, bool(ok), detail))

    up = db["media_uploads"].sort_values("version")
    v1, v2 = up.iloc[0], up.iloc[1]
    check("Upload record: original date is 3 Oct 2041",
          pd.Timestamp(v1.recorded_at) == pd.Timestamp(2041, 10, 3, 9, 14), str(v1.recorded_at))
    check("Upload record: edited to 2019 at 02:12 Monday by the uploader",
          pd.Timestamp(v2.recorded_at).year == 2019 and pd.Timestamp(v2.valid_from) == pd.Timestamp(2041, 10, 7, 2, 12)
          and v2.edited_by == v2.account_id, f"{v2.recorded_at}, edited {v2.valid_from} by {v2.edited_by}")
    meta = db["file_metadata"].iloc[0]
    claimed = pd.Timestamp(v2.recorded_at)
    check("Encoder was released after the claimed recording date",
          pd.Timestamp(meta.encoder_released) > claimed, f"{meta.encoder} released {meta.encoder_released}")

    bar = db["business_licenses"].query("name == 'The Low Tide'").iloc[0]
    check("The bar opened after the claimed recording date", pd.Timestamp(bar.opened) > claimed, str(bar.opened))
    ev = db["public_events"].iloc[0]
    check("Marsh was on a public panel at the claimed time",
          pd.Timestamp(ev.start) <= claimed <= pd.Timestamp(ev.end), f"{ev.start} to {ev.end}")

    fm = db["frame_matches"]
    check("At least 2 strong frame matches to the panel footage",
          (fm.match_score >= 0.9).sum() >= 2 and (fm.source == ev.archived_video).all(), f"{len(fm)} matches")
    check("Background faces loop", meta.background_loop_period_s > 0, f"every {meta.background_loop_period_s}s")

    va = db["voice_analysis"]
    fake_score = va.query("verified == 0").match_to_verified_voice.max()
    real_min = va.query("verified == 1").match_to_verified_voice.min()
    check("Voice match is low for the video and high for real recordings",
          fake_score < 0.7 and real_min >= 0.95, f"video {fake_score}, real recordings at least {real_min}")
    check("At least 3 phrases lifted from the podcast",
          (db["audio_sources"].waveform_match >= 0.95).sum() >= 3)

    acc = db["accounts"]
    fakes = acc[acc.is_fake == 1]
    created = pd.to_datetime(fakes.created_at)
    check("12 fake accounts", len(fakes) == C.N_FAKE_ACCOUNTS, str(len(fakes)))
    check("Fake accounts created within a 2h15m window",
          created.max() - created.min() <= timedelta(hours=2, minutes=15), f"{created.min()} to {created.max()}")
    tel = db["telecom_records"]
    tel_f = tel[tel.linked_account.isin(fakes.account_id)]
    check("All fake accounts on the same prepaid SIM batch",
          fakes.sim_batch.nunique() == 1 and len(tel_f) == len(fakes) and (tel_f.sim_batch == C.FAKE_SIM_BATCH).all()
          and tel_f.prepaid.all(), C.FAKE_SIM_BATCH)
    real_on_batch = acc[(acc.is_fake == 0) & (acc.sim_batch == C.FAKE_SIM_BATCH)]
    check("No real account shares the fake SIM batch", real_on_batch.empty, f"{len(real_on_batch)} found")
    posts = db["posts"]
    fp = posts[posts.account_id.isin(fakes.account_id) & posts.type.isin(["original", "repost"])]
    spread = pd.to_datetime(fp.time).max() - pd.Timestamp(C.T0)
    check("All fake accounts posted within 3 minutes", len(fp) == len(fakes) and spread <= timedelta(minutes=3), str(spread))

    dm = db["messages"]
    t = pd.to_datetime(dm.time)
    check("26 DMs, same sender, same wording, Monday 07:00 to 10:00",
          len(dm) == C.N_INFLUENCERS_DMED and dm.sender.nunique() == 1 and dm.text.nunique() == 1
          and t.min() >= pd.Timestamp(2041, 10, 7, 7) and t.max() <= pd.Timestamp(2041, 10, 7, 10))
    pay = db["payments"]
    paid = pay[pay.payer == "Harrow Labs LLC"]
    infl_posters = posts[posts.type == "reaction"].account_id
    check("3 influencers who posted were later paid by Harrow Labs",
          len(paid) == C.N_INFLUENCERS_PAID and paid.payee_account.isin(infl_posters).all())

    gpu = db["compute_rentals"].query("customer == 'Harrow Labs LLC'").iloc[0]
    check("Harrow Labs rented GPUs 22:10 to 02:30 on 2 Oct",
          pd.Timestamp(gpu.start) == pd.Timestamp(2041, 10, 2, 22, 10) and pd.Timestamp(gpu.end) == pd.Timestamp(2041, 10, 3, 2, 30))
    cf = db["campaign_finance"]
    weller = cf.query("payee == 'Grant Weller'").payee_address.iloc[0]
    harrow_cf = set(cf.query("payee == 'Harrow Labs LLC'").payee_address)
    harrow_reg = db["business_registry"].query("entity == 'Harrow Labs LLC'").registered_address.iloc[0]
    check("Harrow Labs' address matches Weller's in two separate records",
          harrow_cf == {weller} and harrow_reg == weller, weller)

    ex = db["exposures"]
    first = ex[ex.hour == 0]
    check("Hour 0: only the targeted residents see it, all from fake accounts",
          len(first) == C.N_TARGETS and (first.source == "fake_account").all(), f"{len(first)} residents")
    infl_ex = ex[ex.source.isin(["influencer", "dm"])]
    check("Influencer wave starts Monday morning",
          infl_ex.hour.min() >= int(C.H_INFLUENCERS[0]), f"first at hour {infl_ex.hour.min()}")
    press = ex[ex.source == "press"]
    check("Press wave lands Monday evening", (press.hour == int(C.H_PRESS)).all() and len(press) > 0, f"{len(press)} residents")
    n = len(db["residents"])
    final = db["reach_by_hour"].iloc[-1].residents_reached / n
    check("Most of the city saw it, but not everyone", 0.4 <= final <= 0.95, f"{final:.0%}")
    return out


def report(results) -> bool:
    for name, ok, detail in results:
        print(f"  {'PASS' if ok else 'FAIL'}  {name}" + (f"  ({detail})" if detail else ""))
    failed = [r for r in results if not r[1]]
    print(f"\n  {len(results) - len(failed)} of {len(results)} checks passed")
    return not failed
