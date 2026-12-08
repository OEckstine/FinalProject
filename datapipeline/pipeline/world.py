from datetime import datetime, timedelta
import numpy as np
import pandas as pd
from . import config as C

FIRST = ["maya", "dev", "rosa", "ana", "walter", "kai", "jules", "omar", "lena", "theo", "nia", "sam",
         "priya", "luis", "ivy", "marco", "zoe", "hank", "tara", "eli", "june", "ray", "noor", "ben"]
TAIL = ["nyc", "bk", "_", "x", "official", "irl", "daily", "talks", "watch", "11", "22", "2041"]


def make_residents(rng: np.random.Generator) -> pd.DataFrame:
    names = list(C.BOROUGHS)
    shares = np.array([C.BOROUGHS[b][1] for b in names])
    borough = rng.choice(names, size=C.N_RESIDENTS, p=shares / shares.sum())

    rows = []
    taken = set()
    for i, b in enumerate(borough):
        (x0, y0, x1, y1), _, hoods = C.BOROUGHS[b]
        for _ in range(50):
            x, y = int(rng.integers(x0, x1)), int(rng.integers(y0, y1))
            if (x, y) not in taken:
                break
        taken.add((x, y))
        hood = hoods[int(rng.integers(len(hoods)))]
        hood_lean = (sum(map(ord, hood)) * 37 % 100) / 100 - 0.5
        lean = float(np.clip(rng.normal(hood_lean * 0.8, 0.45), -1, 1))
        age = int(np.clip(rng.normal(41, 15), 18, 92))
        press_trust = float(np.clip(rng.beta(2.2, 3.2) - 0.15 * abs(lean), 0, 1))
        online = float(np.clip(rng.gamma(2.0, 1.6) * (1.3 - age / 120), 0.2, 14))
        scandal_rate = 0.4 + 2.2 * (1 - press_trust) * (online / 6)
        past_shares = int(rng.poisson(scandal_rate))
        supports = int(rng.random() < 1 / (1 + np.exp(3.0 * lean)))   
        rows.append(dict(resident_id=f"r_{i:05d}", borough=b, neighborhood=hood, x=x, y=y, age=age,
                         political_lean=round(lean, 3), press_trust=round(press_trust, 3),
                         online_hours=round(online, 2), past_scandal_shares=past_shares,
                         supports_marsh=supports))
    return pd.DataFrame(rows)


def make_follows(res: pd.DataFrame, rng: np.random.Generator) -> tuple[pd.DataFrame, np.ndarray]:
    """People mostly follow neighbors who think like them, plus a few influencers."""
    n = len(res)
    lean = res.political_lean.to_numpy()
    hood_codes = res.neighborhood.astype("category").cat.codes.to_numpy()
    bor_codes = res.borough.astype("category").cat.codes.to_numpy()

    score = res.online_hours.to_numpy() * rng.uniform(0.5, 1.5, n)
    influencers = np.argsort(-score)[: C.N_INFLUENCERS]

    by_hood = {h: np.where(hood_codes == h)[0] for h in np.unique(hood_codes)}
    by_bor = {b: np.where(bor_codes == b)[0] for b in np.unique(bor_codes)}

    pairs = []
    for i in range(n):
        k = max(3, int(rng.poisson(C.AVG_FOLLOWS)))
        pool = np.concatenate([by_hood[hood_codes[i]], by_hood[hood_codes[i]], by_bor[bor_codes[i]],
                               rng.integers(0, n, 60)])
        w = np.exp(-2.5 * np.abs(lean[pool] - lean[i]))
        picks = rng.choice(pool, size=min(k, len(pool)), replace=False, p=w / w.sum())
        pairs += [(i, j) for j in set(picks.tolist()) if j != i]
        wi = np.exp(-2.0 * np.abs(lean[influencers] - lean[i]))
        for j in rng.choice(influencers, size=int(rng.integers(0, 5)), replace=False, p=wi / wi.sum()):
            if j != i:
                pairs.append((i, int(j)))

    f = pd.DataFrame(sorted(set(pairs)), columns=["follower_idx", "followed_idx"])
    ids = res.resident_id.to_numpy()
    follows = pd.DataFrame({"follower_id": ids[f.follower_idx], "followed_id": ids[f.followed_idx]})
    return follows, influencers


def make_accounts(res: pd.DataFrame, follows: pd.DataFrame, influencers: np.ndarray,
                  rng: np.random.Generator) -> pd.DataFrame:
    counts = follows.followed_id.value_counts()
    infl_ids = set(res.resident_id.iloc[influencers])
    rows = []
    used = set()
    for r in res.itertuples():
        for _ in range(20):
            h = f"@{FIRST[int(rng.integers(len(FIRST)))]}{TAIL[int(rng.integers(len(TAIL)))]}{int(rng.integers(10, 999))}"
            if h not in used:
                break
        used.add(h)
        created = datetime(2030, 1, 1) + timedelta(days=int(rng.integers(0, 4200)))
        rows.append(dict(account_id=f"a_{r.Index:05d}", resident_id=r.resident_id, handle=h,
                         created_at=created, is_influencer=int(r.resident_id in infl_ids),
                         is_fake=0, follower_count=int(counts.get(r.resident_id, 0)),
                         sim_batch=f"PB-{int(rng.integers(1000, 7000))}"))  

    fake_handles = ["@bk_receipts", "@nyc_unfiltered", "@cityhall_tea", "@five_boro_truth", "@marsh_watch41",
                    "@realtalk_queens", "@exposed_nyc", "@subway_whispers", "@the_record_nyc",
                    "@no_more_secrets", "@watchdog_bx", "@after_hours_nyc"]
    for k, h in enumerate(fake_handles):
        created = datetime(2041, 10, 6, 21, 15) + timedelta(minutes=int(k * 135 / 11))
        rows.append(dict(account_id=f"a_fake_{k:02d}", resident_id=None, handle=h, created_at=created,
                         is_influencer=0, is_fake=1, follower_count=0, sim_batch=C.FAKE_SIM_BATCH))
    return pd.DataFrame(rows)

def build(rng: np.random.Generator):
    res = make_residents(rng)
    follows, influencers = make_follows(res, rng)
    accounts = make_accounts(res, follows, influencers, rng)
    return res, follows, accounts



