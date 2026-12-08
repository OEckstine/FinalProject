import numpy as np
from pipeline import world, models

rng = np.random.default_rng(1103)
res = world.make_residents(rng)
ex = models.training_examples(res, rng)
model, log = models.train_resident(ex)

for round_num, loss in log:
    print(f"round {round_num}: loss {loss:.3f}")

    static = models.static_features(res.head(1))
quiet = models.resident_features(static, np.array([0.]), np.array([0.]), np.array([1.]))
loud  = models.resident_features(static, np.array([5.]), np.array([1.]), np.array([1.]))

print("no friends sharing:      ", models.predict(model, quiet))
print("5 friends + influencer:  ", models.predict(model, loud))

tmodel, scores, tlog = models.train_targeting(res)
print(tlog[-1])
print(res.assign(score=scores).sort_values("score", ascending=False)
      [["age", "press_trust", "online_hours", "score"]].head(10))

import numpy as np
from pipeline import world

rng = np.random.default_rng(1103)
res = world.make_residents(rng)
follows, influencers = world.make_follows(res, rng)

print(len(follows))                                    
print(follows.follower_id.value_counts().mean())      
print(res.iloc[influencers][["online_hours"]].mean())  

lean = res.set_index("resident_id").political_lean
gap = (follows.follower_id.map(lean) - follows.followed_id.map(lean)).abs().mean()
print("average lean gap between follower and followed:", round(gap, 2))

accounts = world.make_accounts(res, follows, influencers, rng)

from pipeline import simulate
sim, cast = simulate.run(res, follows, accounts, model, scores, rng)

print(len(sim["exposures"]))                 
print(sim["exposures"].source.value_counts())
print(sim["reach_by_hour"].iloc[[0, 8, 19, 48, 215]])

from pipeline import evidence
ev = evidence.build(accounts, sim["posts"], cast, rng)

for name, table in ev.items():
    print(name, len(table))

print(ev["media_uploads"][["version", "recorded_at", "valid_from", "edited_by"]])
print(ev["payments"])

from pipeline import checks

posts = ev.pop("posts")
db = {"residents": res, "follows": follows, "accounts": accounts,
      **sim, **ev, "posts": posts}

checks.report(checks.run(db))