import json
from pathlib import Path
import numpy as np
import pandas as pd
from . import config as C


def _write(path: Path, obj):
    path.write_text(json.dumps(obj, default=str, ensure_ascii=False, separators=(",", ":")))
    return path.stat().st_size


def _records(df: pd.DataFrame):
    return json.loads(df.to_json(orient="records", date_format="iso"))


def spread(db):
    """One entry per household for the 3D city. Compact arrays keep the file small."""
    res = db["residents"]
    ex = db["exposures"].drop_duplicates("resident_id").set_index("resident_id")
    sh = db["shares"].drop_duplicates("resident_id").set_index("resident_id")
    tgt = db["targeting_scores"].set_index("resident_id")
    boroughs = list(C.BOROUGHS)
    sources = ["fake_account", "dm", "influencer", "press", "friend"]
    homes = []
    for r in res.itertuples():
        seen = ex.hour.get(r.resident_id, -1)
        src = ex.source.get(r.resident_id)
        homes.append([r.x, r.y, boroughs.index(r.borough), int(seen),
                      sources.index(src) if src in sources else -1,
                      round(float(sh.hour.get(r.resident_id, -1)), 2),
                      int(bool(tgt.targeted.get(r.resident_id, False)))])
    return {
        "fields": ["x", "y", "borough", "first_seen_hour", "source", "shared_hour", "targeted"],
        "boroughs": boroughs, "sources": sources, "grid": [C.GRID_W, C.GRID_H],
        "t0": C.T0.isoformat(), "hours": C.SIM_HOURS,
        "waves": {"fake_accounts": 0, "influencers": round(C.H_INFLUENCERS[0], 2), "press": round(C.H_PRESS, 2)},
        "households": homes,
    }


def reach(db):
    r = db["reach_by_hour"].copy()
    by_src = (db["exposures"].assign(hour=lambda d: d.hour.astype(int))
              .pivot_table(index="hour", columns="source", values="resident_id", aggfunc="count", fill_value=0)
              .reindex(range(C.SIM_HOURS), fill_value=0).cumsum())
    for c in by_src.columns:
        r[f"via_{c}"] = by_src[c].to_numpy()
    return _records(r)


def feed(db):
    acc = db["accounts"].set_index("account_id")
    posts = db["posts"].copy()
    posts["handle"] = posts.account_id.map(acc.handle).fillna(posts.account_id.map({"a_marsh": "@theomarsh"}))
    posts["account_created"] = posts.account_id.map(acc.created_at)
    fake = posts[posts.account_id.str.startswith("a_fake")]
    reactions = posts[posts.type == "reaction"]
    named = posts[posts.post_id.isin(["p_marsh_denial", "p_reply_fake"])]
    sample = posts[posts.type == "repost"].iloc[len(fake):].sample(25, random_state=3).sort_values("time")
    cols = ["post_id", "handle", "account_created", "time", "type", "reply_to", "text"]
    return {"fake_wave": _records(fake[cols]), "influencer_reactions": _records(reactions[cols]),
            "denial_thread": _records(named[cols]), "sample_reposts": _records(sample[cols]),
            "note": "Blank text is filled in by the LLM pass"}


def records(db):
    """Cards for the records room (chapter vi), each with the deepfake's comment."""
    acc = db["accounts"]
    fakes = acc[acc.is_fake == 1][["handle", "created_at", "sim_batch"]]
    cards = [
        ("upload", "Upload record, two versions", "That's just a file date. Files get copied.", db["media_uploads"]),
        ("metadata", "File details", "Every phone does that.", db["file_metadata"]),
        ("license", "Bar licenses, Atlantic Avenue", "Maybe they renovated.", db["business_licenses"]),
        ("panel", "Public events, 14 March 2019", "He could have gone after.", db["public_events"]),
        ("frames", "Frame matches", "Why are you looking at that?", db["frame_matches"]),
        ("voice", "Voice analysis", "Voices change.", db["voice_analysis"]),
        ("audio", "Audio sources", "People repeat themselves.", db["audio_sources"]),
        ("accounts", "The first 12 accounts", "Quiet accounts. I liked them.", fakes),
        ("sims", "SIM activations, batch PB-7731", "I don't know who that is.",
         db["telecom_records"].query("sim_batch == @C.FAKE_SIM_BATCH")),
        ("dms", "Messages to influencers", "Someone wanted me seen. That's all.", db["messages"].head(5)),
        ("payments", "Harrow Labs payments", "", db["payments"]),
        ("gpu", "Compute rentals, 2 October", "", db["compute_rentals"].query("customer == 'Harrow Labs LLC'")),
        ("finance", "Brandt for NYC filing", "",
         db["campaign_finance"].query("payee in ['Harrow Labs LLC', 'Grant Weller']")),
        ("registry", "Business registry", "", db["business_registry"].query("entity == 'Harrow Labs LLC'")),
    ]
    return [dict(id=i, title=t, deepfake_says=s, rows=_records(df)) for i, t, s, df in cards]


def targeting(db, weights):
    ts = db["targeting_scores"].merge(db["residents"], on="resident_id")
    t, rest = ts[ts.targeted], ts[~ts.targeted]
    avg = lambda d: {"age": round(d.age.mean(), 1), "press_trust": round(d.press_trust.mean(), 2),
                     "online_hours": round(d.online_hours.mean(), 1),
                     "supports_marsh": round(d.supports_marsh.mean(), 2)}
    return {"how": f"A neural network ranked every resident by how likely they were to spread a scandal. "
                   f"The top {C.N_TARGETS} saw the video first.",
            "rule_as_text": f"SELECT resident_id FROM residents ORDER BY scandal_spread_score DESC LIMIT {C.N_TARGETS}",
            "targets_average": avg(t), "everyone_else_average": avg(rest),
            "threshold_score": float(t.score.min()), "model": weights}


def run(db, weights, training_logs, out_dir: Path):
    out_dir.mkdir(parents=True, exist_ok=True)
    files = {
        "spread.json": spread(db),
        "reach_by_hour.json": reach(db),
        "feed.json": feed(db),
        "records.json": records(db),
        "upload_versions.json": _records(db["media_uploads"]),
        "timeline.json": _records(db["events"]),
        "targeting.json": targeting(db, weights),
        "about.json": {"tables": {k: len(v) for k, v in db.items()}, "training_logs": training_logs,
                       "residents": len(db["residents"]), "note": "Synthetic city. No real people."},
    }
    return {name: _write(out_dir / name, obj) for name, obj in files.items()}
