import numpy as np
import pandas as pd
from . import config as C
from .models import static_features, resident_features, predict

SHARE_SCALE = 0.10
SEE_PROB = 0.12
INFL_SEE_PROB = 0.55


def activity(h):
    """People are mostly asleep between 01:00 and 07:00."""
    clock = (C.T0.hour + C.T0.minute / 60 + h) % 24
    return 0.2 if 1 <= clock < 7 else 1.0


def run(res, follows, accounts, resident_model, target_scores, rng):
    n = len(res)
    ids = res.resident_id.to_numpy()
    idx_of = {r: i for i, r in enumerate(ids)}
    acct_of = dict(zip(accounts.resident_id, accounts.account_id))
    static = static_features(res)

    fol = follows.assign(a=follows.followed_id.map(idx_of), b=follows.follower_id.map(idx_of))
    followers_of = fol.groupby("a").b.apply(np.array).reindex(range(n)).apply(
        lambda v: v if isinstance(v, np.ndarray) else np.array([], int)).to_numpy()

    first_seen = np.full(n, -1.0)
    friends_shared = np.zeros(n, np.float32)
    infl_seen = np.zeros(n, np.float32)
    shared_h = np.full(n, -1.0)
    belief_draw = rng.random(n)
    p_believe_now = np.zeros(n)

    exposures, shares, posts, beliefs, reach = [], [], [], [], []

    def expose(i, h, source, frm):
        if first_seen[i] < 0:
            first_seen[i] = h
            exposures.append((ids[i], h, C.at(h), source, frm))

    targets = np.argsort(-target_scores)[: C.N_TARGETS]
    fakes = accounts[accounts.is_fake == 1].account_id.tolist()
    posts.append(("p_000000", fakes[0], C.at(0), "original", None, ""))
    for k, a in enumerate(fakes[1:], 1):
        posts.append((f"p_{k:06d}", a, C.at(0) + pd.Timedelta(seconds=int(rng.integers(20, 180))),
                      "repost", "p_000000", ""))

    infl = accounts[(accounts.is_influencer == 1)].sort_values("follower_count", ascending=False)
    infl = infl.assign(lean=infl.resident_id.map(dict(zip(res.resident_id, res.political_lean))))
    dmed = infl.head(C.N_INFLUENCERS_DMED)
    posting = dmed.sort_values("lean", ascending=False).head(C.N_INFLUENCERS_POSTING)
    paid = posting.head(C.N_INFLUENCERS_PAID)
    lo, hi = C.H_INFLUENCERS
    post_hour = {r: float(rng.uniform(lo, hi)) for r in posting.resident_id}

    for h in range(C.SIM_HOURS):
        if h == 0:
            for k, i in enumerate(targets):
                expose(i, 0, "fake_account", fakes[k % len(fakes)])
        for rid, ph in post_hour.items():
            if int(ph) == h:
                i = idx_of[rid]
                expose(i, h, "dm", "harrow_source")
                shared_h[i] = ph
                shares.append((rid, ph, C.at(ph), None, "influencer"))
                posts.append((f"p_{len(posts):06d}", acct_of[rid], C.at(ph), "reaction", "p_000000", ""))
                for f in followers_of[i]:
                    if rng.random() < INFL_SEE_PROB:
                        infl_seen[f] = 1
                        friends_shared[f] += 1
                        expose(f, h, "influencer", acct_of[rid])
        if h == int(C.H_PRESS):
            reached = np.where((res.press_trust.to_numpy() > 0.3) & (rng.random(n) < 0.35))[0]
            for i in reached:
                expose(i, h, "press", "nyc_wire")

        live = np.where((first_seen >= 0) & (shared_h < 0) & (h - first_seen <= 72))[0]
        if len(live):
            X = resident_features(static[live], friends_shared[live], infl_seen[live], h - first_seen[live])
            p = predict(resident_model, X)
            p_share, p_bel = p[:, 0].copy(), p[:, 1].copy()
            if h >= C.H_DENIAL:     
                p_bel[res.supports_marsh.to_numpy()[live] == 1] *= 0.9
            if h >= C.H_LABEL:      
                p_share *= 1.15
            p_believe_now[live] = p_bel
            go = rng.random(len(live)) < p_share * SHARE_SCALE * activity(h)
            new = live[go]
            for i, ps in zip(new, p_share[go]):
                t = h + float(rng.random())
                shared_h[i] = t
                shares.append((ids[i], t, C.at(t), round(float(ps), 4), "resident"))
                posts.append((f"p_{len(posts):06d}", acct_of[ids[i]], C.at(t), "repost", "p_000000", ""))
            for i in new:
                fs = followers_of[i]
                fs = fs[rng.random(len(fs)) < SEE_PROB]
                friends_shared[fs] += 1
                for f in fs:
                    expose(f, h + 1, "friend", acct_of[ids[i]])

        if h % 24 == 0 or h == C.SIM_HOURS - 1:
            seen = np.where(first_seen >= 0)[0]
            for i in seen:
                beliefs.append((ids[i], h, C.at(h), round(float(p_believe_now[i]), 4),
                                int(belief_draw[i] < p_believe_now[i])))

        reach.append((h, C.at(h), int((first_seen >= 0).sum()), int((shared_h >= 0).sum())))

    out = {
        "exposures": pd.DataFrame(exposures, columns=["resident_id", "hour", "time", "source", "from_id"]),
        "shares": pd.DataFrame(shares, columns=["resident_id", "hour", "time", "p_share", "kind"]),
        "beliefs": pd.DataFrame(beliefs, columns=["resident_id", "hour", "time", "p_believe", "believes"]),
        "posts": pd.DataFrame(posts, columns=["post_id", "account_id", "time", "type", "reply_to", "text"]),
        "reach_by_hour": pd.DataFrame(reach, columns=["hour", "time", "residents_reached", "residents_shared"]),
        "targeting_scores": pd.DataFrame({"resident_id": ids, "score": np.round(target_scores, 4)})
            .assign(rank=lambda d: d.score.rank(ascending=False, method="first").astype(int),
                    targeted=lambda d: d["rank"] <= C.N_TARGETS),
    }
    cast = {"dmed": dmed.account_id.tolist(), "posting": posting.account_id.tolist(),
            "paid": paid.account_id.tolist()}
    return out, cast
